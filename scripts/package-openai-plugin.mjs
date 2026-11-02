import { readFile, writeFile } from "node:fs/promises";
import { zipSync } from "fflate";

const destination = process.argv[2];
if (!destination) throw Error("Usage: node scripts/package-openai-plugin.mjs <output.zip>");

const packageDir = new URL("../packaging/openai/", import.meta.url);
const payload = {};
for (const path of ["plugin.json", "mcp.json", "skills/founder-research/SKILL.md"]) {
  payload[path] = await readFile(new URL(path, packageDir));
}
payload["assets/icon.png"] = await readFile(new URL("../public/brand/gimmethesauce-icon.png", import.meta.url));
await writeFile(destination, zipSync(payload, { level: 9, mtime: new Date(2020, 0, 1) }));
