import test from 'node:test';
import assert from 'node:assert/strict';
import cases from './fixtures/retrieval-coverage-cases.json';
import { retrieveMarketingKnowledge, sharedMarketingDocuments } from '../src/lib/marketing-knowledge';
import { resolvedKnowledgeQuery } from '../src/lib/knowledge-intent';
import { sharedKnowledgePassages, sharedSemanticScores, SHARED_KNOWLEDGE_SCOPE } from '../src/lib/search/shared';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';

test('frozen natural questions retrieve complementary evidence and preserve caveats', () => {
  for (const scenario of cases) {
    const notes = retrieveMarketingKnowledge({ focus: scenario.question, previous: scenario.previous || '', app: '' });
    for (const id of scenario.expected) assert.ok(notes.some(note => note.id === id), `${scenario.id}: ${id}`);
    assert.ok(JSON.stringify(notes).length <= (scenario.id === 'launch-sequence' || scenario.id === 'meta-acquisition' ? 16000 : 8000));
    for (const note of notes) {
      const original = sharedMarketingDocuments().find(n => n.id === note.id);
      if (original) for (const field of ['summary', 'coverage', 'limits', 'author', 'url', 'evidence', 'publishedAt'] as const) assert.equal(note[field], original[field]);
    }
    assert.equal(new Set(notes.map(n => n.id)).size, notes.length);
    if (scenario.id === 'meta-acquisition') {
      assert.ok(!notes.some(n => n.id === 'gabriel-app-hybrid-ads'));
      for (const suffix of ['onboarding-fit', 'breakdown-reporting', 'value-rules']) assert.ok(notes.some(n => n.id === `marcus-meta-workflows-2026-${suffix}`), suffix);
    }
    if (scenario.id === 'negative-control') assert.ok(!notes.some(n => /ads|campaign/i.test(n.title)));
    if (scenario.id === 'technical-retries') assert.ok(!notes.some(n => n.id.includes('photoroom')));
  }
});

test('follow-up resolution is topic-independent and does not leak into new questions', () => {
  for (const previous of ['How can testimonials help buyers trust our landing page?', 'How should we price the annual plan?', 'How do we hire our first engineer?', 'Why do subscribers stop using the app?']) {
    for (const focus of ['Why?', 'How long should we wait?', 'What would change your mind?', 'Can you give me a more practical example?']) {
      assert.ok(resolvedKnowledgeQuery({ focus, previous, app: '' }).focus.includes(previous));
    }
    for (const focus of ['Fix my HTML meta tags', 'How do we hire an engineer?', 'What should our annual price be?']) {
      assert.deepEqual(resolvedKnowledgeQuery({ focus, previous, app: '' }), { focus, previous: '', app: '' });
    }
  }
});

test('reviewed shared sources have their own hash-addressed index scope across topics', () => {
  const passages = sharedKnowledgePassages();
  assert.equal(passages.length, sharedMarketingDocuments().length);
  assert.ok(passages.length >= 299);
  assert.ok(passages.every(p => p.slug === SHARED_KNOWLEDGE_SCOPE && p.document && ['verified', 'curated'].includes(p.document.evidence)));
  for (const prefix of ['appmafia-', 'shortformsavage-', 'gabriel-app-', 'gessica-meta-']) assert.ok(passages.some(p => p.document?.id.startsWith(prefix)), prefix);
  assert.equal(new Set(passages.map(p => p.id)).size, passages.length);
  // Synthetic vectors verify plumbing only, not embedding relevance quality.
  const target = passages.find(p => p.document?.id === 'gabriel-app-hybrid-ads')!;
  assert.equal(sharedSemanticScores([1, 0], { [target.id]: [1, 0], stale: [1, 0] }).get(target.document!.id), 1);
  assert.equal(sharedSemanticScores([1, 0], { stale: [1, 0] }).size, 0);
  assert.equal(sharedSemanticScores([1, 0], { [target.id]: [0, 1] }).size, 0);
});

test('semantic matches recover shared evidence without bypassing channel gates or attribution', () => {
  const scores = new Map([['gabriel-app-hybrid-ads', 0.8], ['marcus-meta-workflows-2026-value-rules', 0.9]]);
  const query = { focus: 'Commercial interruptions seem to exchange future buyers for pennies today.', previous: '', app: '' };
  const notes = retrieveMarketingKnowledge(query, undefined, scores);
  assert.ok(notes.some(n => n.id === 'gabriel-app-hybrid-ads'));
  assert.ok(!notes.some(n => n.id.startsWith('marcus-meta-')));
  for (const budget of [0, 200, 3000, 8000]) assert.ok(JSON.stringify(retrieveMarketingKnowledge(query, budget, scores)).length <= Math.max(2, budget));
  for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: query.focus }], 'normal', ['marc-louvion'], null, false,
      { research: '', notes: [], sharedMarketing: notes }, delivery);
    assert.ok(prompt.context.includes(JSON.stringify(notes)));
    assert.match(prompt.context, /not the selected mentor’s experience/);
  }
});
