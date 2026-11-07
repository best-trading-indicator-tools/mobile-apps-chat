import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PERSONA_ROSTER, getFounder } from '../src/lib/founders';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { detectProblemTopics, recommendMentors, type ProblemBrief } from '../src/lib/problem-brief';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';
import { POST } from '../src/app/api/chat/route';

test('David is discoverable by handle and specialty with a local portrait and no invented MRR', () => {
  const david = getFounder('david-attias')!;
  assert.equal(david.handle, 'david_attisaas');
  originalOrAuditedRevenue(david, () => assert.equal(david.mrr, null));
  assert.ok(existsSync(new URL(`../public${david.avatar}`, import.meta.url)));
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const q of ['@david_attisaas', 'viral feature', 'fonctionnalité virale']) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === david.slug), q);
  }
});

test('viral-feature intent routes to David without taking over general ideas or feature work', () => {
  for (const [problem, expected] of [
    ['Find a viral feature for my app. I need something to show on TikTok.', 'david-attias'],
    ['Find features that could go viral for my fitness app.', 'david-attias'],
    ['Je cherche une fonctionnalité virale à montrer avec le son coupé.', 'david-attias'],
    ['Find viral app ideas in a niche I can reach.', 'jacob-rodri'],
    ['Prioritize the next feature on my roadmap.', 'josh-mohrer'],
    ['I need UGC creator briefs and hooks for TikTok.', 'julia-pintar'],
  ]) {
    const topic = detectProblemTopics(problem)[0];
    const brief: ProblemBrief = { problem, topicId: topic.id, product: 'mobile', team: false, stage: '', outcome: '', constraints: '' };
    assert.equal(recommendMentors(brief, PERSONA_ROSTER)[0].slug, expected, problem);
  }
});

test('David chat loads his feature method and primary notes through the real route', async () => {
  const docs = retrieveKnowledge(KNOWLEDGE['david-attias'], 'Find my viral feature with a sound off demo and storyboard');
  assert.equal(docs[0].id, 'sound-off-feature');
  const original = globalThis.fetch;
  let payload = '';
  globalThis.fetch = mockAuditFetch(async (_url, init) => {
    if (!isClaimAuditRequest(init?.body)) payload = String(init?.body);
    return new Response('data: {"choices":[{"delta":{"content":"Test the transformation demo."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  try {
    const response = await POST(new Request('http://localhost/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
      body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug: 'david-attias', mode: 'hype', messages: [{ role: 'user', content: 'Find a viral feature with a sound off demo for my room design app.' }] }),
    }));
    assert.equal(response.status, 200);
    assert.match(await response.text(), /"type":"done"/);
    assert.ok(payload.includes('KNOWLEDGE PACK: David Attias'));
    assert.ok(payload.includes('2111479347425296476'));
    assert.ok(payload.includes('Module 2'));
    assert.ok(!payload.includes('claude.ai/artifact/'));
  } finally { globalThis.fetch = original; }
});
