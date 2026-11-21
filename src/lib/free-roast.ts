import 'server-only';
import { createHmac } from 'node:crypto';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { freeAllowanceDay as budgetDay, FREE_REPLIES_PER_DAY } from './free-allowance';
import { browserCheck, networkIdentity } from './search/access';

// Initial answer plus two follow-ups, within the existing shared daily budget.
export const FREE_PROVIDER = 'openai';
export const FREE_MODEL = 'gpt-6.1-sol';
export const FREE_MAX_OUTPUT_TOKENS = 2500;
// gpt-6.1-sol: $2 input / $10 output per 1M tokens, checked 2026-10-29. Integer nanodollars per token.
const INPUT_RATE = 2000, OUTPUT_RATE = 10000;
export const FREE_DAILY_CAP = 5_000_000_000; // $5/day across all visitors
const MAX_VISITORS = 2000;
export const TOOL_ROASTS_PER_DAY = 5;

// `tools` counts the free App Store and paywall roasts (src/lib/roast), which share this daily cap.
type FreeLedger = { version: 1; day: string; spent: number; roasts: number; visitors: Record<string, number>; tools?: Record<string, number> };
export type FreeStore = {
  read: (path: string, signal: AbortSignal) => Promise<{ value: unknown; etag: string } | null>;
  write: (path: string, value: FreeLedger, etag: string | undefined, signal: AbortSignal) => Promise<boolean>;
};
export type FreeRoastResult = 'ok' | 'used' | 'unavailable';

export const freeRoastKey = () => process.env.SAUCE_FREE_ROAST_API_KEY || process.env.SAUCE_EMBEDDING_API_KEY;
export const freeRoastCost = (inputTokens: number) => inputTokens * INPUT_RATE + FREE_MAX_OUTPUT_TOKENS * OUTPUT_RATE;

const blobStore: FreeStore = {
  async read(path, signal) {
    const result = await get(path, { access: 'private', useCache: false, abortSignal: signal });
    if (!result) return null;
    if (result.statusCode !== 200 || result.blob.size > 300_000) throw new Error('Invalid free roast ledger');
    return { value: await new Response(result.stream).json(), etag: result.blob.etag };
  },
  async write(path, value, etag, signal) {
    try {
      await put(path, JSON.stringify(value), { access: 'private', addRandomSuffix: false,
        allowOverwrite: !!etag, ...(etag ? { ifMatch: etag } : {}), contentType: 'application/json', abortSignal: signal });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      throw error;
    }
  },
};

function visitorId(headers: Headers, day: string, secret = process.env.SAUCE_RETRIEVAL_SECRET): string | null {
  // Only Vercel's overwritten client-IP header is trusted in production.
  const ip = process.env.VERCEL === '1' ? networkIdentity(headers.get('x-vercel-forwarded-for') || '')
    : process.env.NODE_ENV !== 'production' ? 'local-development' : null;
  return ip && secret ? createHmac('sha256', secret).update(`${day}:free:${ip}`).digest('hex') : null;
}

function validLedger(value: unknown, day: string): value is FreeLedger {
  const x = value as FreeLedger | null;
  return !!x && x.version === 1 && x.day === day && Number.isSafeInteger(x.spent) && x.spent >= 0 && Number.isSafeInteger(x.roasts)
    && x.roasts >= 0 && !!x.visitors && typeof x.visitors === 'object' && !Array.isArray(x.visitors) && Object.keys(x.visitors).length <= MAX_VISITORS
    && Object.values(x.visitors).every(count => Number.isSafeInteger(count) && count >= 0 && count <= FREE_REPLIES_PER_DAY)
    && (x.tools === undefined || (!!x.tools && typeof x.tools === 'object' && !Array.isArray(x.tools) && Object.keys(x.tools).length <= MAX_VISITORS
      && Object.values(x.tools).every(count => Number.isSafeInteger(count) && count >= 0 && count <= TOOL_ROASTS_PER_DAY)));
}

/** Reserves the worst-case cost of one free reply. Bots, repeat visitors, storage errors and a spent cap all fail closed. */
export async function reserveFreeRoast(request: Request, inputTokens: number, store = blobStore, now = Date.now(), bots = browserCheck): Promise<FreeRoastResult> {
  if (!freeRoastKey() || !Number.isSafeInteger(inputTokens) || inputTokens <= 0 || inputTokens > 200_000) return 'unavailable';
  return reserve(request, freeRoastCost(inputTokens), 'visitors', FREE_REPLIES_PER_DAY, store, now, bots);
}

/**
 * Reserves one free App Store or paywall roast: its own per-visitor count, the same daily
 * dollar cap as the free chat reply. `cost` is the worst case in integer nanodollars.
 */
export async function reserveToolRoast(request: Request, cost: number, store = blobStore, now = Date.now(), bots = browserCheck): Promise<FreeRoastResult> {
  if (!Number.isSafeInteger(cost) || cost <= 0 || cost > FREE_DAILY_CAP / 10) return 'unavailable';
  // Local development without Blob storage has no ledger to write; production always has one.
  if (process.env.NODE_ENV === 'development' && !process.env.BLOB_READ_WRITE_TOKEN) return 'ok';
  return reserve(request, cost, 'tools', TOOL_ROASTS_PER_DAY, store, now, bots);
}

async function reserve(request: Request, cost: number, counter: 'visitors' | 'tools', limit: number, store: FreeStore, now: number, bots: typeof browserCheck): Promise<FreeRoastResult> {
  const day = budgetDay(now);
  const visitor = visitorId(request.headers, day);
  if (!visitor) return 'unavailable';
  try {
    const bot = await bots.verify();
    if (!bot.isHuman || bot.isBot || bot.isVerifiedBot || bot.bypassed) return 'unavailable';
    const path = `free-roast/v1/${day}.json`, signal = AbortSignal.timeout(6000);
    for (let attempt = 0; attempt < 4; attempt++) {
      const current = await store.read(path, signal);
      if (current && !validLedger(current.value, day)) return 'unavailable';
      const ledger: FreeLedger = current ? current.value as FreeLedger : { version: 1, day, spent: 0, roasts: 0, visitors: {} };
      const counts = ledger[counter] ?? {};
      if ((counts[visitor] || 0) >= limit) return 'used';
      if (ledger.spent + cost > FREE_DAILY_CAP || Object.keys(counts).length >= MAX_VISITORS) return 'unavailable';
      const next = { ...ledger, spent: ledger.spent + cost, roasts: ledger.roasts + 1, [counter]: { ...counts, [visitor]: (counts[visitor] || 0) + 1 } };
      if (await store.write(path, next, current?.etag, signal)) return 'ok';
    }
  } catch { /* fail closed */ }
  return 'unavailable';
}
