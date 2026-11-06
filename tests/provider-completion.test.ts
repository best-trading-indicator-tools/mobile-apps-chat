import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as chatRoute } from '../src/app/api/chat/route';
import { runMentorRound } from '../src/lib/mentor-round';
import type { HistoryMessage } from '../src/lib/chat-history';
import { VOICE_MAX_OUTPUT, type CallReplyCost } from '../src/lib/voice-cost';
import type { ProviderId } from '../src/lib/provider-catalog';

const models: Record<ProviderId, string> = {
  openai: 'gpt-6.1-sol', grok: 'grok-4.7', anthropic: 'claude-opus-5-5',
  gemini: 'gemini-4-argon', deepseek: 'deepseek-flash',
};
const partial = 'Success is mostly staying alive long enough for one app to break out. S';

function providerResponse(provider: ProviderId, text: string, limited: boolean) {
  const model = models[provider];
  const usage = { input_tokens: 1000, output_tokens: limited ? VOICE_MAX_OUTPUT : 400 };
  const events = provider === 'anthropic' ? [
    { type: 'message_start', message: { id: 'reply', type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 0 } } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: limited ? 'max_tokens' : 'end_turn', stop_sequence: null }, usage: { output_tokens: usage.output_tokens } },
    { type: 'message_stop' },
  ] : provider === 'openai' || provider === 'grok' ? [
    { type: 'response.output_text.delta', delta: text },
    { type: limited ? 'response.incomplete' : 'response.completed', response: { model, usage, status: limited ? 'incomplete' : 'completed', incomplete_details: limited ? { reason: 'max_output_tokens' } : null } },
  ] : [
    { model, choices: [{ delta: { content: text }, finish_reason: null }] },
    { model, choices: [{ delta: {}, finish_reason: limited ? 'length' : 'stop' }] },
    // Usage arrives after the finish reason on Chat Completions streams.
    { model, choices: [], usage: { prompt_tokens: usage.input_tokens, completion_tokens: usage.output_tokens } },
  ];
  return new Response(events.map(event => (provider === 'anthropic' && 'type' in event ? `event: ${event.type}\n` : '') + `data: ${JSON.stringify(event)}\n\n`).join('') + (provider === 'anthropic' ? '' : 'data: [DONE]\n\n'), { headers: { 'content-type': 'text/event-stream' } });
}

for (const provider of Object.keys(models) as ProviderId[]) {
  for (const limited of [true, false]) {
    test(`${provider}: voice ${limited ? 'cutoff keeps partial text, reports failure and actual usage' : 'has reasoning headroom and completes normally'}`, async () => {
      const original = globalThis.fetch;
      let sent: Record<string, unknown> = {}, requests = 0, wire = '';
      const text = limited ? partial : `${partial}tart with a small problem you understand. Who is it for?`;
      globalThis.fetch = mockAuditFetch(async (_url, init) => { requests++; sent = JSON.parse(String(init?.body)); return providerResponse(provider, text, limited); });
      let reply: HistoryMessage | undefined;
      const costs: CallReplyCost[] = [];
      try {
        await runMentorRound({ history: [{ role: 'user', content: 'How do I make an app successful?' }], hostSlug: 'adam-lyttle', participants: ['adam-lyttle'],
          connection: { provider, model: models[provider], apiKey: 'synthetic-test-key' }, mode: 'normal', hybridSearch: false, delivery: 'voice',
          signal: new AbortController().signal, onReply: (_slug, next) => { reply = next; }, onCost: cost => costs.push(cost),
          request: async (_url, init) => {
            const response = await chatRoute(new Request('https://gimmethesauce.com/api/chat', init));
            wire = await response.text();
            return new Response(wire, { status: response.status, headers: response.headers });
          },
        });
        assert.equal(requests, 1, 'A cutoff must not silently trigger another billable request');
        assert.equal(reply?.content, text);
        assert.equal(reply?.replyStatus, limited ? 'error' : 'complete');
        if (limited) {
          assert.match(reply?.replyError || '', /limit.*before finishing.*continue/i);
          assert.ok(!wire.includes('"type":"done"'), 'Truncation must not be sent as successful completion');
        }
        assert.equal(costs.at(-1)?.basis, 'usage');
        const allowance = Number(sent.max_output_tokens ?? sent.max_tokens);
        assert.ok(allowance >= 2048, 'A short spoken answer still needs room for reasoning tokens');
        assert.equal(allowance, VOICE_MAX_OUTPUT, 'The estimate and actual provider limit must agree');
        assert.ok(JSON.stringify(sent).includes('at most 60 words'), 'More reasoning room must not request a longer speech');
      } finally { globalThis.fetch = original; }
    });
  }
}

for (const provider of Object.keys(models) as ProviderId[]) {
  for (const failedCall of [1, 2]) {
    test(`${provider}: written ${failedCall === 1 ? 'draft' : 'review'} cutoff recovers once without exposing partial text`, async () => {
      const original = globalThis.fetch;
      let requests = 0, wire = '';
      globalThis.fetch = mockAuditFetch(async () => { requests++; return providerResponse(provider, requests === failedCall ? partial : 'A complete answer.', requests === failedCall); });
      try {
        const response = await chatRoute(new Request('https://gimmethesauce.com/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'synthetic' }, body: JSON.stringify({ provider, model: models[provider], slug: 'adam-lyttle', mode: 'normal', hybridSearch: false, messages: [{ role: 'user', content: 'What should I do next?' }] }) }));
        wire = await response.text();
        assert.equal(requests, 3);
        assert.match(wire, /A complete answer/); assert.match(wire, /"type":"done"/);
        assert.ok(!wire.includes(partial)); assert.ok(!wire.includes('"type":"error"'));
      } finally { globalThis.fetch = original; }
    });
  }
}

test('anthropic: missing stop reason cannot expose a partial written answer', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = mockAuditFetch(async () => {
    calls++;
    const response = providerResponse('anthropic', partial, false);
    return new Response((await response.text()).replace('"stop_reason":"end_turn"', '"stop_reason":null'), { headers: response.headers });
  });
  try {
    const response = await chatRoute(new Request('https://gimmethesauce.com/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'synthetic' }, body: JSON.stringify({ provider: 'anthropic', model: models.anthropic, slug: 'adam-lyttle', hybridSearch: false, messages: [{ role: 'user', content: 'What should I do next?' }] }) }));
    const body = await response.text();
    assert.equal(calls, 2); assert.match(body, /stopped before completing/);
    assert.ok(!body.includes(partial)); assert.ok(!body.includes('"type":"done"'));
  } finally { globalThis.fetch = original; }
});
