import test from 'node:test';
import assert from 'node:assert/strict';
import { asrCost, costLabel, estimateVoiceReply, fishSpeechCost, priceVoiceUsage, sumCosts, unknownCost, voiceTokenUsage, VOICE_PRICE_DATE } from '../src/lib/voice-cost';
import { POST as estimate } from '../src/app/api/chat/estimate/route';

const now = Date.parse(VOICE_PRICE_DATE) + 12 * 3600000;
test('voice costs count cached tokens once and include reasoning in reported output', () => {
  const openai = voiceTokenUsage('openai', 'gpt-6.1-sol', { input_tokens: 1000, input_tokens_details: { cached_tokens: 300, cache_write_tokens: 200 }, output_tokens: 150, output_tokens_details: { reasoning_tokens: 100 } })!;
  assert.deepEqual(openai, { model: 'gpt-6.1-sol', input: 500, read: 300, write: 200, output: 150 });
  assert.equal(priceVoiceUsage('openai', openai, now).high, (500 * 2 + 300 * .1 + 200 * 2.5 + 150 * 10) / 1e6);
  const claude = voiceTokenUsage('anthropic', 'claude-fable-5-1', { input_tokens: 500, cache_read_input_tokens: 300, cache_creation_input_tokens: 200, output_tokens: 150 })!;
  assert.equal(claude.input, 500);
  assert.equal(priceVoiceUsage('anthropic', claude, now).high, (500 * 10 + 300 * .25 + 200 * 12.5 + 150 * 50) / 1e6);
  assert.equal(voiceTokenUsage('openai', 'x', { input_tokens: 1, output_tokens: 2, input_tokens_details: { cached_tokens: 3 } }), undefined);
});
test('unknown, image and expired estimates do not masquerade as free calls', () => {
  const args = ['anthropic', 'claude-fable-5-1', 'context', 'question'] as const;
  assert.ok(estimateVoiceReply(...args, false, now).high! > 0);
  assert.equal(estimateVoiceReply(...args, true, now).high, null);
  assert.ok(estimateVoiceReply(...args, false, now + 29 * 86400000).high! > 0);
  assert.equal(estimateVoiceReply(...args, false, now + 30 * 86400000).high, null);
  // A dated price ends on its day: the announced next price applies, or the cost becomes unknown.
  const argon = { model: 'gemini-4-argon', input: 1000, output: 0, read: 0, write: 0 };
  assert.equal(priceVoiceUsage('gemini', argon, Date.parse('2026-11-30')).high, 1000 * 2 / 1e6);
  assert.equal(priceVoiceUsage('gemini', argon, Date.parse('2026-12-01')).high, 1000 * 4 / 1e6);
  assert.equal(priceVoiceUsage('gemini', { ...argon, model: 'gemini-2.5-flash' }, Date.parse('2026-11-30')).high, 1000 * .3 / 1e6);
  assert.equal(priceVoiceUsage('gemini', { ...argon, model: 'gemini-2.5-flash' }, Date.parse('2026-12-01')).high, null);
  assert.equal(estimateVoiceReply('openai', 'unknown', '', '', false, now).high, null);
  assert.equal(priceVoiceUsage('anthropic', { model: 'unknown-fallback', input: 1, output: 1, read: 0, write: 0 }, now).high, null);
  assert.equal(sumCosts([{ low: .2, high: .2 }, unknownCost]).high, null);
  assert.equal(costLabel(unknownCost), 'Unavailable');
  assert.equal(fishSpeechCost('s2.1-pro-free', 500, Date.parse('2026-12-01')).high, null);
});
test('connected ASR seconds and all submitted UTF-8 speech are charged independently', () => {
  assert.equal(asrCost(600, now).high, .06);
  assert.ok(Math.abs(asrCost(1.1, now).high! - .0002) < 1e-12);
  const bytes = new TextEncoder().encode('Bonjour, ça va ?').length;
  assert.equal(fishSpeechCost('s2.1-pro', bytes, now).high, bytes * 15 / 1e6);
  assert.equal(fishSpeechCost('s2.1-pro-free', bytes, now).high, 0);
  const deepseek = priceVoiceUsage('deepseek', { model: 'deepseek-flash', input: 1000, output: 100, read: 0, write: 0 }, now);
  assert.equal(deepseek.high! / deepseek.low!, 2);
});
test('pre-call estimate uses real mentor context without a provider key or billable request', async t => {
  t.mock.timers.enable({ apis: ['Date'], now });
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('No network allowed'); };
  try {
    const res = await estimate(new Request('https://gimmethesauce.com/api/chat/estimate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider: 'anthropic', model: 'claude-fable-5-1', hostSlug: 'marc-louvion', participants: ['marc-louvion'], mode: 'normal', delivery: 'voice', messages: [{ role: 'user', content: 'How do I find customers?' }], mediaCount: 0 }) }));
    assert.equal(res.status, 200); const value = await res.json();
    assert.ok(value.rows[0].inputTokens > 1000); assert.ok(value.high > value.low); assert.equal(value.checkedAt, VOICE_PRICE_DATE);
  } finally { globalThis.fetch = original; }
});
