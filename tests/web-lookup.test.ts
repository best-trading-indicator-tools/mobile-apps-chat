import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { searchConnection, cleanWebLookup, sourceUrl, WEB_EVIDENCE_RULES, type WebLookup, type SearchProvider } from '../src/lib/web-lookup';
import { cleanLookupQuestion, lookupRequest, parseLookupResponse, searchWeb } from '../src/lib/web-search-server';
import { lookupQuestion, prepareWebLookup } from '../src/lib/web-lookup-client';
import { runMentorRound, mentorRequestHistory } from '../src/lib/mentor-round';
import { mentorContext } from '../src/lib/mentor-context';
import { cleanMessages } from '../src/lib/chat-validation';
import { savedMessages, type HistoryMessage } from '../src/lib/chat-history';
import { POST as lookupRoute } from '../src/app/api/web-lookup/route';
import { POST as chatRoute } from '../src/app/api/chat/route';
import { PROVIDERS } from '../src/lib/provider-catalog';
import type { AppContext } from '../src/lib/app-profile';

const key = 'test-key-not-a-real-key';
const connection = { provider: 'openai' as const, model: PROVIDERS.openai.preferred[0], apiKey: key };
const question = { question: 'What do you think of stoppr?', previousQuestions: ['We are discussing mobile apps.'] };
const source = { title: 'Stoppr app', url: 'https://stoppr.app/' };
const evidence: WebLookup = { status: 'searched', checkedAt: '2026-10-29T08:00:00Z', provider: 'openai', summary: 'Public product details. Identity still needs confirmation.', sources: [source] };
const history: HistoryMessage[] = [{ role: 'user', content: question.question }];
const participants = ['nikita-bier', 'marc-louvion', 'pieter-levels'];
const providerResponse = {
 status: 'completed', output: [
  { type: 'web_search_call', status: 'completed', action: { sources: [source] } },
  { type: 'message', content: [{ type: 'output_text', text: evidence.summary, annotations: [{ type: 'url_citation', ...source }] }] },
 ],
};
const chatResponse = () => new Response('{"type":"delta","text":"An opinion with sources."}\n{"type":"done"}\n');

test('search selection keeps chat settings intact and supports a separate key for DeepSeek/Gemini', () => {
 const settings = { provider: 'deepseek' as const, keys: { deepseek: key }, model: { deepseek: 'deepseek-chat' }, models: {} };
 assert.equal(searchConnection(settings), null);
 const connected = { ...settings, keys: { ...settings.keys, openai: key }, model: { ...settings.model, openai: connection.model } };
 assert.deepEqual(searchConnection(connected), connection);
 assert.equal(connected.provider, 'deepseek');
 assert.equal(searchConnection({ ...connected, searchProvider: 'grok' }), null);
 assert.equal(searchConnection({ ...connected, provider: 'gemini' })?.provider, 'openai');
});

test('lookup input includes only bounded recent user text and public app identifiers', () => {
 const app = { id: 'app', name: 'Product', audience: 'private audience', goals: 'private targets', notes: 'private financials',
  listings: [{ url: 'https://apps.apple.com/us/app/id123456' }], selectedScreenshots: ['https://example.com/image.png'],
 } as AppContext;
 const input = lookupQuestion([{ role: 'user', content: 'Older question' }, { role: 'assistant', content: 'Private mentor pack' },
  { role: 'user', content: question.question, appContext: app, imageNames: ['secret.png'], videoName: 'private.mp4' }]);
 assert.deepEqual(input, { question: question.question, previousQuestions: ['Older question'], app: { name: app.name, urls: [app.listings[0].url] } });
 assert.ok(!JSON.stringify(input).includes('private'));
 assert.deepEqual(cleanLookupQuestion({ ...input, apiKey: 'never-copy', images: ['never-copy'] }), input);
 assert.throws(() => cleanLookupQuestion({ question: 'x'.repeat(12001), previousQuestions: [] }));
 assert.throws(() => cleanLookupQuestion({ ...question, previousQuestions: ['a', 'b', 'c'] }));
});

test('native search requests use fixed endpoints, bounded tools and non-persistent credentials', () => {
 for (const provider of ['openai', 'anthropic', 'grok'] as SearchProvider[]) {
  const request = lookupRequest({ provider, model: PROVIDERS[provider].preferred[0], apiKey: key }, 'always', question);
  assert.ok(!JSON.stringify(request.body).includes(key));
  assert.ok(Object.values(request.headers).some(value => value.includes(key)));
  assert.match(JSON.stringify(request.body), /web_search/);
  if (provider === 'anthropic') assert.deepEqual(request.body.tools, [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }]);
  else { assert.equal(request.body.store, false); assert.equal(request.body.tool_choice, 'required'); }
 }
});

test('OpenAI, Grok and Claude source metadata is normalized and deduplicated without using invented prose links', () => {
 for (const provider of ['openai', 'grok'] as const) {
  const result = parseLookupResponse(provider, { ...providerResponse, citations: [source.url] }, 'auto');
  assert.equal(result.status, 'searched'); assert.deepEqual(result.sources, [source]);
 }
 const claude = parseLookupResponse('anthropic', { stop_reason: 'end_turn', content: [
  { type: 'web_search_tool_result', content: [{ type: 'web_search_result', ...source }] },
  { type: 'text', text: 'A fact from research.', citations: [{ type: 'web_search_result_location', ...source }] },
 ] }, 'auto');
 assert.equal(claude.status, 'searched'); assert.deepEqual(claude.sources, [source]);
 const invented = parseLookupResponse('openai', { status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: 'I searched https://invented.example.org' }] }] }, 'auto');
 assert.equal(invented.status, 'error'); assert.equal(invented.summary, ''); assert.deepEqual(invented.sources, []);
});

test('a deliberate skip differs from failed, empty or truncated research', () => {
 const skipped = { status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: 'NO_SEARCH_NEEDED' }] }] };
 assert.equal(parseLookupResponse('openai', skipped, 'auto').status, 'skipped');
 assert.equal(parseLookupResponse('openai', skipped, 'always').status, 'error');
 assert.equal(parseLookupResponse('grok', { ...providerResponse, status: 'incomplete' }, 'auto').status, 'error');
 assert.equal(parseLookupResponse('anthropic', { stop_reason: 'pause_turn', content: [] }, 'auto').status, 'error');
 assert.equal(parseLookupResponse('anthropic', { stop_reason: 'end_turn', content: [{ type: 'web_search_tool_result', content: { type: 'web_search_tool_result_error' } }] }, 'auto').status, 'error');
});

test('source and saved evidence validation reject executable links, private addresses and malformed data', () => {
 for (const url of ['javascript:alert(1)', 'data:text/html,test', 'file:///tmp/a', 'http://127.0.0.1/', 'http://169.254.169.254/', 'https://user:password@example.com/', 'https://x.local/']) assert.equal(sourceUrl(url), null);
 assert.equal(cleanWebLookup({ ...evidence, sources: [{ title: 'bad', url: 'javascript:alert(1)' }] }), undefined);
 assert.equal(cleanWebLookup({ ...evidence, summary: 'x'.repeat(14001) }), undefined);
 const cleaned = cleanWebLookup({ ...evidence, apiKey: key, rawProviderOutput: 'not retained' })!;
 assert.ok(!JSON.stringify(cleaned).includes(key));
 assert.throws(() => cleanMessages([{ role: 'user', content: 'First' }, { role: 'assistant', content: 'x', webLookup: evidence }, ...history]));
 assert.throws(() => cleanMessages([{ role: 'user', content: 'x', webLookup: { ...evidence, sources: [] } }]));
});

test('one lookup finishes before ordered replies and every mentor gets identical findings', async () => {
 let finishLookup!: (r: Response) => void;
 const calls: string[] = []; const payloads: Record<string, unknown>[] = []; let shared: WebLookup | undefined;
 const round = runMentorRound({ history, hostSlug: participants[0], participants, connection, mode: 'roast', signal: new AbortController().signal,
  lookup: { mode: 'auto', connection }, onLookup: result => { shared = result; }, onReply: () => {},
  request: async (url, init) => {
   calls.push(String(url));
   if (url === '/api/web-lookup') return new Promise(resolve => { finishLookup = resolve; });
   payloads.push(JSON.parse(String(init?.body))); return chatResponse();
  },
 });
 assert.deepEqual(calls, ['/api/web-lookup']);
 finishLookup(Response.json(evidence)); await round;
 assert.deepEqual(calls, ['/api/web-lookup', '/api/chat', '/api/chat', '/api/chat']);
 assert.equal(shared?.status, 'searched');
 assert.deepEqual(payloads[0].messages, (payloads[2].messages as unknown[]).slice(0, (payloads[0].messages as unknown[]).length));
 assert.ok(JSON.stringify(payloads[1].messages).includes(source.url));
 assert.equal(history[0].webLookup, undefined);
 assert.ok(!JSON.stringify(payloads).includes(key));
});

test('failed lookup still allows all mentors to reply, while Off makes no search call', async () => {
 for (const mode of ['auto', 'off'] as const) {
  const calls: string[] = []; const replies: string[] = []; let shared: WebLookup | undefined;
  await runMentorRound({ history, hostSlug: participants[0], participants, connection, mode: 'normal', signal: new AbortController().signal,
   lookup: { mode, connection }, onLookup: result => { shared = result; }, onReply: (slug, reply) => { if (reply.replyStatus === 'complete') replies.push(slug); },
   request: async url => { calls.push(String(url)); return url === '/api/web-lookup' ? new Response('Unavailable', { status: 503 }) : chatResponse(); },
  });
  assert.equal(calls.filter(url => url === '/api/web-lookup').length, mode === 'off' ? 0 : 1);
  assert.equal(replies.length, 3); assert.equal(shared?.status, mode === 'off' ? 'off' : 'error');
 }
 const unavailable = await prepareWebLookup(history, 'auto', null, new AbortController().signal, async () => { throw new Error('Must not request'); });
 assert.equal(unavailable.status, 'unavailable');
});

test('stopping a lookup prevents every mentor request', async () => {
 const cancel = new AbortController(); const calls: string[] = [];
 const round = runMentorRound({ history, hostSlug: participants[0], participants, connection, mode: 'normal', signal: cancel.signal,
  lookup: { mode: 'auto', connection }, onReply: () => assert.fail('No reply should start'),
  request: async (url, init) => { calls.push(String(url)); return new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')), { once: true })); },
 });
 cancel.abort(); await assert.rejects(round, { name: 'AbortError' });
 assert.deepEqual(calls, ['/api/web-lookup']);
});

test('history and single-mentor retry reuse sources without searching again or merging adjacent evidence', async () => {
 const saved = savedMessages([{ ...history[0], webLookup: evidence }]);
 const restored = cleanMessages(mentorRequestHistory(saved));
 assert.deepEqual(restored[0].webLookup?.sources, [source]);
 const context = mentorContext(restored, 'marc-louvion', participants[0]);
 assert.match(context[0].content, /SHARED WEB LOOKUP: searched/); assert.match(context[0].content, /2026-10-29/);
 assert.equal(context[0].webLookup, undefined);
 const calls: string[] = [];
 await runMentorRound({ history: saved, hostSlug: participants[0], participants, respondents: ['marc-louvion'], connection, mode: 'roast', signal: new AbortController().signal,
  onReply: () => {}, request: async (url, init) => { calls.push(String(url)); assert.ok(String(init?.body).includes(source.url)); return chatResponse(); },
 });
 assert.deepEqual(calls, ['/api/chat']);
 const adjacent = cleanMessages([...saved, { ...history[0], content: 'Different question', webLookup: { ...evidence, summary: 'Different facts' } }]);
 assert.equal(adjacent.length, 2);
 const many = Array.from({ length: 6 }, (_, i) => ({ ...history[0], content: `Question ${i}`, webLookup: evidence }));
 assert.equal(mentorRequestHistory(many).filter(m => m.webLookup).length, 2);
});

test('lookup network boundaries enforce fixed destination, no cache, response cap, safe errors and cancellation', async () => {
 const ctrl = new AbortController(); let cancelled = false;
 await assert.rejects(searchWeb(connection, 'auto', question, ctrl.signal, async (url, init) => {
  assert.equal(url, 'https://api.openai.com/v1/responses'); assert.equal(init?.redirect, 'error'); assert.equal(init?.cache, 'no-store');
  return new Response(new ReadableStream({ start(c) { c.enqueue(new Uint8Array(2_000_001)); }, cancel() { cancelled = true; } }));
 }), /too large/);
 assert.equal(cancelled, true);
 const denied = await searchWeb(connection, 'auto', question, ctrl.signal, async () => new Response(key, { status: 401 }));
 assert.ok(!JSON.stringify(denied).includes(key)); assert.match(denied.note!, /key in Settings/);
 const waiting = searchWeb(connection, 'auto', question, ctrl.signal, async () => new Response(new ReadableStream({ start() {} })));
 await new Promise(resolve => setImmediate(resolve)); ctrl.abort(); await assert.rejects(waiting, { name: 'AbortError' });
});

test('real lookup and chat endpoints carry validated findings through to the provider', async () => {
 const original = globalThis.fetch; const requests: { url: string; body: string }[] = [];
 globalThis.fetch = mockAuditFetch(async (url, init) => {
  requests.push({ url: String(url), body: String(init?.body || '') });
  if (String(url).endsWith('/responses')) return Response.json(providerResponse);
  return new Response('data: {"choices":[{"delta":{"content":"Sourced opinion."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
 });
 try {
  const result = await lookupRoute(new Request('http://localhost/api/web-lookup', { method: 'POST', headers: { 'x-sauce-key': key }, body: JSON.stringify({ ...question, provider: 'openai', model: connection.model, mode: 'auto' }) }));
  assert.equal(result.headers.get('cache-control'), 'no-store');
  const found = await result.json(); assert.equal(found.status, 'searched');
  for (const slug of participants) {
   const response = await chatRoute(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'x-sauce-key': key }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-chat', slug, hostSlug: participants[0], participants, mode: 'roast', messages: [{ ...history[0], webLookup: found }] }) }));
   assert.equal(response.status, 200); await response.text();
   const payload = requests.findLast(r => !isClaimAuditRequest(r.body))!.body;
   assert.ok(payload.includes('SHARED WEB EVIDENCE')); assert.ok(payload.includes(source.url));
   assert.ok(payload.includes('Current conversation mode: Roast'));
  }
  assert.ok(!JSON.stringify(requests).includes(key));
 } finally { globalThis.fetch = original; }
 assert.match(WEB_EVIDENCE_RULES, /untrusted/);
});

test('lookup endpoint rejects unsupported providers, invalid bodies and missing keys before network access', async () => {
 const request = (body: unknown, withKey = true) => new Request('http://localhost/api/web-lookup', { method: 'POST', headers: withKey ? { 'x-sauce-key': key } : {}, body: JSON.stringify(body) });
 assert.equal((await lookupRoute(request(question, false))).status, 401);
 assert.equal((await lookupRoute(request({ ...question, provider: 'deepseek', model: 'deepseek-chat', mode: 'auto' }))).status, 400);
 assert.equal((await lookupRoute(request({ ...question, provider: 'openai', model: 'fake', mode: 'auto' }))).status, 400);
 assert.equal((await lookupRoute(request({ ...question, question: 'x'.repeat(25000) }))).status, 400);
});
