import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EXPERTS, RANKED, PERSONA_ROSTER, getFounder, personaExpertise, personaProfile } from '../src/lib/founders';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';
import { MODES } from '../src/lib/modes';
import { POST } from '../src/app/api/chat/route';

test('Rob is an X specialist discoverable by handle, product and topic without changing pinned experts', () => {
  const rob = getFounder('rob-hallam')!;
  assert.equal(rob.name, 'Rob Hallam');
  assert.equal(rob.specialty, 'x-growth');
  originalOrAuditedRevenue(rob, () => assert.equal(rob.mrr, null));
  assert.ok(EXPERTS.includes(rob));
  assert.ok(!RANKED.includes(rob));
  assert.equal(rob.starters.length, 6);
  assert.ok(existsSync(new URL(`../public${rob.avatar}`, import.meta.url)));
  assert.equal(personaExpertise(rob), 'X growth · Attention & virality');
  assert.equal(personaProfile(rob).url, 'https://x.com/robj3d3');
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const q of ['@robj3d3', 'SuperX', 'twitter', 'X virality']) {
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === rob.slug), q);
  }
  for (const product of ['mobile', 'saas'] as const) {
    assert.deepEqual(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, topic: 'x-growth', product, kind: 'expert' }).map(p => p.slug), ['rob-hallam']);
  }
  assert.deepEqual(PERSONA_ROSTER.slice(0, 2).map(p => p.slug), ['apple-reviewer', 'pieter-levels']);
  assert.deepEqual(PERSONA_ROSTER.filter(p => ['ilias-ism', 'adapty', 'adapty-subscriptions', 'adapty-meta-ads'].includes(p.slug)).map(p => p.slug), ['ilias-ism', 'adapty', 'adapty-subscriptions', 'adapty-meta-ads']);
});

test('Rob research retrieves relevant original notes and preserves attribution and evidence limits', () => {
  const docs = KNOWLEDGE['rob-hallam'];
  const originalIds = ["profile-positioning", "public-story", "content-mix", "study-hooks", "double-down", "idea-research", "validate-short", "repurpose-winners", "attention-trust", "growth-loop", "views-customers", "video-opening", "useful-launch", "small-account", "bounded-series", "before-building", "official-identity", "superx", "public-course", "starter-story-intro", "x-authenticity"];
  for (const id of originalIds) assert.ok(docs.some(d => d.id === id), `Historical source retained: ${id}`);
  assert.equal(new Set(docs.map(d => d.url)).size, docs.length);
  for (const doc of docs) {
    assert.ok(doc.summary.length > 100);
    assert.match(doc.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(doc.checkedAt >= (doc.id === 'views-customers' ? '2026-10-30' : '2026-10-28'));
    assert.ok(PERSONAS['rob-hallam'].includes(doc.url));
  }
  assert.ok(retrieveKnowledge(docs, 'Roast this tweet').some(d => d.id === 'study-hooks'));
  assert.ok(retrieveKnowledge(docs, 'Views but no customers').some(d => d.id === 'views-customers'));
  assert.ok(retrieveKnowledge(docs, 'Improve my bio').some(d => d.id === 'profile-positioning'));
  assert.match(docs.find(d => d.id === 'small-account')!.summary, /inventing.*backstory/);
  assert.match(docs.find(d => d.id === 'starter-story-intro')!.summary, /00:00–04:23/);
  assert.match(PERSONAS['rob-hallam'], /Sauce editorial synthesis/);
  assert.match(PERSONAS['rob-hallam'], /No complete podcast, video-only lesson or paid course/);
});

test('Rob text, image and video chats preserve X expertise, all modes and shared policy priorities', async () => {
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
    return new Response('data: {"choices":[{"delta":{"content":"Keep the concrete promise. Make the proof clearer."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  const image = { id: 'frame', name: '0:00', mediaType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
  const video = { id: 'clip', name: 'founder.mp4', duration: 8, width: 360, height: 640, times: [0, 7.95], frames: [image, image, image], transcript: 'Here is what my product does.', transcriptSource: 'provided', reviewType: 'general' };
  try {
    for (const mode of MODES) for (const attachment of [{}, { images: [image] }, { video }]) {
      const response = await POST(new Request('http://localhost/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
        body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug: 'rob-hallam', mode: mode.id,
          messages: [{ role: 'user', content: 'Review my X launch post. What should I keep and change?', ...attachment }] }),
      }));
      assert.equal(response.status, 200, mode.id);
      const events = (await response.text()).trim().split('\n').map(line => JSON.parse(line));
      assert.ok(!events.some(event => event.type === 'apple-policy'), 'an X post review is not an App Store topic');
      assert.equal(events.at(-1).type, 'done');
      const system = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      for (const term of ['KNOWLEDGE PACK: Rob Hallam', 'Your specialty is X growth, attention and virality', `Current conversation mode: ${mode.label}`, 'No guaranteed virality', 'no continuous video playback, audio listening, browsing', 'Apple guideline constraints take precedence', '<followups>']) assert.ok(system.includes(term), term);
      assert.equal(system.includes('SHARED PAYWALL BACKGROUND'), 'images' in attachment || 'video' in attachment, 'text-only X launch copy skips secondary paywall data');
      assert.ok(!system.includes('You are the Adapty Paywall Roaster'));
      assert.ok(!system.includes('Your specialty is launch videos'));
      if ('images' in attachment || 'video' in attachment) {
        assert.ok(system.includes('X POST / PROFILE review'));
        assert.ok(system.includes('Give feedback only'));
      }
      if ('video' in attachment) assert.ok(JSON.stringify(payload!).includes('Audio is NOT sent'));
    }
  } finally { globalThis.fetch = original; }
});
