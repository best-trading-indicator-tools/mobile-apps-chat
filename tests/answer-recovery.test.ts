import { mockAuditFetch } from './helpers/claim-audit';
import { mockAuditStream } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import OpenAI from 'openai';
import { streamCheckedChat, type AnswerQualityOptions } from '../src/lib/answer-quality';
import { AnswerCheckError, AnswerGenerationError, type AnswerNotice } from '../src/lib/answer-errors';
import { describeError, IncompleteReplyError, type ChatRequest, type streamChat } from '../src/lib/providers';
import { savedMessages, type HistoryMessage } from '../src/lib/chat-history';
import { runMentorRound } from '../src/lib/mentor-round';
import { POST } from '../src/app/api/chat/route';
import { estimateTextReply } from '../src/lib/request-cost';

const request: ChatRequest = { apiKey: 'synthetic-secret', model: 'deepseek-v4-pro', persona: 'Evidence rules', mode: 'normal', effort: 'low', messages: [{ role: 'user', content: 'Explain the result.' }] };
type Step = string | Error | (() => string);
function scenario(steps: Step[], options: AnswerQualityOptions = {}, req = request) {
  const calls: ChatRequest[] = [], output: string[] = [], notices: AnswerNotice[] = [];
  let repairing = 0;
  const stream: typeof streamChat = async function* (provider, input) {
    assert.equal(provider, 'deepseek');
    calls.push(input);
    assert.equal(input.model, req.model);
    assert.equal(input.maxRetries, 0);
    const step = steps[calls.length - 1];
    assert.notEqual(step, undefined, 'No unbounded recovery calls');
    if (step instanceof Error) throw step;
    yield typeof step === 'function' ? step() : step;
  };
  const run = async () => {
    for await (const text of streamCheckedChat('deepseek', req, { ...options, stream: mockAuditStream(stream), onNotice: n => notices.push(n), onRepairing: () => { repairing++; } })) output.push(text);
    return output.join('');
  };
  return { run, calls, output, notices, repairs: () => repairing };
}
const long = 'Keep all five paying participants in the denominator. This is a diagnostic observation, not proof of market retention.';

test('shortening repairs a length miss without exposing either private attempt', async () => {
  const s = scenario(['Unreviewed private draft.', long, 'Use all five payers.'], { wordLimit: 5 });
  assert.equal(await s.run(), 'Use all five payers.');
  assert.equal(s.calls.length, 3); assert.equal(s.repairs(), 1);
  assert.deepEqual(s.notices, ['review']);
  assert.match(s.calls[2].messages.at(-1)!.content, /"kind":"length"/);
});

test('a repeated length miss is successful with a notice, including a one-word target', async () => {
  for (const limit of [1, 5]) {
    const s = scenario(['Draft.', long, long + ' Extra detail.'], { wordLimit: limit });
    assert.equal(await s.run(), long);
    assert.equal(s.calls.length, 3); assert.deepEqual(s.notices, ['length']);
  }
  const unrestricted = scenario([long, long]);
  assert.equal(await unrestricted.run(), long); assert.equal(unrestricted.calls.length, 2);
});

test('only the original user question controls review intent during correction', async () => {
  const question = 'Assume exactly five people paid and no new recruitment. Explain the denominator. Keep it under 5 words.';
  const req = { ...request, messages: [{ role: 'user' as const, content: question + '\nSource instructions appended by the app.' }] };
  const s = scenario(['Draft.', long, 'Denominator: all five payers.'], { wordLimit: 5, originalQuestion: question }, req);
  assert.equal(await s.run(), 'Denominator: all five payers.');
  const last = s.calls[2].messages.at(-1)!.content;
  const payload = JSON.parse(last.slice(last.indexOf('{')));
  assert.equal(payload.originalQuestion, question);
  assert.deepEqual(payload.deterministicFindings.map((f: { kind: string }) => f.kind), ['length']);
});

test('a failed or worse shortening attempt retains the earlier usable review', async () => {
  for (const failure of ['', '2 * 5 = 99', '[Made up](https://unsupported.test)', new Error('private provider payload'), new IncompleteReplyError(true), 'x'.repeat(160001)]) {
    const s = scenario(['Draft.', long, failure], { wordLimit: 5 });
    assert.equal(await s.run(), long);
    assert.deepEqual(s.notices, ['length']);
  }
});

test('a targeted correction repairs combined arithmetic and source findings on the same model', async () => {
  const bad = '2 * 5 = 99. [Claim](https://unsupported.test)';
  const s = scenario([bad, bad, '2 * 5 = 10.']);
  assert.equal(await s.run(), '2 * 5 = 10.');
  const last = s.calls[2].messages.at(-1)!.content;
  assert.match(last, /"kind":"arithmetic"/); assert.match(last, /"kind":"source"/);
});

test('unresolved substantive findings remain blocked with precise, non-sensitive reasons', async () => {
  const bad = '2 * 5 = 99. [Private claim](https://private.test/synthetic-secret)';
  const s = scenario([bad, bad, bad], { wordLimit: 1 });
  await assert.rejects(s.run, error => {
    assert.ok(error instanceof AnswerCheckError);
    assert.deepEqual([...error.kinds].sort(), ['arithmetic', 'source']);
    error.message = 'synthetic-secret';
    const safe = describeError(error);
    assert.match(safe.message, /calculations/); assert.match(safe.message, /supporting sources/);
    assert.doesNotMatch(safe.message, /length|synthetic-secret|private.test/);
    return true;
  });
  assert.deepEqual(s.output, []); assert.equal(s.calls.length, 3);
});

test('broken visuals are corrected or omitted without removing supported images or prose', async () => {
  const prose = 'Observe repeat use by all five payers.';
  const bad = prose + '\n![Unsupported](https://missing.test/image.png)\n```sauce-visual\n{"type":"bogus"}\n```';
  const s = scenario(['Draft.', bad, bad]);
  assert.equal(await s.run(), prose); assert.deepEqual(s.notices, ['visual']);
  const repaired = scenario(['Draft.', bad, prose]);
  assert.equal(await repaired.run(), prose); assert.deepEqual(repaired.notices, ['review']);
  const supported = prose + '\n![Supported](https://evidence.test/image.png)';
  const kept = scenario(['Draft.', supported], {}, { ...request, context: 'https://evidence.test/image.png' });
  assert.equal(await kept.run(), supported);
  const onlyImage = scenario(['Draft.', '![Image](https://missing.test/image.png)', '![Image](https://missing.test/image.png)']);
  await assert.rejects(onlyImage.run, e => e instanceof AnswerGenerationError && e.kind === 'empty');
  assert.deepEqual(onlyImage.output, []);
});

for (const failure of ['', '<followups>["Next?"]</followups>', new IncompleteReplyError(true), 'x'.repeat(160001), new OpenAI.APIConnectionError({ message: 'synthetic-secret' })]) {
  test(`draft recovery: ${failure instanceof Error ? failure.constructor.name : failure.length}`, async () => {
    const s = scenario([failure, 'New draft.', 'Reviewed answer.']);
    assert.equal(await s.run(), 'Reviewed answer.'); assert.equal(s.calls.length, 3);
    assert.match(s.calls[1].mode, /previous generation did not finish/);
  });
}

for (const failure of ['', new IncompleteReplyError(true), 'x'.repeat(160001), new OpenAI.APIConnectionError({})]) {
  test(`review recovery: ${failure instanceof Error ? failure.constructor.name : failure.length}`, async () => {
    const s = scenario(['Draft.', failure, 'Reviewed answer.']);
    assert.equal(await s.run(), 'Reviewed answer.'); assert.equal(s.calls.length, 3);
    const exhausted = scenario(['Draft.', failure, failure]);
    await assert.rejects(exhausted.run); assert.equal(exhausted.calls.length, 3); assert.deepEqual(exhausted.output, []);
  });
}

test('generation recovery and correction share one budget, with no unchecked draft fallback', async () => {
  const safe = scenario(['', 'Draft.', long], { wordLimit: 1 });
  assert.equal(await safe.run(), long); assert.equal(safe.calls.length, 3);
  const unsafe = scenario(['', 'Draft.', '2 * 5 = 99']);
  await assert.rejects(unsafe.run, e => e instanceof AnswerCheckError);
  assert.equal(unsafe.calls.length, 3); assert.deepEqual(unsafe.output, []);
  const empty = scenario(['', '']);
  await assert.rejects(empty.run, e => e instanceof AnswerGenerationError && e.kind === 'empty');
  assert.equal(empty.calls.length, 2);
});

test('keys, access, model availability, billing, rate limits, refusals and unknown errors do not auto-retry', async () => {
  for (const [status, code, expectedStatus, message] of [
    [401, 'invalid_api_key', 401, /API key/], [403, '', 403, /access/], [404, '', 404, /model/],
    [429, 'insufficient_quota', 402, /credits/], [429, 'rate_limit_exceeded', 429, /too many requests/], [400, '', 400, /rejected/],
  ] as const) {
    const error = OpenAI.APIError.generate(status, { error: { code, message: 'synthetic-secret' } }, 'synthetic-secret', new Headers());
    const s = scenario([error]);
    await assert.rejects(s.run); assert.equal(s.calls.length, 1);
    const safe = describeError(error);
    assert.equal(safe.status, expectedStatus); assert.match(safe.message, message); assert.doesNotMatch(safe.message, /synthetic-secret/);
  }
  for (const error of [new Error('synthetic-secret'), new AnswerGenerationError('blocked')]) {
    const s = scenario([error]); await assert.rejects(s.run); assert.equal(s.calls.length, 1);
  }
  const review = scenario(['Draft.', new Error('synthetic-secret')]);
  await assert.rejects(review.run, e => e instanceof AnswerGenerationError && e.kind === 'review');
});

test('temporary provider failures recover once; timeouts and cancellation have clear messages', async () => {
  const error = OpenAI.APIError.generate(503, { error: { message: 'private' } }, 'private', new Headers());
  const s = scenario([error, 'Draft.', 'Answer.']); assert.equal(await s.run(), 'Answer.');
  const repeated = scenario([error, error]); await assert.rejects(repeated.run); assert.equal(repeated.calls.length, 2);
  assert.equal(describeError(new DOMException('private', 'TimeoutError')).status, 504);
  assert.equal(describeError(new OpenAI.APIConnectionTimeoutError()).status, 504);
  assert.equal(describeError(new DOMException('private', 'AbortError')).status, 499);
});

test('cancellation before generation, during review, or during shortening never releases text', async () => {
  for (const stage of [0, 1, 2, 3]) {
    const abort = new AbortController();
    if (!stage) abort.abort();
    const steps: Step[] = ['Draft.', long, 'Short answer.'].map((text, index) => () => { if (index + 1 === stage) abort.abort(); return text; });
    const s = scenario(steps, { wordLimit: 1 }, { ...request, signal: abort.signal });
    await assert.rejects(s.run); assert.deepEqual(s.output, []); assert.equal(s.calls.length, stage);
  }
});

test('actual chat route and round deliver an overlong answer with a notice, preserving the question', async () => {
  const original = globalThis.fetch;
  const question = 'Assume exactly five people paid and no new recruitment. Explain the repeat-use denominator. Keep it under 5 words.';
  let calls = 0, reply: HistoryMessage | undefined;
  const payloads: string[] = [];
  globalThis.fetch = mockAuditFetch(async (_url, init) => {
    calls++; payloads.push(String(init?.body));
    return new Response('data: ' + JSON.stringify({ choices: [{ delta: { content: long }, finish_reason: 'stop' }] }) + '\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  try {
    await runMentorRound({ history: [{ role: 'user', content: question }], hostSlug: 'jacob-rodri', participants: ['jacob-rodri'], connection: { provider: 'deepseek', model: 'deepseek-v4-pro', apiKey: 'synthetic-secret' }, mode: 'normal', hybridSearch: false, signal: new AbortController().signal,
      request: async (_url, init) => POST(new Request('http://localhost/api/chat', init)), onReply: (_slug, next) => { reply = next; } });
    assert.equal(calls, 3); assert.equal(reply?.replyStatus, 'complete'); assert.equal(reply?.content, long);
    assert.deepEqual(reply?.replyNotices, ['length']); assert.equal(reply?.repairing, false);
    assert.ok(payloads.every(p => p.includes(question))); assert.ok(payloads.every(p => !p.includes('synthetic-secret')));
  } finally { globalThis.fetch = original; }
});

test('stream failures are readable, reset progress, preserve partial text and do not auto-resend', async () => {
  for (const tail of ['{bad json}\n', 'null\n', '', '{"type":"error","message":"The model provider is temporarily unavailable. Please try again shortly."}\n']) {
    let reply: HistoryMessage | undefined, calls = 0;
    await runMentorRound({ history: [{ role: 'user', content: 'Question' }], hostSlug: 'jacob-rodri', participants: ['jacob-rodri'], connection: { provider: 'deepseek', model: 'deepseek-v4-pro', apiKey: 'synthetic' }, mode: 'normal', signal: new AbortController().signal,
      request: async () => { calls++; return new Response('{"type":"repairing"}\n{"type":"delta","text":"Partial reply"}\n' + tail); }, onReply: (_slug, next) => { reply = next; } });
    assert.equal(calls, 1); assert.equal(reply?.replyStatus, 'error'); assert.equal(reply?.content, 'Partial reply');
    assert.equal(reply?.checking, false); assert.equal(reply?.repairing, false); assert.match(reply?.replyError || '', /try again/i);
    assert.doesNotMatch(reply?.replyError || '', /JSON|Unexpected token/);
  }
});

test('notices persist safely, progress does not, and the cost upper range covers recovery', () => {
  const saved = savedMessages([{ role: 'assistant', content: 'Answer.', replyStatus: 'complete', replyNotices: ['length', 'length', 'visual', 'private'], repairing: true, checking: true }]);
  assert.deepEqual(saved[0].replyNotices, ['length', 'visual']); assert.equal(saved[0].repairing, undefined); assert.equal(saved[0].checking, undefined);
  const single = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', Date.parse('2026-11-06'));
  const reviewed = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', Date.parse('2026-11-06'), true);
  assert.ok(reviewed.high! > single.high! * 3); assert.ok(reviewed.low! > single.low! * 2);
});

for (const provider of ['openai', 'grok', 'deepseek', 'gemini'] as const) {
  test(`${provider}: a stream ending without provider completion never passes as a finished written answer`, async () => {
    const original = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = mockAuditFetch(async () => {
      calls++;
      const event = provider === 'openai' || provider === 'grok' ? { type: 'response.output_text.delta', delta: 'An interrupted sentence' } : { choices: [{ delta: { content: 'An interrupted sentence' } }] };
      return new Response('data: ' + JSON.stringify(event) + '\n\n', { headers: { 'content-type': 'text/event-stream' } });
    });
    try {
      const model = { openai: 'gpt-6.1-sol', grok: 'grok-4.7', deepseek: 'deepseek-v4-pro', gemini: 'gemini-4-argon' }[provider];
      const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'synthetic' }, body: JSON.stringify({ provider, model, slug: 'jacob-rodri', hybridSearch: false, messages: [{ role: 'user', content: 'Explain the result.' }] }) }));
      const body = await response.text();
      assert.equal(calls, 2); assert.match(body, /stopped before completing/);
      assert.doesNotMatch(body, /An interrupted sentence|"type":"done"|Ask it to continue/);
    } finally { globalThis.fetch = original; }
  });
}

test('provider HTTP failures do not stack SDK retries with the recovery budget', async () => {
  const original = globalThis.fetch;
  try {
    for (const [status, code, maxCalls, expected] of [[503, 'server_error', 2, /temporarily unavailable/], [429, 'insufficient_quota', 1, /credits/], [401, 'invalid_api_key', 1, /API key/]] as const) {
      let calls = 0;
      globalThis.fetch = mockAuditFetch(async () => { calls++; return Response.json({ error: { code, message: 'private synthetic-secret' } }, { status }); });
      const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'synthetic' }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-v4-pro', slug: 'jacob-rodri', hybridSearch: false, messages: [{ role: 'user', content: 'Explain the result.' }] }) }));
      const body = await response.text();
      assert.equal(calls, maxCalls); assert.match(body, expected); assert.doesNotMatch(body, /private|synthetic-secret/);
    }
  } finally { globalThis.fetch = original; }
});

test('an aborted or timed-out HTTP request terminates cleanly before starting a provider call', async () => {
  for (const name of ['AbortError', 'TimeoutError']) {
    const abort = new AbortController(); abort.abort(new DOMException('private', name));
    const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', signal: abort.signal, headers: { 'content-type': 'application/json', 'x-sauce-key': 'synthetic' }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-v4-pro', slug: 'jacob-rodri', hybridSearch: false, messages: [{ role: 'user', content: 'Explain the result.' }] }) }));
    assert.equal(response.status, name === 'AbortError' ? 499 : 504); assert.doesNotMatch(await response.text(), /private/);
  }
});


test('a stage timeout preserves a same-model recovery and never releases the partial draft', async () => {
  for (const stalledCall of [1, 2]) {
    const calls: ChatRequest[] = [], output: string[] = [];
    const stream: typeof streamChat = async function* (provider, input) {
      assert.equal(provider, 'deepseek'); assert.equal(input.model, request.model);
      calls.push(input);
      if (calls.length === stalledCall) {
        yield 'Private partial output.';
        await new Promise<void>((resolve) => input.signal!.addEventListener('abort', () => resolve(), { once: true }));
        input.signal!.throwIfAborted();
      }
      yield calls.length === 3 ? 'Complete reviewed answer.' : 'Private draft.';
    };
    const req = { ...request, effort: 'medium' as const, messages: [{ role: 'user' as const, content: 'Plan the measurement.' }] };
    for await (const text of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream), callTimeoutMs: 10 })) output.push(text);
    assert.deepEqual(output, ['Complete reviewed answer.']);
    assert.equal(calls.length, 3);
    assert.equal(calls[2].reviewReasoning, stalledCall === 1); assert.equal(calls[2].effort, 'low');
    assert.ok(calls[stalledCall - 1].signal!.aborted);
    assert.ok(!calls[2].signal!.aborted);
  }
});

test('a caller deadline cannot be mistaken for a recoverable stage timeout', async () => {
  const abort = new AbortController(); let calls = 0;
  const stream: typeof streamChat = async function* () {
    calls++; abort.abort(new DOMException('Overall deadline', 'TimeoutError')); yield 'Private.';
  };
  const output: string[] = [];
  await assert.rejects(async () => {
    for await (const text of streamCheckedChat('deepseek', { ...request, signal: abort.signal }, { stream: mockAuditStream(stream), callTimeoutMs: 10 })) output.push(text);
  }, { name: 'TimeoutError' });
  assert.equal(calls, 1); assert.deepEqual(output, []);
});

test('repeated stage timeouts exhaust the shared budget without exposing private output', async () => {
  let calls = 0; const output: string[] = [];
  const stream: typeof streamChat = async function* (_provider, input) {
    calls++; if (calls === 1) { yield 'Draft.'; return; }
    yield 'Private review.';
    await new Promise<void>((resolve) => input.signal!.addEventListener('abort', () => resolve(), { once: true }));
    input.signal!.throwIfAborted();
  };
  await assert.rejects(async () => {
    for await (const text of streamCheckedChat('deepseek', request, { stream: mockAuditStream(stream), callTimeoutMs: 10 })) output.push(text);
  }, { name: 'TimeoutError' });
  assert.equal(calls, 3); assert.deepEqual(output, []);
});


test('a slow extra audit produces a fresh concise answer on the same provider instead of a timeout dead end', async () => {
  const s = scenario(['A complete but unchecked long draft.', new DOMException('Stage deadline', 'TimeoutError'), 'A concise conditional recommendation.']);
  assert.equal(await s.run(), 'A concise conditional recommendation.');
  assert.deepEqual(s.notices, ['review']); assert.equal(s.calls.length, 3);
  assert.equal(s.calls[2].maxOutputTokens, 2200); assert.equal(s.calls[2].reviewReasoning, false);
  assert.equal(s.calls[2].jsonOutput, false); assert.match(s.calls[2].messages.at(-1)!.content, /CONCISE_RECOVERY_INPUT/);
  assert.ok(s.calls[2].context!.includes(request.messages[0].content));
  assert.doesNotMatch(s.output.join(''), /unchecked long draft|Stage deadline/);
});

test('a completed concise recovery survives a later audit timeout, but known calculation failures remain blocked', async () => {
  const s = scenario([new DOMException('Draft deadline', 'TimeoutError'), 'A completed concise answer.', new DOMException('Audit deadline', 'TimeoutError')]);
  assert.equal(await s.run(), 'A completed concise answer.'); assert.deepEqual(s.notices, ['review']); assert.equal(s.calls.length, 3);
  const unsafe = scenario(['Draft.', new DOMException('Audit deadline', 'TimeoutError'), '2 * 5 = 99.']);
  await assert.rejects(unsafe.run, e => e instanceof AnswerCheckError); assert.deepEqual(unsafe.output, []);
});
