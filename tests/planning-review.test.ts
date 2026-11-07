import { mockAuditStream } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANSWER_REVIEW } from '../src/lib/answer-review-policy';
import { conversationEvidence, UNCERTAINTY_GUIDANCE } from '../src/lib/conversation-evidence';
import { PLANNING_GUIDANCE } from '../src/lib/planning-guidance';
import { streamCheckedChat, REVIEW_TASK } from '../src/lib/answer-quality';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { estimateTextReply } from '../src/lib/request-cost';
import { streamChat as providerStream, type ChatRequest, type streamChat } from '../src/lib/providers';

const question = 'Assume exactly five people paid and no new recruitment. Plan the repeat-use check.';
const turns = [{ role: 'user' as const, content: 'We offered the pilot to 12 qualified prospects.' }, { role: 'assistant' as const, content: 'A proposed target is 3 payments.' }, { role: 'user' as const, content: question }];

test('review evidence preserves provenance and replaces appended lookup instructions with the original question', () => {
  const evidence = conversationEvidence([...turns.slice(0, 2), { role: 'user', content: question + '\nAppended web instructions.' }], question);
  assert.deepEqual(evidence.turns.map(({ id, role, text }) => ({ id, role, text })), turns.map((m, i) => ({ id: `turn-${i}`, role: m.role, text: m.content })));
  assert.equal(evidence.turns[1].provenance, 'assistant-generated');
  const long = conversationEvidence(Array.from({ length: 20 }, (_, i) => ({ role: 'user', content: `${i}: ` + 'x'.repeat(9000) })), question);
  assert.ok(long.turns.length <= 10 && long.turns.reduce((sum, m) => sum + m.text.length, 0) <= 18000);
  assert.equal(long.turns.at(-1)?.text, question);
  assert.ok(long.omittedTurns > 0);
});

test('planning returns a reviewed ordinary answer on the selected model without a separate ledger or extra calls', async () => {
  const req: ChatRequest = { apiKey: 'synthetic-key', model: 'deepseek-v4-pro', persona: 'Mentor', mode: 'normal', effort: 'low', messages: turns };
  const calls: ChatRequest[] = [];
  const answer = 'Five payments meet the proposed target of three. Payment conversion is 5/12; repeat use is measured among the five payers. No new recruitment. These small counts do not establish durable retention.';
  const stream: typeof streamChat = async function* (provider, input) {
    assert.equal(provider, 'deepseek'); assert.equal(input.model, req.model); calls.push(input);
    yield calls.length === 1 ? 'A draft to check.' : answer;
  };
  const output: string[] = [];
  for await (const text of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream), originalConversation: turns })) output.push(text);
  assert.deepEqual(output, [answer]); assert.equal(calls.length, 2); assert.equal(calls[1].jsonOutput, true); assert.equal(calls[1].fastJson, false); assert.equal(calls[1].boundedReasoning, true);
  const content = calls[1].messages.at(-1)!.content;
  const review = JSON.parse(content.slice(content.indexOf('{')));
  assert.equal(review.originalQuestion, question);
  assert.deepEqual(JSON.parse(calls[1].context!.match(/<conversation_evidence>\n([\s\S]*?)\n<\/conversation_evidence>/)![1]), conversationEvidence(turns, question));
  assert.ok(content.startsWith(REVIEW_TASK));
  assert.equal(calls[1].mode, ANSWER_REVIEW);
  assert.ok(!content.includes(req.apiKey));
});

test('an infeasible request can be explained while direct arithmetic is still corrected', async () => {
  const q = 'Plan work with 12 hours per week, 8 hours of weekly support and two weeks to finish a 6-hour task followed by 3 hours of rollout. No overtime.';
  const req: ChatRequest = { apiKey: 'synthetic-key', model: 'deepseek-v4-pro', persona: 'Mentor', mode: 'normal', effort: 'low', messages: [{ role: 'user', content: q }] };
  const calls: ChatRequest[] = [];
  const answer = '12 - 8 = 4 project hours per week. 4 × 2 = 8 available hours; 6 + 3 = 9 required hours. Both tasks cannot fit: there is a one-hour shortfall. Commit to migration and two hours of rollout, or explicitly change scope or deadline. No overtime is assumed.';
  const stream: typeof streamChat = async function* (_provider, input) { calls.push(input); yield calls.length === 1 ? '12 - 8 = 5 available hours per week.' : answer; };
  let output = '';
  for await (const text of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream) })) output += text;
  assert.equal(output, answer); assert.equal(calls.length, 2);
  assert.match(calls[1].messages.at(-1)!.content, /arithmetic result is 4/);
});

test('planning guidance reaches website, voice and host context without claiming deterministic validation', async () => {
  for (const delivery of [undefined, 'voice'] as const) assert.ok(buildChatPrompt(getFounder('marc-louvion')!, turns, 'normal', ['marc-louvion'], null, false, undefined, delivery).mode.includes(PLANNING_GUIDANCE));
  const host = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question }) as { decisionGuidance: string };
  assert.ok(host.decisionGuidance.includes(PLANNING_GUIDANCE));
  const caps = await executeIntegrationTool('get_capabilities', {}) as { answerQuality: { website: string } };
  assert.match(caps.answerQuality.website, /not a deterministic planning validator/);
});

test('cost preview includes added review context and leaves unavailable DeepSeek pricing unknown', () => {
  const now = Date.parse('2026-11-06');
  const ordinary = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', now, true);
  const planning = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', now, true, 18000);
  assert.ok(planning.inputTokens > ordinary.inputTokens && planning.high! > ordinary.high!);
  assert.equal(estimateTextReply('deepseek', 'deepseek-v4-pro', 'persona', 'context', now, true, 18000).low, null);
});


test('DeepSeek adapter supports bounded thinking and fast JSON while reasoning stays private', async () => {
  const original = globalThis.fetch;
  const bodies: Record<string, unknown>[] = [];
  globalThis.fetch = async (url, init) => {
    assert.equal(String(url), 'https://api.deepseek.com/chat/completions');
    bodies.push(JSON.parse(String(init?.body)));
    const events = [{ choices: [{ delta: { reasoning_content: 'private reasoning' } }] }, { choices: [{ delta: { content: 'Finished answer.' }, finish_reason: 'stop' }] }];
    return new Response(events.map(e => 'data: ' + JSON.stringify(e) + '\n\n').join('') + 'data: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  try {
    for (const fastJson of [false, true]) {
      let answer = '';
      for await (const text of providerStream('deepseek', { apiKey: 'synthetic-key', model: 'deepseek-v4-pro', persona: 'Mentor', mode: 'Normal', effort: 'low', backgroundTask: true, boundedReasoning: true, fastJson, jsonOutput: true, messages: [{ role: 'user', content: 'Plan this.' }] })) answer += text;
      assert.equal(answer, 'Finished answer.');
    }
    assert.deepEqual(bodies[0].thinking, { type: 'enabled' });
    assert.deepEqual(bodies[0].response_format, { type: 'json_object' });
    assert.equal(bodies[0].reasoning_effort, 'low');
    assert.equal(bodies[0].max_tokens, 16000);
    assert.deepEqual(bodies[1].thinking, { type: 'disabled' });
    assert.equal(bodies[1].reasoning_effort, undefined);
  } finally { globalThis.fetch = original; }
});

test('normal written DeepSeek drafts and concise recovery send low thinking while utility calls stay fast', async () => {
  const original = globalThis.fetch;
  const bodies: Record<string, any>[] = [];
  globalThis.fetch = async (_url, init) => {
    bodies.push(JSON.parse(String(init?.body)));
    const content = bodies.length === 1 ? 'A draft.' : bodies.length === 2 ? '{}' : 'A complete conditional recommendation.';
    const events = [{ choices: [{ delta: { reasoning_content: 'Private reasoning must not appear.' } }] }, { choices: [{ delta: { content }, finish_reason: 'stop' }] }];
    return new Response(events.map(e => 'data: ' + JSON.stringify(e) + '\n\n').join('') + 'data: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  try {
    const req: ChatRequest = { apiKey: 'synthetic-key', model: 'deepseek-v4-pro', persona: 'Mentor', mode: 'normal', effort: 'low', messages: [{ role: 'user', content: 'Explain the evidence and propose a test.' }] };
    let answer = '';
    for await (const text of streamCheckedChat('deepseek', req)) answer += text;
    assert.equal(answer, 'A complete conditional recommendation.');
    assert.equal(bodies.length, 3);
    for (const body of bodies) {
      assert.deepEqual(body.thinking, { type: 'enabled' });
      assert.equal(body.reasoning_effort, 'low');
      assert.equal(body.model, req.model);
    }
    assert.deepEqual(bodies.map(body => body.max_tokens), [16000, 8000, 6000]);
    assert.equal(bodies[2].response_format, undefined);
    for await (const _ of providerStream('deepseek', { ...req, backgroundTask: true, fastJson: true })) { /* Utility request. */ }
    assert.deepEqual(bodies[3].thinking, { type: 'disabled' });
    assert.equal(bodies[3].reasoning_effort, undefined);
  } finally { globalThis.fetch = original; }
});
