import { estimateTextReply } from '../src/lib/request-cost';
import test from 'node:test';
import assert from 'node:assert/strict';
import { planningEvidence, readPlanningReview, type PlanningReview } from '../src/lib/planning-review';
import { PLANNING_GUIDANCE } from '../src/lib/planning-guidance';
import { streamCheckedChat } from '../src/lib/answer-quality';
import { AnswerCheckError } from '../src/lib/answer-errors';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import type { ChatRequest, streamChat } from '../src/lib/providers';
import { emptyPlanningReview } from './helpers/planning';

const question = 'Plan the repeat-use test. Exactly five people paid and no new recruitment. Keep it under 250 words.';
const turns = [{ role: 'user' as const, content: 'We offered the pilot to 12 qualified prospects.' }, { role: 'assistant' as const, content: 'A proposed target is 3 payments. Then test repeat use.' }, { role: 'user' as const, content: question }];
const sources = planningEvidence(turns, question);
const record = (): PlanningReview => ({ ...emptyPlanningReview('Keep the same five payers; recruit nobody new. Five payments exceed the proposed target of three. Repeat use is x/5, while payment conversion remains 5/12. At 0–1 repeaters change or stop this version, 2–3 investigate, and 4–5 continue cautiously. These are proposed thresholds for this small sample.'),
  quantities: [
    { id: 'qualified', label: 'qualified prospects', value: 12, unit: 'people', basis: 'user', evidence: { turn: 'turn-0', quote: '12 qualified prospects' } },
    { id: 'paid', label: 'people paid', value: 5, unit: 'people', basis: 'user', evidence: { turn: 'turn-2', quote: 'Exactly five people paid' }, subsetOf: 'qualified' },
    { id: 'target', label: 'Earlier proposed payment target', value: 3, unit: 'people', basis: 'proposal', evidence: { turn: 'turn-1', quote: 'A proposed target is 3 payments.' } },
  ], comparisons: [{ actual: 'paid', target: 'target', operator: '>=', result: true }],
  decisions: [{ denominator: 'paid', ranges: [{ min: 0, max: 1, action: 'change or stop' }, { min: 2, max: 3, action: 'investigate' }, { min: 4, max: 5, action: 'continue cautiously' }] }],
  constraints: [{ evidence: { turn: 'turn-2', quote: 'Exactly five people paid and no new recruitment.' }, answerQuote: 'Keep the same five payers; recruit nobody new.' }],
});
const check = (r: PlanningReview) => readPlanningReview(JSON.stringify(r), sources, question);

test('preserves the whole population, paid subgroup and earlier proposed target separately', () => {
  assert.deepEqual(check(record()).findings, []);
  const fabricated = record(); fabricated.quantities[0].value = 5;
  assert.ok(check(fabricated).findings.some(f => /exact user quote/.test(f.detail)));
  const relabeled = record(); relabeled.quantities[0].value = 5; relabeled.quantities[0].evidence = { turn: 'turn-2', quote: 'Exactly five people paid' };
  assert.ok(check(relabeled).findings.some(f => /copy the population/.test(f.detail)));
  const reversed = record(); reversed.comparisons[0].result = false;
  assert.ok(check(reversed).findings.some(f => /reversed/.test(f.detail)));
  const promoted = record(); promoted.quantities[2].basis = 'user';
  assert.ok(check(promoted).findings.some(f => /assistant proposal/.test(f.detail)));
});

test('checks capacity conservation, derived quantities, units and dependency cycles across domains', () => {
  const r = emptyPlanningReview('Proposed split.');
  r.quantities = [{ id: 'budget', label: 'Available service hours', unit: 'hours', value: 10, basis: 'proposal' }, { id: 'support', label: 'Support allocation', unit: 'hours', value: 6, basis: 'proposal', subsetOf: 'budget' }, { id: 'build', label: 'Build allocation', unit: 'hours', value: 6, basis: 'proposal', subsetOf: 'budget' }];
  r.allocations = [{ pool: 'budget', parts: ['support', 'build'] }];
  const inspect = () => readPlanningReview(JSON.stringify(r), [], 'Plan our work.').findings;
  assert.ok(inspect().some(f => /exceed available/.test(f.detail)));
  r.quantities[2].value = 4; assert.deepEqual(inspect(), []);
  r.quantities.push({ id: 'remaining', label: 'Remaining hours', unit: 'hours', value: 8, basis: 'derived', calculation: { operation: 'subtract', inputs: ['budget', 'support'] } });
  assert.ok(inspect().some(f => /calculation/.test(f.detail)));
  r.quantities[3].value = 4; assert.deepEqual(inspect(), []);
  r.quantities[0].subsetOf = 'support'; assert.ok(inspect().some(f => /circular subset/.test(f.detail)));
});

test('unknown cohorts cannot become numeric results and decision boundaries cover every count', () => {
  const r = record(); r.decisions[0].ranges[2].max = 4;
  assert.ok(check(r).findings.some(f => /omit an outcome/.test(f.detail)));
  r.decisions[0].ranges[2].min = 3;
  assert.ok(check(r).findings.some(f => /exactly once/.test(f.detail)));
  const unknown = record(); unknown.quantities[0] = { ...unknown.quantities[0], basis: 'unknown', value: null };
  unknown.comparisons = [{ actual: 'qualified', target: 'target', operator: '>=', result: false }];
  assert.ok(check(unknown).findings.some(f => /unknown value/i.test(f.detail)));
});

test('late entrants need a full observation window and assumptions must remain visible', () => {
  const r = record(); r.timing = [{ label: 'Repeat use after access', startDay: 12, observationDays: 14, decisionDay: 14 }];
  assert.ok(check(r).findings.some(f => /cannot finish/.test(f.detail)));
  r.timing[0].decisionDay = 26; assert.deepEqual(check(r).findings, []);
  r.assumptions = [{ unknown: 'Billing cadence', answerQuote: 'If renewal occurs during the observation window' }];
  assert.ok(check(r).findings.some(f => /visibly qualify/.test(f.detail)));
  r.answer += ' If renewal occurs during the observation window, inspect it; otherwise wait.';
  assert.deepEqual(check(r).findings, []);
});

test('model output cannot bypass structural checks with malformed records or missing constraints', () => {
  assert.ok(readPlanningReview('A convincing answer without a record.', sources, question).findings.length);
  const r = record(); r.constraints = [];
  assert.ok(check(r).findings.some(f => /current user constraint/.test(f.detail)));
  r.quantities[1].evidence = { turn: 'turn-1', quote: 'five payers' };
  assert.ok(check(r).findings.some(f => /exact user quote/.test(f.detail)));
});

test('same selected model repairs a structural error once; only the validated answer is released', async () => {
  const req: ChatRequest = { apiKey: 'synthetic-key', model: 'deepseek-v4-pro', persona: 'Mentor', mode: 'normal', effort: 'low', messages: turns };
  const calls: ChatRequest[] = []; const output: string[] = [];
  const bad = record(); bad.comparisons[0].result = false;
  const stream: typeof streamChat = async function* (provider, input) { assert.equal(provider, 'deepseek'); assert.equal(input.model, req.model); calls.push(input); yield calls.length === 1 ? 'Bad draft.' : JSON.stringify(calls.length === 2 ? bad : record()); };
  for await (const text of streamCheckedChat('deepseek', req, { stream, planningConversation: turns })) output.push(text);
  assert.deepEqual(output, [record().answer]); assert.equal(calls.length, 3); assert.equal(calls[1].fastJson, true); assert.match(calls[1].messages.at(-1)!.content, /^Return ONLY a valid JSON object/);
  assert.match(calls[2].messages.at(-1)!.content, /threshold result is reversed/);
  assert.ok(!JSON.stringify(calls.map(c => c.messages)).includes(req.apiKey));
  let repeated = 0;
  const broken: typeof streamChat = async function* () { repeated++; yield repeated === 1 ? 'Draft.' : JSON.stringify(bad); };
  await assert.rejects(async () => { for await (const text of streamCheckedChat('deepseek', req, { stream: broken })) assert.fail(text); }, e => e instanceof AnswerCheckError && e.kinds.includes('planning'));
  assert.equal(repeated, 3);
});

test('planning guidance reaches written replies, voice and host context without promising host enforcement', async () => {
  for (const delivery of [undefined, 'voice'] as const) assert.ok(buildChatPrompt(getFounder('marc-louvion')!, turns, 'normal', ['marc-louvion'], null, false, undefined, delivery).mode.includes(PLANNING_GUIDANCE));
  const host = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question }) as { decisionGuidance: string };
  assert.ok(host.decisionGuidance.includes(PLANNING_GUIDANCE));
});

test('cost preview includes planning-record input without adding a model call or inventing DeepSeek pricing', () => {
  const now = Date.parse('2026-11-06');
  const ordinary = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', now, true);
  const planning = estimateTextReply('openai', 'gpt-6-astra', 'persona', 'context', now, true, 18000);
  assert.ok(planning.inputTokens > ordinary.inputTokens && planning.high! > ordinary.high!);
  assert.equal(estimateTextReply('deepseek', 'deepseek-v4-pro', 'persona', 'context', now, true, 18000).low, null);
});


test('failure diagnostics contain only fixed numeric counters, never the question or answer', () => {
  const malformed = readPlanningReview('{"answer": 123}', sources, question);
  assert.equal(malformed.diagnostics.expected_string, 1);
  assert.ok(Object.values(malformed.diagnostics).every(n => typeof n === 'number'));
  const invalid = record(); invalid.comparisons[0].result = false;
  assert.equal(check(invalid).diagnostics.comparison, 1);
  assert.ok(!JSON.stringify(check(invalid).diagnostics).includes('people'));
});
