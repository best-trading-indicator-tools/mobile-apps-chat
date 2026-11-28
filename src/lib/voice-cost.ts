// Public standard rates, not an account balance or an invoice. Prices expire rather than becoming $0.
export const VOICE_PRICE_DATE = '2026-11-28';
// Reasoning shares the provider's output allowance. Keep speech short through
// CALL_DELIVERY, with enough room here to think and finish the spoken answer.
export const VOICE_MAX_OUTPUT = 2048;
export const ASR_HOURLY_USD = 0.36;
export type UsdEstimate = { low: number | null; high: number | null };
export type CallReplyCost = UsdEstimate & { basis: 'estimated' | 'usage'; model: string };
export type TokenUsage = { model: string; input: number; output: number; read: number; write: number };
// `expires` is the first day a published price stops applying; `then` is the price the provider announced from that day.
type Rate = { input: number; output: number; read: number; write: number; expires?: string; floor?: number; then?: Rate };
const rates: Record<string, Record<string, Rate>> = {
  anthropic: {
    'claude-fable-5-1': { input: 10, output: 50, read: .25, write: 12.5 },
    'claude-opus-5-5': { input: 4, output: 20, read: .2, write: 5 },
    'claude-sonnet-5-5': { input: 2, output: 10, read: .1, write: 2.5 },
    'claude-opus-5': { input: 5, output: 25, read: .5, write: 6.25 },
    'claude-opus-4-8': { input: 5, output: 25, read: .5, write: 6.25 },
  },
  openai: {
    'gpt-6-astra': { input: 10, output: 50, read: 1, write: 12.5 },
    'gpt-6.1-sol': { input: 2, output: 10, read: .1, write: 2.5 },
    'gpt-5.6-sol': { input: 4, output: 20, read: .4, write: 5 },
  },
  gemini: {
    'gemini-4-argon': { input: 2, output: 10, read: .1, write: 2, expires: '2026-12-01', then: { input: 4, output: 20, read: .2, write: 4 } },
    'gemini-3.8-flash': { input: .75, output: 3.75, read: .075, write: .75, expires: '2027-01-01' },
    // Google routes this name to another model from December 1, 2026.
    'gemini-2.5-flash': { input: .3, output: 2.5, read: .03, write: .3, expires: '2026-12-01' },
    'gemini-2.5-flash-lite': { input: .1, output: .4, read: .01, write: .1 },
  },
  deepseek: {
    'deepseek-flash': { input: .3, output: 1.2, read: .006, write: .3, floor: .5 },
    'deepseek-v4-flash': { input: .3, output: 1.2, read: .006, write: .3, floor: .5 },
    'deepseek-v4-pro': { input: 1.32, output: 3.96, read: .044, write: 1.32, floor: .5 },
  },
  grok: { 'grok-4.7': { input: 2, output: 6, read: .5, write: 2 } },
};
export const VOICE_PRICE_SOURCES: Record<string, string> = {
  anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing', openai: 'https://developers.openai.com/api/docs/pricing',
  gemini: 'https://ai.google.dev/gemini-api/docs/pricing', deepseek: 'https://api-docs.deepseek.com/quick_start/pricing/', grok: 'https://docs.x.ai/developers/models/grok-4.7',
};
export const unknownCost: UsdEstimate = { low: null, high: null };
function rateFor(provider: string, model: string, now: number) {
  let rate: Rate | undefined = rates[provider]?.[model];
  if (rate?.expires && now >= Date.parse(rate.expires)) rate = rate.then;
  return rate && now - Date.parse(VOICE_PRICE_DATE) < 30 * 86400000 ? rate : undefined;
}
export function estimateVoiceReply(provider: string, model: string, stable: string, dynamic: string, media = false, now = Date.now()) {
  const bytes = new TextEncoder().encode(stable + dynamic).length + 400, inputTokens = Math.ceil(bytes / 3);
  const rate = rateFor(provider, model, now);
  // Large-context and image prices need provider usage; don't silently omit them.
  if (!rate || media || bytes / 2 > 200_000) return { inputTokens, ...unknownCost };
  return { inputTokens, low: (bytes / 4 * rate.read + 60 * rate.output) * (rate.floor || 1) / 1e6,
    high: (bytes / 2 * Math.max(rate.input, rate.write) + VOICE_MAX_OUTPUT * rate.output) / 1e6 };
}
/** Two provider requests. The review also receives the draft, findings and review instructions. */
export function estimateReviewedVoiceReply(provider: string, model: string, stable: string, dynamic: string, media = false) {
  const draft = estimateVoiceReply(provider, model, stable, dynamic, media);
  const review = estimateVoiceReply(provider, model, stable, dynamic + ' '.repeat(4 * VOICE_MAX_OUTPUT + 4000), media);
  return { inputTokens: draft.inputTokens + review.inputTokens, ...sumCosts([draft, review]) };
}
export function priceVoiceUsage(provider: string, usage: TokenUsage, now = Date.now()): CallReplyCost {
  const rate = rateFor(provider, usage.model, now);
  const totalInput = usage.input + usage.read + usage.write;
  const cost = rate && totalInput <= 200_000 ? (usage.input * rate.input + usage.read * rate.read + usage.write * rate.write + usage.output * rate.output) / 1e6 : null;
  return { model: usage.model, basis: 'usage', low: cost === null ? null : cost * (rate?.floor || 1), high: cost };
}

/** Normalize SDK usage once. Output includes reasoning; cached input must not be double-counted. */
export function voiceTokenUsage(provider: string, model: string, value: unknown): TokenUsage | undefined {
  if (!value || typeof value !== 'object') return;
  const u = value as Record<string, unknown>;
  const details = (u.input_tokens_details || u.prompt_tokens_details || {}) as Record<string, unknown>;
  const input = u.input_tokens ?? u.prompt_tokens, output = u.output_tokens ?? u.completion_tokens;
  const read = u.cache_read_input_tokens ?? u.prompt_cache_hit_tokens ?? details.cached_tokens ?? 0;
  const write = u.cache_creation_input_tokens ?? details.cache_write_tokens ?? 0;
  if (![input, output, read, write].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0)) return;
  const uncached = provider === 'anthropic' ? input as number : (input as number) - (read as number) - (write as number);
  if (uncached < 0) return;
  return { model, input: uncached, output: output as number, read: read as number, write: write as number };
}
export function fishSpeechCost(model: string | undefined, bytes: number, now = Date.now()): UsdEstimate {
  if (!bytes) return { low: 0, high: 0 };
  if (now - Date.parse(VOICE_PRICE_DATE) >= 30 * 86400000 || (model !== 's2.1-pro' && now >= Date.parse('2026-12-01'))) return unknownCost;
  const cost = model === 's2.1-pro' ? bytes * 15 / 1e6 : 0;
  return { low: cost, high: cost };
}
export function asrCost(seconds: number, now = Date.now()): UsdEstimate {
  if (seconds && now - Date.parse(VOICE_PRICE_DATE) >= 30 * 86400000) return unknownCost;
  const cost = Math.ceil(seconds) * ASR_HOURLY_USD / 3600; return { low: cost, high: cost };
}
export function sumCosts(rows: UsdEstimate[]): UsdEstimate {
  if (rows.some(row => row.low === null || row.high === null)) return unknownCost;
  return { low: rows.reduce((n, row) => n + row.low!, 0), high: rows.reduce((n, row) => n + row.high!, 0) };
}
export function usd(value: number) { return value === 0 ? '$0' : value < .0001 ? '<$0.0001' : `$${value.toFixed(value < .1 ? 4 : 2)}`; }
export function costLabel(value: UsdEstimate) { return value.low === null || value.high === null ? 'Unavailable' : Math.abs(value.high - value.low) < .00001 ? usd(value.high) : `${usd(value.low)}–${usd(value.high)}`; }
