// Refresh the checked fallback snapshot. Live chat always attempts the official page first.
import { writeFile, mkdir } from "node:fs/promises";
import { parseAppleGuidelines } from "../src/lib/apple-policy-parser";
import { APPLE_GUIDELINES_URL } from "../src/lib/apple-policy-types";

const response = await fetch(APPLE_GUIDELINES_URL, { redirect: "error", signal: AbortSignal.timeout(15000), cache: "no-store" });
if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) throw new Error("Unable to refresh Apple's guidelines");
const html = await response.text();
if (Buffer.byteLength(html) > 1_000_000) throw new Error("Unexpected guideline page size");
const policy = parseAppleGuidelines(html, new Date().toISOString());
const directory = new URL("../content/policies/", import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL("apple-review.json", directory), JSON.stringify(policy, null, 2) + "\n");
console.log(`Apple guidelines: ${policy.sections.length} sections, source updated ${policy.sourceDate}, checked ${policy.fetchedAt}`);
