// Standard USD rates per million tokens, checked against official model pricing.
// Unknown or stale prices stay unknown rather than turning into a $0 quote.
export const PRICE_CHECKED_AT = '2026-10-29';
export const PRICE_SOURCE = 'https://developers.openai.com/api/docs/pricing';
export const MAX_MENTOR_OUTPUT_TOKENS = 16000;
export const MAX_CHECKED_ANSWER_CALLS = 3;
const RATES: Record<string, { input: number; output: number; write: number }> = {
  'gpt-6-astra': { input: 10, output: 50, write: 12.5 },
  'gpt-6.1-sol': { input: 2, output: 10, write: 2.5 },
  'gpt-6.1-terra': { input: 1, output: 5, write: 1.25 },
  'gpt-6-luna': { input: .1, output: .5, write: .125 },
  'gpt-5.6-sol': { input: 4, output: 20, write: 5 },
};
export type CostRow = { slug: string; name: string; inputTokens: number; low: number | null; high: number | null };
export type RequestCost = { rows: CostRow[]; low: number | null; high: number | null; model: string; mediaCount: number; checkedAt: string; source: string };

export function estimateTextReply(provider: string, model: string, stable: string, dynamic: string, now = Date.now(), reviewed = false, reviewExtraBytes = 0): Omit<CostRow, 'slug' | 'name'> {
  // A range, not a tokenizer: UTF-8 bytes / 4 to / 2 allows for code and non-English text.
  const bytes = (s: string) => new TextEncoder().encode(s).length;
  const stableBytes = bytes(stable), dynamicBytes = bytes(dynamic) + 400;
  const extraBytes = Math.max(0, Math.min(50000, reviewExtraBytes));
  const inputTokens = Math.ceil((stableBytes + dynamicBytes) / 3) * (reviewed ? 2 : 1) + (reviewed ? 2500 + Math.ceil(extraBytes / 3) : 0);
  const rate = provider === 'openai' && now - Date.parse(PRICE_CHECKED_AT) < 30 * 86400000 ? RATES[model] : undefined;
  if (!rate) return { inputTokens, low: null, high: null };
  const price = (divisor: number, output: number, calls: number) => {
    const cachedPrefix = Math.ceil(stableBytes / divisor), rest = Math.ceil(dynamicBytes / divisor);
    const long = cachedPrefix + rest > 272000;
    // Assume a fresh cache write, never promise a cache hit. Dynamic text is not written.
    const generation = ((cachedPrefix * rate.write + rest * rate.input) * (long ? 2 : 1) + output * rate.output * (long ? 1.5 : 1)) / 1e6;
    // Normal draft + review at the low end; include the single recovery call at the high end.
    return reviewed ? generation * calls + (calls - 1) * (output + 2500 + Math.ceil(extraBytes / divisor)) * rate.input * (long ? 2 : 1) / 1e6 : generation;
  };
  return { inputTokens, low: price(4, 512, 2), high: price(2, MAX_MENTOR_OUTPUT_TOKENS, MAX_CHECKED_ANSWER_CALLS) };
}
export function totalCost(rows: CostRow[]) {
  return { low: rows.every(r => r.low !== null) ? rows.reduce((n,r) => n + r.low!, 0) : null,
    high: rows.every(r => r.high !== null) ? rows.reduce((n,r) => n + r.high!, 0) : null };
}
export const money = (n: number) => n < .01 ? '<$0.01' : `$${n.toFixed(2)}`;
