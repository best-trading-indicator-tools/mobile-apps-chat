import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EXPERTS, RANKED, getFounder, personaSubtitle } from '../src/lib/founders';
import { MODES } from '../src/lib/modes';
import { PERSONAS } from '../src/data/personas.generated';
import { POST } from '../src/app/api/chat/route';

test('Matt Epstein is discoverable as a launch specialist with complete research', () => {
  const matt = getFounder('matt-epstein')!;
  assert.ok(matt);
  assert.ok(EXPERTS.some(f => f.slug === matt.slug));
  assert.ok(!RANKED.some(f => f.slug === matt.slug));
  assert.equal(matt.specialty, 'launch');
  originalOrAuditedRevenue(matt, () => assert.equal(matt.mrr, null));
  assert.match(personaSubtitle(matt), /Launch videos/);
  assert.ok(existsSync(new URL(`../public${matt.avatar}`, import.meta.url)));
  assert.equal(matt.starters.length, 6);
  for (const source of matt.sources) assert.ok(PERSONAS[matt.slug].includes(source.url));
  assert.match(PERSONAS[matt.slug], /Sauce editorial synthesis/);
});

test('launch chat streams Matt research and preserves its specialty across all eight modes', async () => {
  const original = globalThis.fetch;
  let payload: { messages: { role: string; content: string }[] };
  globalThis.fetch = mockAuditFetch(async (_url, init) => {
    if (!isClaimAuditRequest(init?.body)) payload = JSON.parse(String(init?.body));
    return new Response('data: {"choices":[{"delta":{"content":"Here is a proposed launch concept."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', {
      headers: { 'content-type': 'text/event-stream' },
    });
  });
  try {
    for (const mode of MODES) {
      const response = await POST(new Request('http://localhost/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
        body: JSON.stringify({
          provider: 'deepseek', model: 'deepseek-flash', slug: 'matt-epstein', mode: mode.id,
          messages: [{ role: 'user', content: 'Plan a launch video for my new service.' }],
        }),
      }));
      assert.equal(response.status, 200, mode.id);
      const events = (await response.text()).trim().split('\n').map(line => JSON.parse(line));
      assert.ok(!events.some(event => event.type === 'apple-policy'), 'a service launch is not an App Store app, so no Apple check');
      assert.equal(events.find(event => event.type === 'delta')?.text, 'Here is a proposed launch concept.');
      assert.equal(events.at(-1).type, 'done');
      const system = payload!.messages.find(m => m.role === 'system')!.content;
      assert.ok(system.includes('KNOWLEDGE PACK: Matt Epstein'));
      assert.ok(system.includes('Your specialty is launch videos for apps, SaaS, services and products'));
      assert.ok(system.includes('no continuous video playback, audio listening, browsing, rendering, publishing'));
      assert.ok(system.includes('No guaranteed virality'));
      assert.ok(system.includes(`Current conversation mode: ${mode.label}`));
      assert.ok(!system.includes('STATE OF PAYWALLS 2026 SKILL'));
      assert.ok(!system.includes('Your specialty is UGC'));
    }
  } finally {
    globalThis.fetch = original;
  }
});
