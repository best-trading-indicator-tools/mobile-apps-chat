import { get, put, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

// This ledger is separate from the embedding ledger. Integer nanodollars.
// Default cap. David may raise it live with the RESEARCH_MONTHLY_CAP_USD
// repository variable (never raised automatically); MAX_CAP rejects typos.
export const CAP = 20_000_000_000, MAX_CAP = 200_000_000_000;
export const MAX_CHARGES = 50_000;
export function monthlyCap(env: Record<string, string | undefined> = process.env) {
  const raw = env.RESEARCH_MONTHLY_CAP_USD?.trim();
  if (!raw) return CAP;
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Error('RESEARCH_MONTHLY_CAP_USD must be a dollar amount such as 30');
  const cap = Math.round(Number(raw) * 1e9);
  if (cap < CAP || cap > MAX_CAP) throw new Error(`RESEARCH_MONTHLY_CAP_USD must be between $${CAP / 1e9} and $${MAX_CAP / 1e9}`);
  return cap;
}
export class BudgetExhausted extends Error {}
// The request was answered and settled earlier, but its reply was rejected, so no result was saved.
export class SettledWithoutResult extends Error {}
// A call reserved earlier whose result never came back (a run stopped mid-call): never bought twice,
// and held for that one source instead of stopping every other founder.
export class ReservedWithoutResult extends Error {}
// DeepSeek Flash through its OpenAI-compatible Responses API, plus the standalone
// DeepSeek Search API. Rates are the PEAK rates (off-peak is half), so every
// estimate overcounts. Integer nanodollars per token / per search request.
export const MODEL = 'deepseek-flash', MODEL_VERSION = 'DeepSeek-V4.1-Flash-1017';
export const DEEPSEEK_BASE_URL = 'https://api.deepseek.com';
export const INPUT_RATE = 300, OUTPUT_RATE = 1200, SEARCH_RATE = 750_000;
export const MAX_INPUT = 272_000, MAX_OUTPUT = 6000, MAX_SEARCHES = 2;
// Fallback when the DeepSeek balance is empty (HTTP 402, David, 9 December 2026): the rest
// of the run answers on OpenAI GPT-6 Luna with the OpenAI key. Its rates ($0.10 input,
// $0.50 output per 1M) are below DeepSeek's peak rates, so the ledger, which keeps
// counting at DeepSeek rates, overcounts; the same monthly cap gates every call.
// OpenAI's web search is not used (its price could not be verified), so a fallback
// web step records a search gap and the Grok-supplied links are still verified.
export const FALLBACK_MODEL = 'gpt-6-luna', FALLBACK_INPUT_RATE = 100, FALLBACK_OUTPUT_RATE = 500;
export async function assertFallbackPrices(request = fetch) {
  // Checked when the fallback first engages; a change or outage keeps the run stopped.
  const r = await request(`https://developers.openai.com/api/docs/models/${FALLBACK_MODEL}.md`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('Fallback model pricing unavailable');
  const page = await r.text();
  if (!page.includes(`Model ID: \`${FALLBACK_MODEL}\``) || !/\|\s*Input\s*\|\s*\$0\.1\s*\|\s*1M tokens\s*\|/.test(page)
    || !/\|\s*Output\s*\|\s*\$0\.5\s*\|\s*1M tokens\s*\|/.test(page) || !/- structured_outputs/.test(page) || !/- image_input/.test(page)
    || !/`reasoning\.effort` supports `none`/.test(page)) throw new Error('Fallback model/pricing changed; review required before spending');
  if (FALLBACK_INPUT_RATE > INPUT_RATE || FALLBACK_OUTPUT_RATE > OUTPUT_RATE) throw new Error('Fallback rates exceed the ledger rates');
}
export const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const monthAt = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit' }).format(now);
export type Store = { read(path: string): Promise<{ value: unknown; etag: string } | null>; write(path: string, value: unknown, etag?: string): Promise<boolean> };
export async function readResearchBlob(path: string, fetchBlob = get) {
  for (let attempt = 0; ; attempt++) {
    try {
      // Keep the strong ETag from the same response as the data for conditional writes.
      const result = await fetchBlob(path, {
        access: 'private', useCache: false, headers: { 'accept-encoding': 'identity' },
        abortSignal: AbortSignal.timeout(15000),
      });
      if (!result) return null;
      if (result.statusCode !== 200 || result.blob.size > 4_000_000 || !/^"[^"\r\n]+"$/.test(result.blob.etag)) throw new Error('Research storage could not be read safely');
      return { value: await new Response(result.stream).json(), etag: result.blob.etag };
    } catch (error) {
      // Blob GET exposes HTTP errors as text. Only retry temporary read failures.
      if (attempt >= 3 || !(error instanceof BlobError) || !/^Vercel Blob: Failed to fetch blob: (500|502|503|504)\b/.test(error.message)) throw error;
      await delay(500 * 2 ** attempt);
    }
  }
}
export const blobStore: Store = {
  read: readResearchBlob,
  async write(path, value, etag) {
    try {
      await put(path, JSON.stringify(value), { access: 'private', contentType: 'application/json', addRandomSuffix: false,
        allowOverwrite: !!etag, ...(etag ? { ifMatch: etag } : {}), abortSignal: AbortSignal.timeout(15000) });
      return true;
    } catch (e) { if (e instanceof BlobPreconditionFailedError) return false; throw e; }
  },
};
type Charge = { reserved: number; actual?: number; status: 'reserved' | 'settled'; kind: string };
export type Ledger = { version: 1; month: string; charges: Record<string, Charge> };
function validate(value: unknown, month: string): Ledger {
  const v = value as Ledger;
  if (!v || v.version !== 1 || v.month !== month || !v.charges || Array.isArray(v.charges)) throw new Error('Invalid research ledger');
  // A sanity bound on size, not a spending gate (the cap is). A full month of
  // weekly knowledge runs for ~80 founders passed 2,000 calls on 23 November 2026.
  const count = Object.keys(v.charges).length;
  if (count > MAX_CHARGES) throw new Error(`Research ledger has ${count} charges, above ${MAX_CHARGES}`);
  for (const [id, c] of Object.entries(v.charges)) {
    if (!/^[a-f0-9]{64}$/.test(id) || !c || !Number.isSafeInteger(c.reserved) || c.reserved <= 0 || c.reserved > MAX_CAP
      || !['reserved', 'settled'].includes(c.status) || (c.actual !== undefined && (!Number.isSafeInteger(c.actual) || c.actual < 0 || c.actual > c.reserved))
      || (c.status === 'settled' && c.actual === undefined)) throw new Error('Invalid research charge');
  }
  if (spent(v) > MAX_CAP) throw new Error('Research ledger exceeds cap');
  return v;
}
export const spent = (ledger: Ledger) => Object.values(ledger.charges).reduce((sum, c) => sum + (c.status === 'settled' ? c.actual! : c.reserved), 0);
export const passes = (web: boolean) => web ? 2 : 1;
export function reservation(web: boolean) {
  // A web call is a query-planning pass, at most MAX_SEARCHES Search API
  // requests and an answer pass. Reserve a full maximum input window and all
  // output for every pass, plus every search; settle only measured usage.
  return passes(web) * (MAX_INPUT * INPUT_RATE + MAX_OUTPUT * OUTPUT_RATE) + (web ? MAX_SEARCHES * SEARCH_RATE : 0);
}
type Usage = { input_tokens: number; output_tokens: number } | undefined;
export function measuredCost(usages: Usage[], searches: number, web: boolean) {
  if (!usages.length || usages.length > passes(web) || !Number.isSafeInteger(searches) || searches < 0 || searches > (web ? MAX_SEARCHES : 0)
    || usages.some(u => !u || ![u.input_tokens, u.output_tokens].every(n => Number.isSafeInteger(n) && n >= 0))) {
    throw new Error('Unaccounted provider usage; reservation retained');
  }
  // Cached input is deliberately charged at the uncached peak rate, and every
  // attempted search is charged even though DeepSeek bills only successful
  // ones: an upper estimate, not an invoice. The TOTAL reservation is the gate.
  const cost = usages.reduce((sum, u) => sum + u!.input_tokens * INPUT_RATE + u!.output_tokens * OUTPUT_RATE, 0) + searches * SEARCH_RATE;
  if (cost > reservation(web)) throw new Error('Usage exceeded reservation; stop research and inspect pricing');
  return cost;
}
export async function ledger(store: Store, month = monthAt()) {
  const current = await store.read(`research-budget/v1/${month}.json`);
  return { current, value: current ? validate(current.value, month) : { version: 1 as const, month, charges: {} } };
}
export async function reserve(store: Store, id: string, kind: string, amount: number, month = monthAt()) {
  const cap = monthlyCap();
  if (!/^[a-f0-9]{64}$/.test(id) || !Number.isSafeInteger(amount) || amount <= 0 || amount > cap) throw new Error('Invalid reservation');
  for (let i = 0; i < 5; i++) {
    const { current, value } = await ledger(store, month);
    if (value.charges[id]?.status === 'settled') throw new SettledWithoutResult('Reply was rejected earlier this cycle; no automatic paid retry');
    if (value.charges[id]) throw new ReservedWithoutResult('Request already reserved without a recoverable result; no automatic paid retry');
    if (spent(value) + amount > cap) throw new BudgetExhausted(`Monthly $${cap / 1e9} research cap reached; remaining work is deferred`);
    value.charges[id] = { reserved: amount, status: 'reserved', kind };
    if (await store.write(`research-budget/v1/${month}.json`, value, current?.etag)) return;
  }
  throw new Error('Research budget busy; no request was sent');
}
export async function settle(store: Store, id: string, actual: number, month: string) {
  for (let i = 0; i < 5; i++) {
    const { current, value } = await ledger(store, month), charge = value.charges[id];
    if (!charge || !Number.isSafeInteger(actual) || actual < 0 || actual > charge.reserved) throw new Error('Invalid settlement');
    if (charge.status === 'settled') { if (charge.actual !== actual) throw new Error('Settlement mismatch'); return; }
    charge.actual = actual; charge.status = 'settled';
    if (await store.write(`research-budget/v1/${month}.json`, value, current?.etag)) return;
  }
  throw new Error('Could not settle research usage; reservation retained');
}
export async function assertPrices(request = fetch) {
  // Verify official rates on EVERY run, rather than letting a stale expiry date
  // silently disable next month's maintenance. A change or outage fails closed.
  const r = await request('https://api-docs.deepseek.com/quick_start/pricing.md', { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('Official research pricing unavailable');
  const page = await r.text();
  // The first price column is deepseek-flash. `| PEAK` never matches `| OFF-PEAK`.
  if (!page.includes(MODEL) || !page.includes(MODEL_VERSION)
    || !/\(CACHE MISS\)\s*\|\s*PEAK\s*\|\s*\$0\.3\s*\|/.test(page)
    || !/1M OUTPUT TOKENS\s*\|\s*PEAK\s*\|\s*\$1\.2\s*\|/.test(page)
    || !/CONTEXT LENGTH(?:\s*\|\s*CONTEXT LENGTH)*\s*\|\s*1M\s*\|/.test(page)
    // Search may be billed per attempt rather than per success; provider.mts already counts failed searches.
    || !/\|\s*Search(?:\s*API)?(?:\s*\((?:text|text, image)\))?\s*\|\s*Per 1,000 (?:successful requests|searches)\s*\|\s*\$0\.75\s*\|/.test(page)) throw new Error('Research model/pricing changed; review required before spending');
}
