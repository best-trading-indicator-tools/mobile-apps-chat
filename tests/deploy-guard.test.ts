import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { knowledgeOwned, knowledgePaths } from '../scripts/deploy-guard.mjs';

test('push deploys leave knowledge-index paths to that workflow and deploy everything else', () => {
  const paths = knowledgePaths(readFileSync('.github/workflows/knowledge-index.yml', 'utf8'));
  assert.ok(paths.length > 10);
  assert.ok(paths.includes('content/founders/**'));
  assert.deepEqual(knowledgeOwned(['src/app/page.tsx', 'src/components/HomeRoastBox.tsx', 'content/blog/new-article.md'], paths), []);
  assert.deepEqual(knowledgeOwned(['src/app/page.tsx', 'content/founders/marc-louvion/persona.md'], paths), ['content/founders/marc-louvion/persona.md']);
  assert.deepEqual(knowledgeOwned(['content/research/podcast-visual-3.json'], paths), ['content/research/podcast-visual-3.json']);
  // A workflow without push paths never blocks a deploy.
  assert.deepEqual(knowledgePaths('on:\n  workflow_dispatch:\n'), []);
});
