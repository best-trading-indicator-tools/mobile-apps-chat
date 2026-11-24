#!/usr/bin/env node
// Push deploys (blog-edition.yml): skip when every file the push changed is a knowledge path
// (scripts/knowledge-paths.json). The scheduled knowledge-index.yml run rebuilds the search
// index and deploys those itself. A push that also changes other files deploys straight away.
// Reads the changed files (one per line) from the file given as the first argument and prints
// `skip=true` or `skip=false` for $GITHUB_OUTPUT. Unknown or empty input never skips.
import { readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';

export function knowledgePaths(json) {
  try {
    const paths = JSON.parse(json).paths;
    return Array.isArray(paths) ? paths.filter(path => typeof path === 'string' && path) : [];
  } catch {
    return [];
  }
}

export function knowledgeOwned(changed, paths) {
  return changed.filter(file => paths.some(pattern => matchesGlob(file, pattern)));
}

// blog-edition.yml's paths-ignore: these never need a deploy on their own. Besides docs and tests,
// the research records the site never reads (the library overview, provenance files and Chrome
// handoffs) stay out of deploys, so a knowledge push that carries them still waits for the index.
export const NEUTRAL = ['docs/**', 'tests/**', 'README.md', 'AGENTS.md', 'content/RESEARCH_LIBRARY.md', 'content/research/*-provenance.json', 'content/research/handoffs/**'];

// True when every changed file is neutral (docs, tests, research records): such a change never deploys by itself.
export function neutralOnly(changed) {
  return changed.length > 0 && changed.every(file => NEUTRAL.some(pattern => matchesGlob(file, pattern)));
}

export function leaveToKnowledgeIndex(changed, paths) {
  const owned = knowledgeOwned(changed, paths);
  const rest = changed.filter(file => !owned.includes(file) && !NEUTRAL.some(pattern => matchesGlob(file, pattern)));
  return owned.length > 0 && rest.length === 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const paths = knowledgePaths(readFileSync(new URL('./knowledge-paths.json', import.meta.url), 'utf8'));
  let changed = [];
  try { changed = readFileSync(process.argv[2], 'utf8').split('\n').map(line => line.trim()).filter(Boolean); } catch { /* deploy */ }
  const skip = leaveToKnowledgeIndex(changed, paths);
  if (skip) console.error(`Only knowledge paths changed (${changed.slice(0, 5).join(', ')}${changed.length > 5 ? ', …' : ''}); the scheduled knowledge index deploys them.`);
  console.log(`skip=${skip}`);
}
