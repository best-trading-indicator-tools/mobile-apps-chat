// Merges content/roster.json with research output in content/founders/<slug>/
// (meta.json + persona.md + library.json) into three generated modules:
//   src/data/founders.generated.ts  - public card data, safe for the client bundle
//   src/data/personas.generated.ts  - full persona packs, server-only
//   src/data/knowledge.generated.ts - source notes for local lookup, server-only
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const ROSTER = JSON.parse(readFileSync(new URL("../content/roster.json", import.meta.url), "utf8"));

const root = fileURLToPath(new URL("..", import.meta.url));
// The fields of KnowledgeDocument (src/lib/knowledge.ts) a library entry may carry.
const LIBRARY_KEYS = new Set(["id", "url", "title", "type", "evidence", "summary", "excerpt", "checkedAt", "publishedAt", "topics"]);
const founders = [];
const personas = {};
const libraries = {};

for (const base of ROSTER) {
  const dir = join(root, "content", "founders", base.slug);
  const metaPath = join(dir, "meta.json");
  const personaPath = join(dir, "persona.md");
  if (!existsSync(metaPath) || !existsSync(personaPath)) throw new Error(`Incomplete persona: ${base.slug}`);
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  personas[base.slug] = readFileSync(personaPath, "utf8").trim();
  if (personas[base.slug].length < 1000 || !meta.bio || !meta.starters?.length || !meta.sources?.length) throw new Error(`Incomplete research or metadata: ${base.slug}`);
  if (meta.mrr && (!Number.isFinite(meta.mrr.monthly) || !meta.mrr.source?.startsWith("https://"))) throw new Error(`Invalid revenue claim: ${base.slug}`);
  if (meta.mrr?.monthlyUpper !== undefined && (!Number.isFinite(meta.mrr.monthlyUpper) || meta.mrr.monthlyUpper <= meta.mrr.monthly)) throw new Error(`Invalid revenue range: ${base.slug}`);
  if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}Z)?$/.test(base.addedAt || "")) throw new Error(`Missing addedAt (YYYY-MM-DD) in content/roster.json: ${base.slug}`);
  if (!base.handle && (!base.profile?.label || !base.profile?.url?.startsWith("https://"))) throw new Error(`Missing public profile: ${base.slug}`);
  const libraryPath = join(dir, "library.json");
  const library = existsSync(libraryPath) ? JSON.parse(readFileSync(libraryPath, "utf8")) : { version: 1, documents: [] };
  if (library.version !== 1 || !Array.isArray(library.documents)) throw new Error(`Invalid library: ${base.slug}`);
  const urls = new Set();
  const ids = new Set();
  for (const doc of library.documents) {
    // Every field is copied into knowledge.generated.ts, typed as KnowledgeDocument: an unknown
    // key only fails later, in the deploy's type check. Put coverage or limits in the summary.
    const unknown = Object.keys(doc).filter(key => !LIBRARY_KEYS.has(key));
    if (unknown.length) throw new Error(`Unknown library field ${unknown.join(", ")} in ${base.slug} ${doc.id}: fold it into the summary.`);
    let url;
    try { url = new URL(doc.url); } catch { throw new Error(`Invalid source URL: ${base.slug}`); }
    if (url.protocol !== "https:" || url.username || url.password || /[\s“”‘’]/u.test(doc.url) || urls.has(doc.url) || ids.has(doc.id)
      || typeof doc.id !== "string" || !doc.id || !doc.title || typeof doc.summary !== "string"
      || !["verified", "captured", "curated", "secondary", "reference"].includes(doc.evidence)
      || !["x", "youtube", "article"].includes(doc.type)
      || !/^\d{4}-\d{2}-\d{2}$/.test(doc.checkedAt)
      || (doc.publishedAt && !/^\d{4}-\d{2}-\d{2}$/.test(doc.publishedAt))) throw new Error(`Invalid or duplicate source: ${base.slug} ${doc.url}`);
    if (doc.evidence === "verified" && doc.summary.length < 40) throw new Error(`Missing checked-source notes: ${base.slug}`);
    if (doc.evidence === "curated" && (doc.summary.trim().length < 100 || doc.summary.trim() === doc.title)) throw new Error(`Reference-only entry labeled as notes: ${base.slug} ${doc.id}`);
    if (doc.evidence === "captured" && (!doc.excerpt || doc.excerpt.trim().split(/\s+/).length > 25)) throw new Error(`Invalid archived excerpt: ${base.slug} ${doc.id}`);
    urls.add(doc.url); ids.add(doc.id);
  }
  // Notes cited by the mentor's reviewed decision principles are their anchor evidence. Mark
  // them so retrieval keeps them ahead of newer automated notes on the same broad theme.
  const principles = /<!-- mentor-quality-baseline:start -->([\s\S]*?)<!-- mentor-quality-baseline:end -->/.exec(personas[base.slug])?.[1] || "";
  const cited = new Set([...principles.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)].map(m => m[1]));
  libraries[base.slug] = library.documents.map(doc => cited.has(doc.url) ? { ...doc, principle: true } : doc);
  founders.push({
    slug: base.slug,
    kind: base.kind || "founder",
    specialty: base.specialty,
    name: meta.name || base.name,
    handle: base.handle,
    profile: base.profile,
    headline: meta.headline || base.headline,
    accent: base.accent,
    addedAt: base.addedAt,
    avatar: base.avatar || `/avatars/${base.slug}.jpg`,
    bio: meta.bio || "",
    apps: meta.apps || [],
    mrr: meta.mrr || null,
    revenueNote: meta.revenueNote || "",
    exit: meta.exit || null,
    tags: meta.tags || [],
    starters: meta.starters || [],
    sources: meta.sources || [],
    // Only founders who asked for it: a real contact for paid mentoring.
    ...(meta.mentoring ? { mentoring: validMentoring(meta.mentoring, base.slug) } : {}),
    // Only founders who asked for it: their own tools, each tied to the need it answers.
    ...(meta.tools ? { tools: validTools(meta.tools, base.slug) } : {}),
    library: library.documents.map(doc => ({
      id: doc.id, title: doc.title, url: doc.url, type: doc.type, evidence: doc.evidence,
      checkedAt: doc.checkedAt, publishedAt: doc.publishedAt,
      topics: [...new Set([...(doc.topics || []), ...((doc.summary + " " + (doc.excerpt || "")).toLowerCase().match(/\b(?:onboarding|paywall|pricing|creator|ugc|seo|mvp|ai|retention|acquisition|ads|distribution|revenue|hiring|product|brand|launch|experiment)\b/g) || [])])],
    })),
  });
}

function validMentoring(value, slug) {
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.email || "") || !value.note || !/^\d{4}-\d{2}-\d{2}$/.test(value.approvedAt || "")) throw new Error(`Invalid mentoring contact: ${slug}`);
  return { email: value.email, note: value.note, approvedAt: value.approvedAt };
}

function validTools(value, slug) {
  const links = Array.isArray(value.links) ? value.links : [];
  if (!value.note || !/^\d{4}-\d{2}-\d{2}$/.test(value.approvedAt || "") || !links.length
    || links.some(link => !link.label || !link.for || !/^https:\/\/[^\s]+$/.test(link.url || ""))) throw new Error(`Invalid tool links: ${slug}`);
  return { note: value.note, approvedAt: value.approvedAt, links: links.map(({ label, url, for: use }) => ({ label, url, for: use })) };
}

const header = "// Generated by scripts/build-founders.mjs. Do not edit by hand.\n";
writeFileSync(
  join(root, "src/data/founders.generated.ts"),
  `${header}import type { Founder } from "@/lib/founders";\n\nexport const FOUNDERS: Founder[] = ${JSON.stringify(founders, null, 2)};\n`,
);
writeFileSync(
  join(root, "src/data/personas.generated.ts"),
  `${header}import "server-only";\n\nexport const PERSONAS: Record<string, string> = ${JSON.stringify(personas, null, 2)};\n`,
);
console.log(`built ${founders.length} founders`);

writeFileSync(join(root, "src/data/knowledge.generated.ts"), `${header}import "server-only";\nimport type { KnowledgeDocument } from "@/lib/knowledge";\n\nexport const KNOWLEDGE: Record<string, KnowledgeDocument[]> = ${JSON.stringify(libraries, null, 2)};\n`);
