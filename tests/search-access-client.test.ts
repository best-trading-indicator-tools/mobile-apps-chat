import test from 'node:test';
import assert from 'node:assert/strict';
import { refreshSearchAccess } from '../src/lib/search-access-client';
import { runMentorRound } from '../src/lib/mentor-round';

const now = Date.parse('2026-11-06T12:00:00Z');
const proof = (expires: number) => Buffer.from(JSON.stringify({ expires })).toString('base64url') + '.server-signature';
const signal = new AbortController().signal;
test('expired verification refreshes once and shares the new proof without changing credentials', async () => {
  const connection = { provider: 'deepseek' as const, apiKey: 'synthetic-refresh', searchAccess: proof(now - 1) };
  const next = proof(now + 86400000); let calls = 0;
  const request: typeof fetch = async (url, init) => {
    calls++; assert.equal(url, '/api/models');
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer synthetic-refresh');
    assert.deepEqual(JSON.parse(String(init?.body)), { provider: 'deepseek' });
    return Response.json({ searchAccess: next, models: ['must-not-change-model'] });
  };
  assert.deepEqual(await Promise.all([refreshSearchAccess(connection, signal, request, now), refreshSearchAccess(connection, signal, request, now)]), [next, next]);
  assert.equal(await refreshSearchAccess(connection, signal, request, now + 1000), next);
  assert.equal(calls, 1); assert.equal(connection.searchAccess, proof(now - 1));
});
test('failed verification backs off and key changes cannot reuse another key’s proof', async () => {
  let calls = 0;
  const request: typeof fetch = async () => { calls++; return Response.json({}, { status: 401 }); };
  const connection = { provider: 'deepseek' as const, apiKey: 'synthetic-rejected' };
  assert.equal(await refreshSearchAccess(connection, signal, request, now), undefined);
  assert.equal(await refreshSearchAccess(connection, signal, request, now + 1000), undefined);
  assert.equal(calls, 1);
  assert.equal(await refreshSearchAccess({ ...connection, apiKey: 'synthetic-changed' }, signal, request, now + 1000), undefined);
  assert.equal(calls, 2);
});
test('fresh verification needs no request and malformed responses cannot grant search', async () => {
  const next = proof(now + 86400000);
  assert.equal(await refreshSearchAccess({ provider: 'openai', apiKey: 'synthetic', searchAccess: next }, signal, async () => { throw Error('Not called'); }, now), next);
  assert.equal(await refreshSearchAccess({ provider: 'openai', apiKey: 'synthetic-malformed' }, signal, async () => Response.json({ searchAccess: 'invalid' }), now), undefined);
});
test('browser rounds skip verification for search opt-out and free replies', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  try {
    for (const free of [false, true]) {
      await runMentorRound({ history: [{ role: 'user', content: 'Help with a launch' }], hostSlug: 'marc-louvion', participants: ['marc-louvion'],
        connection: { provider: 'deepseek', model: 'deepseek-v4-pro', apiKey: 'synthetic-optout', free }, hybridSearch: free, mode: 'normal', signal,
        onReply: () => {}, request: async url => { assert.equal(url, '/api/chat'); return new Response('{"type":"delta","text":"A reply"}\n{"type":"done"}\n'); } });
    }
  } finally { if (original) Object.defineProperty(globalThis, 'window', original); else Reflect.deleteProperty(globalThis, 'window'); }
});

test('an opted-in browser round forwards the refreshed proof to the unchanged chat model', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  const next = proof(Date.now() + 86400000), calls: string[] = [];
  try {
    await runMentorRound({ history: [{ role: 'user', content: 'A new product decision' }], hostSlug: 'marc-louvion', participants: ['marc-louvion'],
      connection: { provider: 'deepseek', model: 'deepseek-v4-pro', apiKey: 'synthetic-browser-refresh' }, mode: 'normal', signal, onReply: () => {},
      request: async (url, init) => {
        calls.push(String(url));
        if (url === '/api/models') return Response.json({ searchAccess: next, models: ['not-selected'] });
        assert.equal(new Headers(init?.headers).get('x-sauce-search-access'), next);
        assert.equal(JSON.parse(String(init?.body)).model, 'deepseek-v4-pro');
        return new Response('{"type":"delta","text":"A reply"}\n{"type":"done"}\n');
      } });
    assert.deepEqual(calls, ['/api/models', '/api/chat']);
  } finally { if (original) Object.defineProperty(globalThis, 'window', original); else Reflect.deleteProperty(globalThis, 'window'); }
});
