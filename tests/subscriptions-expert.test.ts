import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { getFounder, isPaywallExpert, PERSONA_ROSTER, RANKED, personaProfile, personaSubtitle } from '../src/lib/founders';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { PERSONAS } from '../src/data/personas.generated';
import { personaPrompt } from '../src/lib/prompt';
import { personaUploadQuestions } from '../src/lib/upload-examples';
import { MODES } from '../src/lib/modes';
import { POST } from '../src/app/api/chat/route';

const slug = 'adapty-subscriptions';
const founder = getFounder(slug)!;
const report = 'https://adapty.io/state-of-in-app-subscriptions-report/';

test('subscriptions expert is discoverable at the end of the roster without becoming a pinned roaster or ranked founder', () => {
  assert.equal(founder.kind, 'expert');
  assert.equal(isPaywallExpert(founder), false);
  assert.equal(founder.mrr, null);
  assert.ok(!RANKED.some(p => p.slug === slug));
  assert.equal(personaProfile(founder).url, report);
  assert.match(personaSubtitle(founder), /State of In-App Subscriptions 2026/);
  assert.ok(existsSync(new URL(`../public${founder.avatar}`, import.meta.url)));
  const index = PERSONA_ROSTER.findIndex(p => p.slug === slug);
  assert.ok(index >= PERSONA_ROSTER.length - 2);
  assert.deepEqual(PERSONA_ROSTER.slice(0, 2).map(p => p.slug), ['apple-reviewer', 'pieter-levels']);
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const topic of ['paywalls', 'retention', 'ads'] as const) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, topic, product: 'mobile', kind: 'expert' }).some(p => p.slug === slug));
  }
  for (const q of ['subscriptions', 'LTV CAC', 'growth expert', 'Adapty 2026']) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === slug), q);
  }
  assert.match(personaUploadQuestions(founder)[0].prompt, /subscription prices and trial terms/);
});

test('complete source skill is preserved and scoped to its own persona, with explicit methodology and model corrections', () => {
  const audit = JSON.parse(readFileSync(new URL('../content/research/adapty-subscriptions-2026-10-28.json', import.meta.url), 'utf8'));
  const skill = PERSONAS[slug].split('<upstream_skill>\n')[1].split('</upstream_skill>')[0];
  assert.equal(createHash('sha256').update(skill).digest('hex'), audit.sources[0].sha256);
  for (const section of ['## LTV Benchmarks', '## Pricing Benchmarks', '## Conversion Benchmarks', '## Retention Benchmarks', '## Refund Rate Benchmarks', '## LTV Prediction Calculator']) assert.ok(skill.includes(section), section);
  const prompt = personaPrompt(founder, PERSONAS[slug]);
  for (const text of ['gross USD revenue', '2025 transactions', 'quarterly defaults fall', 'net payer LTV', '0.99 at six months is below break-even', 'Projections:', 'Do not add a product pitch']) assert.ok(prompt.includes(text), text);
  assert.ok(!personaPrompt(getFounder('marc-louvion')!, PERSONAS['marc-louvion']).includes('IOS MONETIZATION EXPERT SOURCE SKILL: PROCEDURE AND RETRIEVED SECTIONS'));
  assert.ok(!prompt.includes('You are the Adapty Paywall Roaster'));
});

test('chat sends the subscriptions skill, selected voice, visual feedback and Apple priorities together', async () => {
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
    return new Response('data: {"choices":[{"delta":{"content":"Keep the clear terms; test the plan mix against cohort revenue."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  const image = { id: 'screen', name: 'subscription.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
  try {
    for (const mode of MODES) {
      const response = await POST(new Request('http://localhost/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
        body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug, mode: mode.id,
          messages: [{ role: 'user', content: 'Are my annual and monthly subscription offers clear? What should I test?', images: [image] }] }),
      }));
      assert.equal(response.status, 200);
      assert.match(await response.text(), /"type":"done"/);
      const system = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      for (const text of ['IOS MONETIZATION EXPERT SOURCE SKILL: PROCEDURE AND RETRIEVED SECTIONS', `Current conversation mode: ${mode.label}`, 'independent analyst, with no personal founder experience', 'Give feedback only', 'Apple guideline constraints take precedence', 'Continue citing your own State of In-App Subscriptions 2026 report', '<followups>']) assert.ok(system.includes(text), text);
      assert.ok(!system.includes('You are the Adapty Paywall Roaster'));
    }
  } finally { globalThis.fetch = original; }
});
