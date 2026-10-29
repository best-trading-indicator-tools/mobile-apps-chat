import test from 'node:test';
import assert from 'node:assert/strict';
import { issueSearchAccess, validSearchAccess, searchActors, networkIdentity, authorizeSearch, browserCheck } from '../src/lib/search/access';
import { QueryEmbeddingCache } from '../src/lib/search/query-cache';
import { budgetDay, budgetMonth, reserveEmbeddingTokens, DAILY_QUERY_CAP, blobBudgetStore, type Ledger, type BudgetStore } from '../src/lib/search/budget';
import { POST as chat } from '../src/app/api/chat/route';
import { POST as models } from '../src/app/api/models/route';

const now = Date.parse('2026-10-29T12:00:00Z');
const key = 'a'.repeat(64), ip = 'b'.repeat(64), actors = { key, ip };
const fresh = (): Ledger => ({ version: 1, month: budgetMonth(now), reserved: 0, calls: 0, minute: Math.floor(now / 60000), minuteCalls: 0 });
function memory(start = fresh()) {
  let value = start, version = 1;
  const store: BudgetStore = {
    read: async () => ({ value: structuredClone(value), etag: String(version) }),
    write: async (_path, next, etag) => {
      if (etag !== String(version)) return false;
      value = structuredClone(next); version++; return true;
    },
  };
  return { store, value: () => value };
}
function environment(t: test.TestContext) {
  const vars = { SAUCE_HYBRID_SEARCH: 'enabled', SAUCE_RETRIEVAL_SECRET: 'test-signing-secret', SAUCE_EMBEDDING_API_KEY: 'owner-secret', VERCEL: '1' };
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  Object.assign(process.env, vars);
  t.after(() => { for (const [k, v] of Object.entries(old)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } });
  t.mock.method(Date, 'now', () => now);
}

test('search access cannot be forged, reused with another key/provider, or kept beyond 24 hours', () => {
  const token = issueSearchAccess('deepseek', 'user-key', now, 'secret')!;
  assert.equal(validSearchAccess(token, 'deepseek', 'user-key', now, 'secret'), true);
  assert.equal(validSearchAccess(token, 'openai', 'user-key', now, 'secret'), false);
  assert.equal(validSearchAccess(token, 'deepseek', 'another-key', now, 'secret'), false);
  assert.equal(validSearchAccess(token, 'deepseek', 'user-key', now + 86400000, 'secret'), false);
  assert.equal(validSearchAccess(token + 'x', 'deepseek', 'user-key', now, 'secret'), false);
  assert.equal(validSearchAccess(token, 'deepseek', 'user-key', now, 'other-secret'), false);
  assert.ok(!token.includes('user-key'));
});

test('provider verification issues an access proof only after a supported model is returned', async t => {
  environment(t);
  let status = 401;
  t.mock.method(globalThis, 'fetch', async () => status === 200
    ? Response.json({ data: [{ id: 'deepseek-v4-pro' }], object: 'list' })
    : Response.json({ error: { message: 'Invalid API key' } }, { status }));
  const call = () => models(new Request('http://localhost/api/models', { method: 'POST', headers: { 'x-sauce-key': 'user-key' }, body: JSON.stringify({ provider: 'deepseek' }) }));
  const failed = await call();
  assert.equal(failed.status, 401); assert.equal((await failed.json()).searchAccess, undefined);
  status = 200;
  const response = await call(), body = await response.json();
  assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(validSearchAccess(body.searchAccess, 'deepseek', 'user-key'), true);
});

test('IP quotas use only the platform header, group IPv6 rotations, and rotate anonymous hashes daily', t => {
  environment(t);
  assert.equal(searchActors(new Headers({ 'x-forwarded-for': '1.1.1.1', 'x-real-ip': '1.1.1.1' }), 'deepseek', 'key'), null);
  const headers = new Headers({ 'x-vercel-forwarded-for': '2001:db8:abcd:12::1', 'x-forwarded-for': '1.1.1.1' });
  const first = searchActors(headers, 'deepseek', 'key')!;
  headers.set('x-vercel-forwarded-for', '2001:0db8:abcd:0012:ffff::99');
  const rotated = searchActors(headers, 'deepseek', 'key')!;
  assert.deepEqual(first, rotated);
  assert.notEqual(searchActors(headers, 'deepseek', 'key', now + 86400000)?.ip, first.ip);
  assert.notEqual(searchActors(headers, 'deepseek', 'other-key')?.key, first.key);
  assert.equal(networkIdentity('::ffff:192.0.2.1'), networkIdentity('192.0.2.1'));
  for (const invalid of ['garbage', 'fe80::1%en0', '1.1.1.1, 2.2.2.2', '']) assert.equal(networkIdentity(invalid), null);
  assert.ok(!JSON.stringify(first).includes('2001:'));
});

test('bot, bypass, missing proof and bot-check failures cannot authorize owner-funded search', async t => {
  environment(t);
  const headers = { authorization: 'Bearer key', 'x-sauce-search-access': issueSearchAccess('deepseek', 'key')!, 'x-vercel-forwarded-for': '203.0.113.1' };
  const request = new Request('http://localhost/api/chat', { headers });
  let calls = 0, fail = false;
  let result = { isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false };
  t.mock.method(browserCheck, 'verify', async () => { calls++; if (fail) throw new Error('offline'); return result; });
  assert.equal(await authorizeSearch(new Request('http://localhost'), 'deepseek', 'key'), null);
  assert.equal(await authorizeSearch(new Request('http://localhost', { headers: { ...headers, 'x-sauce-key': 'key' } }), 'deepseek', 'key'), null);
  assert.equal(calls, 0);
  assert.ok(await authorizeSearch(request, 'deepseek', 'key'));
  for (const patch of [{ isBot: true }, { isVerifiedBot: true }, { bypassed: true }, { isHuman: false }]) {
    result = { isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false, ...patch };
    assert.equal(await authorizeSearch(request, 'deepseek', 'key'), null);
  }
  fail = true;
  assert.equal(await authorizeSearch(request, 'deepseek', 'key'), null);
});

test('forged key requests never read the budget or make an embedding call', async t => {
  environment(t);
  let paidCalls = 0, reads = 0, checks = 0;
  t.mock.method(blobBudgetStore, 'read', async () => { reads++; throw new Error('Must not read'); });
  t.mock.method(browserCheck, 'verify', async () => { checks++; throw new Error('Must not check'); });
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    if (String(url).includes('/embeddings')) paidCalls++;
    return Response.json({ error: { message: 'Invalid API key' } }, { status: String(url).includes('deepseek') ? 401 : 503 });
  });
  const response = await chat(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'x-sauce-key': 'forged-key' }, body: JSON.stringify({
    provider: 'deepseek', model: 'deepseek-v4-pro', slug: 'marc-louvion', messages: [{ role: 'user', content: 'A new random question' }],
  }) }));
  assert.equal(response.status, 401);
  assert.equal(paidCalls, 0); assert.equal(reads, 0); assert.equal(checks, 0);
});

test('the production BotID SDK excludes the provider credential from verification data and forces free Basic', async t => {
  environment(t);
  const oldNodeEnv = process.env.NODE_ENV, oldOidc = process.env.VERCEL_OIDC_TOKEN;
  Object.assign(process.env, { NODE_ENV: 'production', VERCEL_OIDC_TOKEN: 'test-vercel-oidc' });
  const globals = globalThis as typeof globalThis & { [key: symbol]: unknown };
  const context = Symbol.for('@vercel/request-context'), previous = globals[context];
  globals[context] = { get: () => ({ headers: { authorization: 'Bearer secret-user-key', host: 'gimmethesauce.com', 'x-is-human': 'test-proof' },
    url: 'https://gimmethesauce.com/api/chat', mutateResponseHeadersBeforeFlush: () => {} }) };
  t.after(() => {
    if (previous === undefined) delete globals[context]; else globals[context] = previous;
    if (oldNodeEnv === undefined) Reflect.deleteProperty(process.env, 'NODE_ENV'); else Object.assign(process.env, { NODE_ENV: oldNodeEnv });
    if (oldOidc === undefined) delete process.env.VERCEL_OIDC_TOKEN; else process.env.VERCEL_OIDC_TOKEN = oldOidc;
  });
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    calls++;
    assert.ok(String(url).startsWith('https://api.vercel.com/bot-protection/'));
    assert.equal(JSON.parse(String(init?.body)).forceCheckLevel, 'basic');
    assert.ok(!String(init?.body).includes('secret-user-key'));
    return Response.json({ isBot: false, isVerifiedBot: false, bypassed: false });
  });
  assert.equal((await browserCheck.verify()).isHuman, true);
  assert.equal(calls, 1);
});

test('a key gets 10 new embeddings per minute, 200 per Dubai day, with no extra reservations when denied', async () => {
  const state = memory();
  for (let i = 0; i < 10; i++) assert.equal(await reserveEmbeddingTokens(512, state.store, now, actors), true);
  assert.equal(await reserveEmbeddingTokens(512, state.store, now, actors), false);
  assert.equal(state.value().calls, 10);
  for (let i = 10; i < 200; i++) assert.equal(await reserveEmbeddingTokens(512, state.store, now + Math.floor(i / 10) * 60000, actors), true);
  assert.equal(await reserveEmbeddingTokens(512, state.store, now + 30 * 60000, actors), false);
  assert.equal(state.value().calls, 200);
  assert.equal(state.value().abuse?.actors[`k:${key}`].count, 200);
});

test('rotating valid keys cannot bypass the IP quota', async () => {
  const state = memory();
  const actor = (i: number) => ({ key: i.toString(16).padStart(64, '0'), ip });
  for (let i = 0; i < 30; i++) assert.equal(await reserveEmbeddingTokens(10, state.store, now, actor(i)), true);
  assert.equal(await reserveEmbeddingTokens(10, state.store, now, actor(30)), false);
  for (let i = 30; i < 500; i++) assert.equal(await reserveEmbeddingTokens(10, state.store, now + Math.floor(i / 30) * 60000, actor(i)), true);
  assert.equal(await reserveEmbeddingTokens(10, state.store, now + 30 * 60000, actor(500)), false);
  assert.equal(state.value().calls, 500);
});

test('concurrent requests cannot race past the last per-key allowance', async () => {
  const minute = Math.floor(now / 60000);
  const state = memory({ ...fresh(), abuse: { day: budgetDay(now), reserved: 0, actors: { [`k:${key}`]: { count: 9, minute, minuteCount: 9 } } } });
  const result = await Promise.all(Array.from({ length: 12 }, () => reserveEmbeddingTokens(512, state.store, now, actors)));
  assert.equal(result.filter(Boolean).length, 1);
  assert.equal(state.value().calls, 1);
});

test('daily query spending stops at 50 cents and resets without resetting the monthly counter', async () => {
  const state = memory({ ...fresh(), reserved: DAILY_QUERY_CAP - 20, abuse: { day: budgetDay(now), reserved: DAILY_QUERY_CAP - 20, actors: {} } });
  assert.equal(await reserveEmbeddingTokens(1, state.store, now, actors), true);
  assert.equal(await reserveEmbeddingTokens(1, state.store, now, actors), false);
  const nextDay = Date.parse('2026-10-29T20:00:00Z');
  assert.notEqual(budgetDay(now), budgetDay(nextDay));
  assert.equal(await reserveEmbeddingTokens(1, state.store, nextDay, actors), true);
  assert.equal(state.value().reserved, DAILY_QUERY_CAP + 20);
  assert.equal(state.value().abuse?.reserved, 20);
  assert.equal(await reserveEmbeddingTokens(10, memory({ ...fresh(), abuse: { day: 'bad', reserved: 0, actors: {} } }).store, now, actors), false);
});

test('in-flight repeats share one embedding, expiry renews it, and failures back off briefly', async () => {
  const cache = new QueryEmbeddingCache(); let calls = 0;
  const create = async () => { calls++; return [1, 2, 3]; };
  assert.deepEqual(await Promise.all(Array.from({ length: 20 }, () => cache.get('same-question-and-key', create, now))), Array.from({ length: 20 }, () => [1, 2, 3]));
  assert.equal(calls, 1);
  await cache.get('same-question-and-key', create, now + 600001); assert.equal(calls, 2);
  const fail = async () => { calls++; throw new Error('unavailable'); };
  assert.equal(await cache.get('failed', fail, now), null);
  assert.equal(await cache.get('failed', fail, now + 9999), null); assert.equal(calls, 3);
  assert.equal(await cache.get('failed', fail, now + 10000), null); assert.equal(calls, 4);
});
