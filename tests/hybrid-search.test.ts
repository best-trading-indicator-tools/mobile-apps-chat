import test from 'node:test';
import assert from 'node:assert/strict';
import { MONTHLY_CAP, NANODOLLARS_PER_TOKEN, PRICE_VALID_UNTIL, reserveEmbeddingTokens, budgetMonth, ledgerPath, blobBudgetStore, type BudgetStore, type Ledger } from '../src/lib/search/budget';
import { embed, embedFailure, embeddingTokens, EMBEDDING_MODEL, EMBEDDING_DIMENSIONS } from '../src/lib/search/embeddings';
import { hybridSelect } from '../src/lib/search/hybrid';
import { personaPassages, type Passage } from '../src/lib/search/corpus';
import { mintSearchToken, readSearchToken, queryTokens, retrieveHybrid } from '../src/lib/search/retrieval';
import { runMentorRound } from '../src/lib/mentor-round';
import type { KnowledgeDocument } from '../src/lib/knowledge';
import { POST } from '../src/app/api/chat/route';
import { issueSearchAccess, browserCheck } from '../src/lib/search/access';

const now = Date.parse('2026-10-29T12:00:00Z');
const vector = Array.from({ length: EMBEDDING_DIMENSIONS }, (_, i) => i === 0 ? 1 : 0);
const initial = (reserved = 0): Ledger => ({ version: 1, month: budgetMonth(now), reserved, calls: 0, minute: Math.floor(now / 60000), minuteCalls: 0 });
function memoryStore(start: unknown = initial()) {
  let value = start, version = 1;
  const store: BudgetStore = {
    async read() { return value === null ? null : { value: structuredClone(value), etag: String(version) }; },
    async write(_path, next, etag) {
      if (etag !== (value === null ? undefined : String(version))) return false;
      value = structuredClone(next); version++; return true;
    },
  };
  return { store, value: () => value as Ledger };
}
test('concurrent reservations cannot spend the same last cents twice', async () => {
  const state = memoryStore(initial(MONTHLY_CAP - 100 * NANODOLLARS_PER_TOKEN));
  const reservations = await Promise.all(Array.from({ length: 12 }, () => reserveEmbeddingTokens(100, state.store, now)));
  assert.equal(reservations.filter(Boolean).length, 1);
  assert.equal(state.value().reserved, MONTHLY_CAP);
  assert.equal(state.value().calls, 1);
  assert.equal(await reserveEmbeddingTokens(1, state.store, now), false);
});
test('a new Dubai calendar month uses a new durable counter', async () => {
  const before = Date.parse('2026-10-31T19:59:59Z'), after = before + 1000;
  assert.equal(budgetMonth(before), '2026-10'); assert.equal(budgetMonth(after), '2026-11');
  assert.notEqual(ledgerPath(before), ledgerPath(after));
  const state = memoryStore(null);
  assert.equal(await reserveEmbeddingTokens(512, state.store, after), true);
  assert.equal(state.value().month, '2026-11');
  assert.equal(state.value().reserved, 512 * NANODOLLARS_PER_TOKEN);
});
test('missing storage, corrupt counters, uncertain writes, throttling and expired rates fail closed', async () => {
  for (const bad of [{}, { ...initial(), reserved: NaN }, { ...initial(), month: '2026-09' }, { ...initial(), minuteCalls: 120 }]) {
    assert.equal(await reserveEmbeddingTokens(10, memoryStore(bad).store, now), false);
  }
  const state = memoryStore(initial());
  assert.equal(await reserveEmbeddingTokens(100, state.store, PRICE_VALID_UNTIL), false);
  for (const tokens of [-1, 0, NaN, 1.2, 100001]) assert.equal(await reserveEmbeddingTokens(tokens, state.store, now), false);
  assert.equal(state.value().reserved, 0);
  let writes = 0;
  const unavailable: BudgetStore = { read: async () => { throw new Error('offline'); }, write: async () => { writes++; return true; } };
  assert.equal(await reserveEmbeddingTokens(10, unavailable, now), false); assert.equal(writes, 0);
  const uncertain: BudgetStore = { read: state.store.read, write: async () => { writes++; throw new Error('write timeout'); } };
  assert.equal(await reserveEmbeddingTokens(10, uncertain, now), false); assert.equal(writes, 1);
});
test('embedding reservation uses exact token IDs and happens before the sole provider call', async () => {
  const input = [embeddingTokens('A question about finding buyers.'), embeddingTokens('Another example <|endoftext|>')];
  const count = input.flat().length; let reserved = false, calls = 0;
  const result = await embed(input, { key: 'synthetic', reserve: async tokens => { assert.equal(tokens, count); reserved = true; return true; }, request: async (_url, init) => {
    assert.equal(reserved, true); calls++;
    const body = JSON.parse(String(init?.body)); assert.deepEqual(body.input, input); assert.equal(body.dimensions, 512);
    return Response.json({ model: EMBEDDING_MODEL, usage: { total_tokens: count }, data: [{ index: 1, embedding: vector }, { index: 0, embedding: vector }] });
  } });
  assert.deepEqual(result, [vector, vector]); assert.equal(calls, 1);
  await embed(input, { key: 'synthetic', reserve: async () => false, request: async () => { throw new Error('Must not call'); } });
  assert.equal(embedFailure(), 'budget-reservation-refused');
  const failed = await embed(input, { key: 'synthetic', reserve: async () => true, request: async () => { calls++; return Response.json({}, { status: 429 }); } });
  assert.equal(failed, null); assert.equal(calls, 2);
  assert.equal(embedFailure(), 'http-429');
  // The failure code is a short label: the provider's error code is kept, never message text or keys.
  await embed(input, { key: 'synthetic', reserve: async () => true, request: async () => Response.json({ error: { code: 'insufficient_quota', message: 'secret detail sk-xyz' } }, { status: 429 }) });
  assert.equal(embedFailure(), 'http-429-insufficient_quota');
});
test('provider failures retain reservations, and malformed vectors or unexpected usage are rejected', async () => {
  const state = memoryStore(initial());
  for (const data of [{ model: EMBEDDING_MODEL, usage: { total_tokens: 2 }, data: [{ index: 0, embedding: vector }] },
    { model: EMBEDDING_MODEL, usage: { total_tokens: 1 }, data: [{ index: 0, embedding: [1] }] }]) {
    assert.equal(await embed([[10]], { key: 'synthetic', reserve: n => reserveEmbeddingTokens(n, state.store, now), request: async () => Response.json(data) }), null);
  }
  assert.equal(state.value().calls, 2); assert.equal(state.value().reserved, 40);
});
const note = (id: string, summary: string): KnowledgeDocument => ({ id, title: id, url: `https://example.com/${id}`, type: 'article', evidence: 'verified', checkedAt: '2026-10-29', summary });
test('meaning can recover a paraphrase without mixing personas or inventing source details', () => {
  const document = note('social-proof', 'Customers need reassurance from other buyers before paying.');
  const corpus: Passage[] = [
    { id: 'a', slug: 'marc', kind: 'note', heading: document.title, text: document.summary, document },
    { id: 'b', slug: 'julia', kind: 'note', heading: 'Other mentor', text: 'Completely different claim.', document: note('different', 'Wrong mentor.') },
  ];
  const result = hybridSelect(corpus, 'marc', { focus: 'How can testimonials help sales?', previous: '', app: '' }, vector, { a: vector, b: vector });
  assert.deepEqual(result.notes, [document]);
  assert.equal(hybridSelect(corpus, 'unknown', { focus: 'buyers', previous: '', app: '' }, vector, { a: vector }).notes.length, 0);
});
test('growing corpus stays within whole-passage budgets and excludes unverified notes', () => {
  const docs = Array.from({ length: 100 }, (_, i) => note(String(i), `Pricing strategy ${i} ` + 'revenue '.repeat(150)));
  docs.push({ ...note('unverified', 'Pricing rumour'), evidence: 'secondary' });
  const raw = '## Identity\nFounder.\n\n' + Array.from({ length: 30 }, (_, i) => `## Pricing ${i}\n` + 'Trial conversion. '.repeat(120)).join('\n\n');
  const corpus = personaPassages('mentor', raw, docs);
  assert.ok(!corpus.some(p => p.document?.id === 'unverified'));
  const result = hybridSelect(corpus, 'mentor', { focus: 'pricing trial conversion', previous: '', app: '' }, vector, Object.fromEntries(corpus.map(p => [p.id, vector])));
  assert.ok(result.research.length <= 12000); assert.ok(result.research.length > 1000);
  assert.ok(result.notes.reduce((sum, n) => sum + JSON.stringify(n).length + 1, 0) <= 8000);
  assert.ok(result.notes.length <= 8); assert.ok(result.notes.length > 0);
  assert.equal(new Set(result.notes.map(n => n.url)).size, result.notes.length);
  assert.ok(!result.research.includes('Founder.'));
  const changed = personaPassages('mentor', raw + '\n\n## New data\nSomething new.', docs);
  assert.ok(changed.some(p => !corpus.some(old => p.id === old.id)));
});
test('short query payload excludes generated app and attachment annotations', () => {
  const result = queryTokens('Who should I hire?\n[App discussed in this turn: SECRET APP]\n[Earlier video is no longer attached: SECRET FILE. Its frames and transcript are unavailable.]', 'What will it cost?');
  assert.deepEqual(result, queryTokens('Who should I hire?', 'What will it cost?'));
  assert.ok(queryTokens('a long question '.repeat(2000), 'earlier '.repeat(2000)).length <= 512);
  assert.deepEqual(queryTokens('', ''), []);
});
test('shared embeddings are signed, expiring and tied to the exact question and user key hash', () => {
  const token = mintSearchToken(vector, 'question-and-key-hash', 'test-secret', now);
  assert.deepEqual(readSearchToken(token, 'question-and-key-hash', 'test-secret', now), vector);
  assert.equal(readSearchToken(token, 'another-question', 'test-secret', now), null);
  assert.equal(readSearchToken(token, 'question-and-key-hash', 'different-secret', now), null);
  assert.equal(readSearchToken(token, 'question-and-key-hash', 'test-secret', now + 600001), null);
  assert.equal(readSearchToken(token.slice(0, -1) + '!', 'question-and-key-hash', 'test-secret', now), null);
  assert.equal(readSearchToken('x'.repeat(24001), 'hash', 'test-secret', now), null);
});
test('disabled hybrid search does not need a provider or budget store', async () => {
  const old = process.env.SAUCE_HYBRID_SEARCH;
  delete process.env.SAUCE_HYBRID_SEARCH;
  try { assert.deepEqual(await retrieveHybrid('marc-louvion', [{ role: 'user', content: 'Find customers' }], ['marc-louvion'], 'synthetic', null), {}); }
  finally { if (old === undefined) delete process.env.SAUCE_HYBRID_SEARCH; else process.env.SAUCE_HYBRID_SEARCH = old; }
});
test('invited mentors reuse the transient retrieval token without saving it as history', async () => {
  const participants = ['marc-louvion', 'pieter-levels']; const bodies: Record<string, unknown>[] = [];
  const saved: unknown[] = [];
  await runMentorRound({ history: [{ role: 'user', content: 'How do we get first customers?' }], participants, hostSlug: participants[0],
    connection: { provider: 'deepseek', model: 'deepseek-flash', apiKey: 'synthetic', searchAccess: 'access-proof' }, mode: 'normal', hybridSearch: true, signal: new AbortController().signal,
    onReply: (_slug, message) => saved.push(message), request: async (_url, init) => {
      assert.equal(new Headers(init?.headers).get('x-sauce-search-access'), 'access-proof');
      bodies.push(JSON.parse(String(init?.body)));
      return new Response([{ type: 'retrieval-context', token: 'signed-transient-token' }, { type: 'delta', text: 'A useful reply.' }, { type: 'done' }].map(x => JSON.stringify(x)).join('\n'));
    } });
  assert.equal(bodies[0].retrievalToken, undefined); assert.equal(bodies[1].retrievalToken, 'signed-transient-token');
  assert.equal(bodies[1].hybridSearch, true);
  assert.ok(!JSON.stringify(saved).includes('signed-transient-token'));
});

test('chat route uses the owner key only for embeddings, reuses one vector, and survives opt-out or budget exhaustion', async t => {
  const names = ['SAUCE_HYBRID_SEARCH', 'SAUCE_RETRIEVAL_SECRET', 'SAUCE_EMBEDDING_API_KEY', 'VERCEL'] as const;
  const old = names.map(name => process.env[name]);
  Object.assign(process.env, { SAUCE_HYBRID_SEARCH: 'enabled', SAUCE_RETRIEVAL_SECRET: 'synthetic-secret', SAUCE_EMBEDDING_API_KEY: 'owner-embedding-only', VERCEL: '1' });
  t.mock.method(Date, 'now', () => now);
  t.mock.method(browserCheck, 'verify', async () => ({ isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false }));
  const state = memoryStore(initial());
  t.mock.method(blobBudgetStore, 'read', state.store.read); t.mock.method(blobBudgetStore, 'write', state.store.write);
  let embeddings = 0, answers = 0;
  t.mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    if (String(url).includes('/v1/embeddings')) {
      embeddings++;
      assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer owner-embedding-only');
      const data = JSON.parse(String(init?.body));
      return Response.json({ model: EMBEDDING_MODEL, usage: { total_tokens: data.input[0].length }, data: [{ index: 0, embedding: vector }] });
    }
    if (String(url).includes('api.deepseek.com')) {
      answers++;
      assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer user-answer-only');
      assert.ok(String(init?.body).includes('source_notes'));
      assert.ok(!String(init?.body).includes('owner-embedding-only'));
      return new Response('data: {"choices":[{"delta":{"content":"Test answer"}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
    }
    return new Response('', { status: 503 }); // Apple fallback, no real network.
  });
  const call = async (slug: string, extra: object = {}) => {
    const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer user-answer-only',
      'x-sauce-search-access': issueSearchAccess('deepseek', 'user-answer-only')!, 'x-vercel-forwarded-for': '203.0.113.1' },
      body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-v4-pro', slug, hostSlug: 'julia-pintar', participants: ['julia-pintar', 'marc-louvion'], mode: 'normal',
        messages: [{ role: 'user', content: 'How do I find customers with creator UGC?' }], ...extra }) }));
    assert.equal(response.status, 200);
    return (await response.text()).trim().split('\n').map(line => JSON.parse(line));
  };
  try {
    const first = await call('julia-pintar');
    const token = first.find(e => e.type === 'retrieval-context')?.token;
    assert.ok(token, 'The committed index must be available to the chat route');
    await call('marc-louvion', { retrievalToken: token });
    assert.equal(embeddings, 1); assert.equal(state.value().calls, 1);
    const optedOut = await call('julia-pintar', { hybridSearch: false });
    assert.ok(!optedOut.some(e => e.type === 'retrieval-context')); assert.equal(embeddings, 1);
    t.mock.method(blobBudgetStore, 'read', memoryStore(initial(MONTHLY_CAP)).store.read);
    const exhausted = await call('julia-pintar', { messages: [{ role: 'user', content: 'A new question about pricing and retention.' }] });
    assert.ok(!exhausted.some(e => e.type === 'retrieval-context')); assert.equal(embeddings, 1);
    // Simple questions show their clean draft after one call; the pricing question is complex, so it gets draft and review.
    assert.equal(answers, 5); // Embedding reuse remains one vector.
  } finally { names.forEach((name, i) => { if (old[i] === undefined) delete process.env[name]; else process.env[name] = old[i]; }); }
});
