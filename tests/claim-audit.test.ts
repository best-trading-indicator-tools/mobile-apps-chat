import test from 'node:test';
import assert from 'node:assert/strict';
import { applyClaimAudit, InvalidClaimAuditError } from '../src/lib/claim-audit';
import { streamCheckedChat } from '../src/lib/answer-quality';
import { AnswerGenerationError } from '../src/lib/answer-errors';
import type { ChatRequest, streamChat } from '../src/lib/providers';

const issue = (quote: string, replacement: string) => ({ quote, replacement, reason: 'The observation does not establish this claim.' });
const audit = (...issues: ReturnType<typeof issue>[]) => JSON.stringify({ issues });
const req: ChatRequest = { apiKey: 'synthetic', model: 'synthetic-model', persona: 'Any mentor', mode: 'normal', effort: 'low', messages: [{ role: 'user', content: 'Usage rose. What does that tell us?' }] };

test('exact local edits preserve unaffected wording, sources, Unicode and literal replacement characters', () => {
  const draft = 'Usage proves value.\n\nMeasure the next session. [Source](https://example.com)\n\nNon-users got no value.\n€10';
  const result = applyClaimAudit(draft, audit(issue('Non-users got no value.', 'Non-use alone does not establish benefit: $& remains literal.'), issue('Usage proves value.', 'Usage may indicate value; ask users.')));
  assert.equal(result.text, 'Usage may indicate value; ask users.\n\nMeasure the next session. [Source](https://example.com)\n\nNon-use alone does not establish benefit: $& remains literal.\n€10');
  assert.equal(result.corrections, 2);
  assert.equal(applyClaimAudit('  Exact original!  ', audit()).text, '  Exact original!  ');
  assert.equal(applyClaimAudit('Keep. Remove.', '```json\n' + audit(issue(' Remove.', '')) + '\n```').text, 'Keep.');
});

test('invalid, ambiguous and overlapping corrections reject the entire audit', () => {
  for (const response of ['prose', '{}', '{"issues":null}', '{"issues":[null]}', audit(issue('Missing.', 'Fixed.')), audit(issue('same', 'Changed')), audit(issue('same same', 'same same')), audit(issue('same same', 'Fixed.'), issue('same ', 'Changed')), JSON.stringify({ issues: [{ quote: 'same same', reason: '', replacement: 'Changed' }] }), audit(...Array(17).fill(issue('same same', 'Fixed.')))]) {
    assert.throws(() => applyClaimAudit('same same', response), InvalidClaimAuditError);
  }
});

for (const provider of ['deepseek', 'openai', 'grok', 'anthropic', 'gemini'] as const) {
  test(`${provider}: audit corrections are applied before display on non-planning questions without changing provider`, async () => {
    const calls: ChatRequest[] = [], output: string[] = [];
    const stream: typeof streamChat = async function* (selected, input) {
      assert.equal(selected, provider); assert.equal(input.apiKey, req.apiKey); assert.equal(input.model, req.model);
      calls.push(input);
      yield calls.length === 1 ? 'Usage proves value. Check retention next.' : audit(issue('Usage proves value.', 'Usage rose, but benefit is not yet established.'));
    };
    for await (const text of streamCheckedChat(provider, req, { stream })) output.push(text);
    assert.deepEqual(output, ['Usage rose, but benefit is not yet established. Check retention next.']);
    assert.equal(calls.length, 2); assert.equal(calls[1].fastJson, false); assert.equal(calls[1].jsonOutput, true); assert.equal(calls[1].reviewReasoning, true); assert.equal(calls[1].maxOutputTokens, 16000);
    assert.doesNotMatch(output[0], /issues|replacement|observation does not/);
  });
}

test('clean audit preserves simple creative output exactly', async () => {
  let calls = 0;
  const stream: typeof streamChat = async function* () { yield ++calls === 1 ? 'A fresh start! Add your first task.' : audit(); };
  const output: string[] = [];
  for await (const text of streamCheckedChat('deepseek', { ...req, messages: [{ role: 'user', content: 'Write a friendly empty state.' }] }, { stream })) output.push(text);
  assert.deepEqual(output, ['A fresh start! Add your first task.']); assert.equal(calls, 2);
});

test('invalid audit gets one same-model correction, never a prose fallback or unbounded retry', async () => {
  for (const recovered of [true, false]) {
    const calls: ChatRequest[] = [], output: string[] = [];
    const stream: typeof streamChat = async function* (provider, input) {
      assert.equal(provider, 'deepseek'); assert.equal(input.model, req.model); calls.push(input);
      yield calls.length === 1 ? 'Unsupported claim.' : calls.length === 3 && recovered ? audit(issue('Unsupported claim.', 'A possibility to check.')) : audit(issue('Not in draft.', 'Changed.'));
    };
    const run = async () => { for await (const text of streamCheckedChat('deepseek', req, { stream })) output.push(text); };
    if (recovered) { await run(); assert.deepEqual(output, ['A possibility to check.']); }
    else { await assert.rejects(run, e => e instanceof AnswerGenerationError && e.kind === 'review'); assert.deepEqual(output, []); }
    assert.equal(calls.length, 3); assert.match(calls[2].messages.at(-1)!.content, /auditFormatCorrection.*absent or ambiguous/);
  }
});
