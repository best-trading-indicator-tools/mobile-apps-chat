import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUESTIONS, questionPath, questionTopics, topicQuestions } from '../src/lib/seo/questions';
import { questionsDataset } from '../src/lib/seo/datasets';

// B4 (docs/seo-overhaul.md): single-question pages were folded into one hub per topic.
test('every question resolves to an anchor on its topic hub', () => {
  const topics = new Set(questionTopics().map(p => p.slug));
  assert.ok(topics.size >= 8 && topics.size <= 15, `expected 8–15 hubs, got ${topics.size}`);
  for (const q of QUESTIONS) {
    assert.equal(questionPath(q), `/questions/topic/${q.playbook.slug}#${q.slug}`);
    assert.ok(topics.has(q.playbook.slug));
    assert.ok(topicQuestions(q.playbook.slug)!.questions.some(o => o.slug === q.slug));
  }
});

test('the sitemap lists topic hubs, not single question URLs', () => {
  const source = readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8');
  assert.match(source, /topicHubPath/);
  assert.doesNotMatch(source, /\/questions\/\$\{q\.slug\}/);
});

test('the old question route only redirects permanently', () => {
  const source = readFileSync(new URL('../src/app/(guides)/questions/[slug]/page.tsx', import.meta.url), 'utf8');
  assert.match(source, /permanentRedirect\(questionPath\(q\)\)/);
});

test('public question data links to hub anchors', () => {
  for (const row of questionsDataset().slice(0, 20)) assert.match(row.url, /\/questions\/topic\/[a-z-]+#[a-z0-9-]+$/);
});
