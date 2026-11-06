import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getFounder, isPaywallExpert, PERSONA_ROSTER, personaProfile } from '../src/lib/founders';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';
import { personaUploadQuestions } from '../src/lib/upload-examples';
import { POST } from '../src/app/api/chat/route';

test('Vahe is discoverable for monetization and retention without taking the pinned Adapty role', () => {
  const vahe = getFounder('vahe-baghdasaryan')!;
  assert.equal(vahe.name, 'Vahe Baghdasaryan');
  assert.equal(vahe.kind, 'founder');
  assert.equal(isPaywallExpert(vahe), false);
  originalOrAuditedRevenue(vahe, () => assert.equal(vahe.mrr, null));
  assert.equal(personaProfile(vahe).url, 'https://x.com/vahebagdasar');
  assert.ok(existsSync(new URL(`../public${vahe.avatar}`, import.meta.url)));
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const q of ['@vahebagdasar', 'Tangent', 'Vahe Bagdasaryan']) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === vahe.slug), q);
  }
  for (const topic of ['paywalls', 'retention', 'ads'] as const) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, topic, product: 'mobile', kind: 'founder' }).some(p => p.slug === vahe.slug));
  }
  assert.deepEqual(PERSONA_ROSTER.slice(0, 2).map(p => p.slug), ['apple-reviewer', 'pieter-levels']);
  assert.deepEqual(PERSONA_ROSTER.filter(p => ['ilias-ism', 'adapty', 'adapty-subscriptions', 'adapty-meta-ads'].includes(p.slug)).map(p => p.slug), ['ilias-ism', 'adapty', 'adapty-subscriptions', 'adapty-meta-ads']);
  assert.match(personaUploadQuestions(vahe)[1].prompt, /onboarding.*paywall.*screenshots in order.*screen recording/);
});

test('Vahe source retrieval preserves dated evidence and separates funding from exit value', () => {
  const docs = KNOWLEDGE['vahe-baghdasaryan'];
  const requiredSources = [
    'paywall-principles', 'redesign-case-studies', 'discount-cannibalization', 'lifecycle-segments',
    'search-ads-economics', 'mature-app-growth', 'involuntary-churn', 'qonversion-interview',
    'superwall-interview-notes', 'tangent-superwall', 'trial-swap', 'paid-intro-d90',
    'onboarding-personalization', 'tangent-founder-announcement',
  ];
  for (const id of requiredSources) assert.ok(docs.some(doc => doc.id === id), id);
  assert.equal(new Set(docs.map(d => d.url)).size, docs.length);
  for (const doc of docs) assert.ok(PERSONAS['vahe-baghdasaryan'].includes(doc.url));
  for (const [query, id] of [
    ['Discount cannibalization and payback', 'discount-cannibalization'],
    ['Involuntary churn from payment failure', 'involuntary-churn'],
    ['Pricing survey and localization', 'qonversion-interview'],
    ['Paid introductory offer D90 ARPU', 'paid-intro-d90'],
    ['Tangent acquisition price', 'tangent-superwall'],
  ]) assert.ok(retrieveKnowledge(docs, query).some(d => d.id === id), query);
  assert.match(docs.find(d => d.id === 'tangent-superwall')!.summary, /funding, not the Tangent purchase price/);
  assert.match(docs.find(d => d.id === 'redesign-case-studies')!.summary, /trial-toggle rejections/);
  assert.match(docs.find(d => d.id === 'superwall-interview-notes')!.summary, /not the complete recording or transcript/);
});

test('Vahe visual reviews keep his own expertise, mode and shared policy priorities', async () => {
  const original = globalThis.fetch;
  let payload: { messages: { role: string; content: unknown }[] };
  globalThis.fetch = mockAuditFetch(async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('isolated test: use checked fallback');
    const incoming = JSON.parse(String(init?.body));
    const incomingSystem = incoming.messages.find((m: { role: string }) => m.role === 'system').content as string;
    if (incomingSystem.startsWith('You are the evidence editor')) {
      const reference = JSON.parse(incomingSystem.match(/<mentor_reference>\n([\s\S]*?)\n<\/mentor_reference>/)![1]);
      const draftSystem = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      assert.ok(draftSystem.includes(reference.persona), 'Review retains the complete original persona as reference');
      assert.ok(draftSystem.includes(reference.mode), 'Review retains the complete original mode as reference');
    } else payload = incoming; // Delivery-order assertions below apply to the original author prompt.
    return new Response('data: {"choices":[{"delta":{"content":"Keep the clear benefit. Test the offer against cohort revenue."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  const image = { id: 'screen', name: 'paywall.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
  try {
    const response = await POST(new Request('http://localhost/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
      body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug: 'vahe-baghdasaryan', mode: 'roast',
        messages: [{ role: 'user', content: 'Roast this paywall. Should I add a trial toggle?', images: [image] }] }),
    }));
    assert.equal(response.status, 200);
    const events = (await response.text()).trim().split('\n').map(line => JSON.parse(line));
    assert.equal(events.at(-1).type, 'done');
    const system = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
    for (const term of ['KNOWLEDGE PACK: Vahe Baghdasaryan', 'Current conversation mode: Roast', 'subscription economics', 'Give feedback only', 'Apple guideline constraints take precedence', 'Do not name, link or cite the secondary Adapty State of Paywalls report', 'trial-toggle rejections', '<followups>']) assert.ok(system.includes(term), term);
    assert.ok(!system.includes('You are the Adapty Paywall Roaster'));
  } finally { globalThis.fetch = original; }
});
