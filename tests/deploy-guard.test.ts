import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEUTRAL, knowledgeOwned, knowledgePaths, leaveToKnowledgeIndex, neutralOnly } from '../scripts/deploy-guard.mjs';

test('push deploys leave knowledge-only pushes to the scheduled index and deploy everything else', () => {
  const paths = knowledgePaths(readFileSync('scripts/knowledge-paths.json', 'utf8'));
  assert.ok(paths.length > 10);
  assert.ok(paths.includes('content/founders/**'));
  assert.deepEqual(knowledgeOwned(['src/app/page.tsx', 'src/components/HomeRoastBox.tsx', 'content/blog/new-article.md'], paths), []);
  assert.deepEqual(knowledgeOwned(['src/app/page.tsx', 'content/founders/marc-louvion/persona.md'], paths), ['content/founders/marc-louvion/persona.md']);
  assert.deepEqual(knowledgeOwned(['content/research/podcast-visual-3.json'], paths), ['content/research/podcast-visual-3.json']);
  assert.equal(leaveToKnowledgeIndex(['content/founders/marc-louvion/persona.md', 'content/research/podcast-visual-3.json'], paths), true);
  // A push that also changes code deploys now instead of waiting for the next index slot.
  assert.equal(leaveToKnowledgeIndex(['src/app/page.tsx', 'content/founders/marc-louvion/persona.md'], paths), false);
  assert.equal(leaveToKnowledgeIndex([], paths), false);
  // Docs and tests next to knowledge do not force an extra deploy.
  assert.equal(leaveToKnowledgeIndex(['content/founders/x/persona.md', 'docs/notes.md', 'README.md'], paths), true);
  assert.equal(leaveToKnowledgeIndex(['docs/notes.md'], paths), false);
  // Unreadable path lists never block a deploy.
  assert.deepEqual(knowledgePaths('not json'), []);
  assert.equal(leaveToKnowledgeIndex(['content/founders/x/persona.md'], []), false);
});

test('only docs and tests count as a change that never deploys', () => {
  assert.equal(neutralOnly(['docs/editorial-performance.md']), true);
  assert.equal(neutralOnly(['docs/a.md', 'tests/b.test.ts', 'README.md', 'AGENTS.md']), true);
  assert.equal(neutralOnly(['docs/a.md', 'src/app/page.tsx']), false);
  assert.equal(neutralOnly(['content/founders/x/persona.md']), false);
  assert.equal(neutralOnly([]), false);
  // Research records the site never reads do not deploy on their own either.
  assert.equal(neutralOnly(['content/RESEARCH_LIBRARY.md', 'content/research/max-hirsch-paywall-playbook-provenance.json', 'content/research/handoffs/yanme-2026-11-24/grok.md']), true);
  assert.equal(neutralOnly(['content/research/marketing-knowledge.json']), false);
});

test('a knowledge push with its course chapter and research records waits for the index', () => {
  const paths = knowledgePaths(readFileSync('scripts/knowledge-paths.json', 'utf8'));
  assert.equal(leaveToKnowledgeIndex(['content/founders/x/library.json', 'content/RESEARCH_LIBRARY.md', 'content/research/x-provenance.json', 'src/lib/course-chapters/organic.ts'], paths), true);
  assert.equal(leaveToKnowledgeIndex(['src/lib/course-chapters/organic.ts', 'src/app/page.tsx'], paths), false);
});

test('blog-edition.yml skips exactly the neutral paths', () => {
  const workflow = readFileSync('.github/workflows/blog-edition.yml', 'utf8');
  const ignored = workflow.split('paths-ignore:')[1].split('permissions:')[0].match(/- '([^']+)'/g)!.map(line => line.slice(3, -1));
  assert.deepEqual(ignored, NEUTRAL);
  assert.ok(workflow.includes(JSON.stringify(NEUTRAL).replaceAll(',', ', ')), 'the newer-revision step lists the same neutral paths');
});

test('the knowledge path list matches the derived files the index commits', () => {
  const spec = JSON.parse(readFileSync('scripts/knowledge-paths.json', 'utf8'));
  const publisher = readFileSync('scripts/publish-knowledge.mjs', 'utf8');
  for (const file of spec.derived) assert.ok(publisher.includes(file), file);
});
