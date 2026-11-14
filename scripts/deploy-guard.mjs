#!/usr/bin/env node
// Push deploys (blog-edition.yml): skip when the push touches a path that knowledge-index.yml
// publishes, because that workflow rebuilds the search index and deploys the site itself.
// Reads the changed files (one per line) from the file given as the first argument and prints
// `skip=true` or `skip=false` for $GITHUB_OUTPUT. Unknown or empty input never skips.
import { readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';

export function knowledgePaths(workflow) {
  const lines = workflow.split('\n');
  const push = lines.findIndex(line => /^ {2}push:\s*$/.test(line));
  const start = lines.findIndex((line, index) => index > push && /^ {4}paths:\s*$/.test(line));
  if (push < 0 || start < 0) return [];
  const paths = [];
  for (const line of lines.slice(start + 1)) {
    const item = /^ {6}- ['"]?([^'"]+)['"]?\s*$/.exec(line);
    if (!item) break;
    paths.push(item[1]);
  }
  return paths;
}

export function knowledgeOwned(changed, paths) {
  return changed.filter(file => paths.some(pattern => matchesGlob(file, pattern)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const paths = knowledgePaths(readFileSync(new URL('../.github/workflows/knowledge-index.yml', import.meta.url), 'utf8'));
  let changed = [];
  try { changed = readFileSync(process.argv[2], 'utf8').split('\n').map(line => line.trim()).filter(Boolean); } catch { /* deploy */ }
  const owned = paths.length ? knowledgeOwned(changed, paths) : [];
  if (owned.length) console.error(`Knowledge index deploys this push (${owned.slice(0, 5).join(', ')}${owned.length > 5 ? ', …' : ''}).`);
  console.log(`skip=${owned.length > 0}`);
}
