import { get, put, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

// This ledger is separate from the embedding ledger. Integer nanodollars.
export const CAP = 10_000_000_000;
export class BudgetExhausted extends Error {}
export const MODEL = 'gpt-5.4-mini-2026-03-17';
export const INPUT_RATE = 750, OUTPUT_RATE = 4500, SEARCH_RATE = 10_000_000;
export const MAX_INPUT = 272_000, MAX_OUTPUT = 6000, MAX_SEARCHES = 2;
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
  if (!v || v.version !== 1 || v.month !== month || !v.charges || Array.isArray(v.charges) || Object.keys(v.charges).length > 2000) throw new Error('Invalid research ledger');
  for (const [id, c] of Object.entries(v.charges)) {
    if (!/^[a-f0-9]{64}$/.test(id) || !c || !Number.isSafeInteger(c.reserved) || c.reserved <= 0 || c.reserved > CAP
      || !['reserved', 'settled'].includes(c.status) || (c.actual !== undefined && (!Number.isSafeInteger(c.actual) || c.actual < 0 || c.actual > c.reserved))
      || (c.status === 'settled' && c.actual === undefined)) throw new Error('Invalid research charge');
  }
  if (spent(v) > CAP) throw new Error('Research ledger exceeds cap');
  return v;
}
export const spent = (ledger: Ledger) => Object.values(ledger.charges).reduce((sum, c) => sum + (c.status === 'settled' ? c.actual! : c.reserved), 0);
export function reservation(web: boolean) {
  // Each search can introduce another model pass. Reserve a full maximum input
  // window per pass, plus all output and tool calls; settle only measured usage.
  return MAX_INPUT * (web ? MAX_SEARCHES + 1 : 1) * INPUT_RATE + MAX_OUTPUT * OUTPUT_RATE + (web ? MAX_SEARCHES * SEARCH_RATE : 0);
}
export function measuredCost(response: { usage?: { input_tokens: number; output_tokens: number }; output: { type: string }[] }, web: boolean) {
  const usage = response.usage, calls = response.output.filter(o => o.type === 'web_search_call').length;
  if (!usage || ![usage.input_tokens, usage.output_tokens].every(n => Number.isSafeInteger(n) && n >= 0)
    || (!web && calls > 0)) throw new Error('Unaccounted provider usage; reservation retained');
  // Cached input is deliberately charged at the higher uncached rate. Every web
  // call is charged, including opens/finds: an upper estimate, not an invoice.
  // max_tool_calls bounds processed calls, not every emitted tool-call item.
  // Count ALL emitted items conservatively, including ignored/failed attempts.
  // Returned token usage is authoritative; the TOTAL reservation is the gate.
  const cost = usage.input_tokens * INPUT_RATE + usage.output_tokens * OUTPUT_RATE + calls * SEARCH_RATE;
  if (cost > reservation(web)) throw new Error('Usage exceeded reservation; stop research and inspect pricing');
  return cost;
}
export async function ledger(store: Store, month = monthAt()) {
  const current = await store.read(`research-budget/v1/${month}.json`);
  return { current, value: current ? validate(current.value, month) : { version: 1 as const, month, charges: {} } };
}
export async function reserve(store: Store, id: string, kind: string, amount: number, month = monthAt()) {
  if (!/^[a-f0-9]{64}$/.test(id) || !Number.isSafeInteger(amount) || amount <= 0 || amount > CAP) throw new Error('Invalid reservation');
  for (let i = 0; i < 5; i++) {
    const { current, value } = await ledger(store, month);
    if (value.charges[id]) throw new Error('Request already reserved without a recoverable result; no automatic paid retry');
    if (spent(value) + amount > CAP) throw new BudgetExhausted('Monthly $10 research cap reached; remaining work is deferred');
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
  const pages = await Promise.all(['models/gpt-5.4-mini', 'pricing'].map(async path => {
    const r = await request(`https://developers.openai.com/api/docs/${path}.md`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('Official research pricing unavailable');
    return r.text();
  }));
  if (!pages[0].includes(MODEL) || /Status:\s*Deprecated/i.test(pages[0])
    || !/\| Input \| \$0\.75 \| 1M tokens \|/.test(pages[0]) || !/\| Output \| \$4\.5(?:0)? \| 1M tokens \|/.test(pages[0])
    || !/Maximum input tokens: 272,000/.test(pages[0])
    || !/Web search \(all models\) \| \$10\.00 \/ 1k calls/.test(pages[1])) throw new Error('Research model/pricing changed; review required before spending');
}
