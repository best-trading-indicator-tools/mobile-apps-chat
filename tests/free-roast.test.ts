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

test('free roast: three replies per visitor per day, bots and a spent cap fail closed', async () => {
  const env = { ...process.env };
  process.env.SAUCE_FREE_ROAST_API_KEY = 'house-key'; process.env.SAUCE_RETRIEVAL_SECRET = 'secret';
  try {
    const store = memoryStore(), now = Date.parse('2026-10-29T10:00:00Z');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, bot), 'unavailable');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'ok');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'ok');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'ok');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now, human), 'used');
    assert.equal(await reserveFreeRoast(request(), 20000, store, now + 86400000, human), 'ok', 'a new day gives a new free roast');
    assert.ok(freeRoastCost(20000) * 100 < FREE_DAILY_CAP * 2, 'the cap allows roughly a hundred roasts a day');
    assert.equal(await reserveFreeRoast(request(), 200001, memoryStore(), now, human), 'unavailable');
    delete process.env.SAUCE_FREE_ROAST_API_KEY; delete process.env.SAUCE_EMBEDDING_API_KEY;
    assert.equal(await reserveFreeRoast(request(), 20000, memoryStore(), now, human), 'unavailable', 'no house key, no free roast');
  } finally { process.env = env; }
});

test('free history permits two follow-ups but rejects videos, mixed personas and extra turns', async () => {
  const denied = await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({provider:'openai',model:'gpt-6.1-sol',slug:'tibo-maker',mode:'roast',messages:[{role:'user',content:'Roast my app'}]})}));
  assert.equal(denied.status,401);
  const { freeConversationAllowed, readFreeAllowance, freeAllowanceDay } = await import('../src/lib/free-allowance');
  const history = [{role:'user'}, {role:'assistant',personaSlug:'tibo-maker'}, {role:'user'}];
  assert.equal(freeConversationAllowed(history,['tibo-maker']),true);
  assert.equal(freeConversationAllowed([...history,{role:'assistant'},{role:'user'}],['tibo-maker']),true);
  assert.equal(freeConversationAllowed([...history,...history,{role:'user'}],['tibo-maker']),false);
  assert.equal(freeConversationAllowed([{role:'user',video:{}}],['tibo-maker']),false);
  assert.equal(freeConversationAllowed(history,['tibo-maker','adapty']),false);
  assert.equal(freeConversationAllowed([{role:'user'},{role:'assistant',personaSlug:'adapty'},{role:'user'}],['tibo-maker']),false);
  const now=Date.parse('2026-11-06T08:00:00Z');
  const raw=JSON.stringify({day:freeAllowanceDay(now),count:3});
  assert.equal(readFreeAllowance(raw,now),3);assert.equal(readFreeAllowance(raw,now+86400000),0);assert.equal(readFreeAllowance('1',now),0);
  const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({free:true,slug:'tibo-maker',mode:'roast',messages:[{role:'user',content:'x'},{role:'assistant',content:'x'},{role:'user',content:'x'},{role:'assistant',content:'x'},{role:'user',content:'x'},{role:'assistant',content:'x'},{role:'user',content:'x'}]})}));
  assert.equal(response.status,402);
});

test('a free team round covers one question for up to three mentors, never a follow-up or a fourth mentor', async () => {
  const { freeConversationAllowed } = await import('../src/lib/free-allowance');
  const team = ['marc-louvion', 'pieter-levels', 'nikita-bier'];
  const ask = { role: 'user' };
  assert.equal(freeConversationAllowed([ask], team), true);
  assert.equal(freeConversationAllowed([ask, { role: 'assistant', personaSlug: 'marc-louvion' }], team), true);
  assert.equal(freeConversationAllowed([ask, { role: 'assistant', personaSlug: 'marc-louvion' }, { role: 'assistant', personaSlug: 'pieter-levels' }], team), true);
  // Every mentor has answered: no further free reply in this round.
  assert.equal(freeConversationAllowed([ask, ...team.map(personaSlug => ({ role: 'assistant', personaSlug }))], team), false);
  // A follow-up question after the team round is not free.
  assert.equal(freeConversationAllowed([ask, { role: 'assistant', personaSlug: 'marc-louvion' }, { role: 'user' }], team), false);
  // Repeated or outside speakers, video and teams above three are rejected.
  assert.equal(freeConversationAllowed([ask, { role: 'assistant', personaSlug: 'marc-louvion' }, { role: 'assistant', personaSlug: 'marc-louvion' }], team), false);
  assert.equal(freeConversationAllowed([ask, { role: 'assistant', personaSlug: 'tibo-maker' }], team), false);
  assert.equal(freeConversationAllowed([{ role: 'user', video: {} }], team), false);
  assert.equal(freeConversationAllowed([ask], [...team, 'tibo-maker']), false);
});
