import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RANKED, getFounder, formatMonthlyRevenue, personaProfile } from '../src/lib/founders';
import { MODES } from '../src/lib/modes';
import { PERSONAS } from '../src/data/personas.generated';
import { personaCore } from '../src/lib/context-selection';
import { POST } from '../src/app/api/chat/route';

const slugs = ['tibo-maker', 'pieter-levels'];

test('Tibo and Pieter have complete founder profiles with distinct revenue evidence', () => {
  for (const slug of slugs) {
    const founder = getFounder(slug)!;
    assert.ok(founder);
    assert.equal(founder.kind, 'founder');
    assert.ok(RANKED.some(f => f.slug === slug));
    assert.equal(founder.starters.length, 6);
    assert.ok(existsSync(new URL(`../public${founder.avatar}`, import.meta.url)));
    for (const source of founder.sources) assert.ok(PERSONAS[slug].includes(source.url), source.url);
    assert.match(PERSONAS[slug], /Sauce editorial synthesis/);
    assert.match(PERSONAS[slug], /There is no browsing/);
  }
  const tibo = getFounder('tibo-maker')!;
  assert.equal(personaProfile(tibo).url, 'https://x.com/tibo_maker');
  originalOrAuditedRevenue(tibo, () => {
  assert.equal(tibo.mrr?.monthly, 1_000_000);
  assert.match(tibo.mrr!.asOf, /Website checked/);
  assert.match(tibo.revenueNote!, /portfolio/);
  assert.match(tibo.revenueNote!, /no exact exit amount/);
  });
  const pieter = getFounder('pieter-levels')!;
  assert.equal(personaProfile(pieter).url, 'https://x.com/levelsio');
  originalOrAuditedRevenue(pieter, () => {
  assert.equal(formatMonthlyRevenue(pieter.mrr!), '$200K–$250K');
  assert.match(pieter.mrr!.label, /business revenue/);
  assert.match(pieter.revenueNote!, /unrealized investment gains.*excluded/);
  });
});

test('both founder packs stream through the chat API in every mode without expert cross-wiring', async () => {
  const original = globalThis.fetch;
  let payload: { messages: { role: string; content: string }[] };
  globalThis.fetch = mockAuditFetch(async (_url, init) => {
    const incoming = JSON.parse(String(init?.body));
    const incomingSystem = incoming.messages.find((m: { role: string }) => m.role === 'system').content as string;
    if (incomingSystem.startsWith('You are the evidence editor')) {
      const reference = JSON.parse(incomingSystem.match(/<mentor_reference>\n([\s\S]*?)\n<\/mentor_reference>/)![1]);
      const draftSystem = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      assert.ok(draftSystem.includes(reference.persona), 'Review retains the complete original persona as reference');
      assert.ok(draftSystem.includes(reference.mode), 'Review retains the complete original mode as reference');
    } else payload = incoming; // Delivery-order assertions below apply to the original author prompt.
    return new Response('data: {"choices":[{"delta":{"content":"Here is a proposed experiment."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', {
      headers: { 'content-type': 'text/event-stream' },
    });
  });
  try {
    for (const slug of slugs) {
      for (const mode of MODES) {
        const response = await POST(new Request('http://localhost/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
          body: JSON.stringify({
            provider: 'deepseek', model: 'deepseek-flash', slug, mode: mode.id,
            messages: [{ role: 'user', content: 'Help me validate and grow my SaaS.' }],
          }),
        }));
        assert.equal(response.status, 200, `${slug}/${mode.id}`);
        const events = (await response.text()).trim().split('\n').map(line => JSON.parse(line));
        assert.ok(!events.some(event => event.type === 'apple-policy'), 'SaaS validation does not need App Store rules');
        assert.equal(events.find(event => event.type === 'delta')?.text, 'Here is a proposed experiment.');
        assert.equal(events.at(-1).type, 'done');
        const system = payload!.messages.find(m => m.role === 'system')!.content;
        assert.ok(system.includes(`KNOWLEDGE PACK: ${getFounder(slug)!.name}`));
        assert.ok(system.includes(personaCore(PERSONAS[slug])));
        assert.ok(!system.includes(PERSONAS[slugs.find(s => s !== slug)!]));
        assert.ok(system.includes(`Current conversation mode: ${mode.label}`));
        assert.ok(!system.includes('STATE OF PAYWALLS 2026 SKILL'));
        assert.ok(!system.includes('Use the Ilias Ism research'));
      }
    }
  } finally {
    globalThis.fetch = original;
  }
});
