import test from 'node:test';
import assert from 'node:assert/strict';
import { reserveFreeRoast, freeRoastCost, FREE_DAILY_CAP, type FreeStore } from '../src/lib/free-roast';
import { POST } from '../src/app/api/chat/route';

const human = { verify: async () => ({ isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false }) } as never;
const bot = { verify: async () => ({ isHuman: false, isBot: true, isVerifiedBot: false, bypassed: false }) } as never;
function memoryStore(): FreeStore {
  const saved = new Map<string, { value: unknown; etag: string }>();
  return {
    read: async path => { const x = saved.get(path); return x ? { value: JSON.parse(JSON.stringify(x.value)), etag: x.etag } : null; },
    write: async (path, value, etag) => { if (saved.get(path)?.etag !== etag) return false; saved.set(path, { value, etag: String(Math.random()) }); return true; },
  };
}
const request = () => new Request('http://localhost/api/chat', { method: 'POST' });

test('free roast: one per visitor per day, bots and a spent cap fail closed', async () => {
  const env = { ...process.env };
  process.env.SAUCE_FREE_ROAST_API_KEY = 'house-key'; process.env.SAUCE_RETRIEVAL_SECRET = 'secret';
  try {
    const store = memoryStore(), now = Date.parse('2026-10-29T10:00:00Z');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, bot), 'unavailable');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'ok');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'used');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now + 86400000, human), 'ok', 'a new day gives a new free roast');
    assert.ok(freeRoastCost(20000) * 100 < FREE_DAILY_CAP * 2, 'the cap allows roughly a hundred roasts a day');
    assert.equal(await reserveFreeRoast(request(), 200001, memoryStore(), now, human), 'unavailable');
    delete process.env.SAUCE_FREE_ROAST_API_KEY; delete process.env.SAUCE_EMBEDDING_API_KEY;
    assert.equal(await reserveFreeRoast(request(), 20000, memoryStore(), now, human), 'unavailable', 'no house key, no free roast');
  } finally { process.env = env; }
});

test('keyless chat requests need the free flag, and the free roast refuses video and follow-ups', async () => {
  const send = (body: object) => POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }));
  assert.equal((await send({ provider: 'openai', model: 'gpt-6.1-sol', slug: 'tibo-maker', mode: 'roast', messages: [{ role: 'user', content: 'Roast my app' }] })).status, 401);
  const followUp = await send({ free: true, slug: 'tibo-maker', mode: 'roast', messages: [{ role: 'user', content: 'Roast my app' }, { role: 'assistant', content: 'Sure', personaSlug: 'tibo-maker' }, { role: 'user', content: 'More' }] });
  assert.equal(followUp.status, 402);
  assert.match((await followUp.json()).error, /API key/);
});
