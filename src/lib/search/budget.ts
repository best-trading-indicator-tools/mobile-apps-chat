import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

// Integer nanodollars avoid floating-point drift. This cap covers embeddings,
// including indexing and failed/uncertain requests, not hosting or chat replies.
export const MONTHLY_CAP = 10_000_000_000;
export const NANODOLLARS_PER_TOKEN = 20; // $0.02 / 1M tokens, re-checked 2026-12-03 on the official model page
export const PRICE_VALID_UNTIL = Date.parse('2027-01-01T00:00:00Z');
export const DAILY_QUERY_CAP = 500_000_000; // $0.50/day across all visitors
type ActorCount = { count: number; minute: number; minuteCount: number };
type AbuseLedger = { day: string; reserved: number; actors: Record<string, ActorCount> };
export type SearchActors = { key: string; ip: string };
export type Ledger = { version: 1; month: string; reserved: number; calls: number; minute: number; minuteCalls: number; abuse?: AbuseLedger };
export type BudgetStore = {
  read: (path: string, signal?: AbortSignal) => Promise<{ value: unknown; etag: string } | null>;
  write: (path: string, value: Ledger, etag?: string, signal?: AbortSignal) => Promise<boolean>;
};
export function budgetMonth(now: number): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit' }).formatToParts(now);
  return `${parts.find(p => p.type === 'year')!.value}-${parts.find(p => p.type === 'month')!.value}`;
}
export const ledgerPath = (now: number) => `search-budget/v1/${budgetMonth(now)}.json`;
export const budgetDay = (now: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
function validAbuse(value: AbuseLedger) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value.day) && Number.isSafeInteger(value.reserved) && value.reserved >= 0 && value.reserved <= DAILY_QUERY_CAP
    && value.actors && typeof value.actors === 'object' && !Array.isArray(value.actors) && Object.keys(value.actors).length <= 4000
    && Object.entries(value.actors).every(([id, counter]) => /^[ki]:[a-f0-9]{64}$/.test(id) && !!counter
      && [counter.count, counter.minute, counter.minuteCount].every(n => Number.isSafeInteger(n) && n >= 0));
}
export function validLedger(value: unknown, month: string): value is Ledger {
  const x = value as Ledger | null;
  return !!x && x.version === 1 && x.month === month && [x.reserved, x.calls, x.minute, x.minuteCalls].every(n => Number.isSafeInteger(n) && n >= 0) && x.reserved <= MONTHLY_CAP
    && (x.abuse === undefined || !!x.abuse && validAbuse(x.abuse));
}
export const blobBudgetStore: BudgetStore = {
  async read(path, signal = AbortSignal.timeout(6000)) {
    const result = await get(path, { access: 'private', useCache: false, abortSignal: signal });
    if (!result) return null;
    if (result.statusCode !== 200 || result.blob.size > 600_000) throw new Error('Invalid budget state');
    return { value: await new Response(result.stream).json(), etag: result.blob.etag };
  },
  async write(path, value, etag, signal = AbortSignal.timeout(6000)) {
    try {
      await put(path, JSON.stringify(value), { access: 'private', addRandomSuffix: false,
        allowOverwrite: !!etag, ...(etag ? { ifMatch: etag } : {}), contentType: 'application/json', abortSignal: signal });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      // A timeout may have committed the reservation. Never spend or retry an
      // ambiguous write. A concurrent first-create also safely falls back.
      throw error;
    }
  },
};
export async function reserveEmbeddingTokens(tokens: number, store = blobBudgetStore, now = Date.now(), actors?: SearchActors): Promise<boolean> {
  if (!Number.isSafeInteger(tokens) || tokens <= 0 || tokens > 100_000 || now >= PRICE_VALID_UNTIL) return false;
  if (actors && (!/^[a-f0-9]{64}$/.test(actors.key) || !/^[a-f0-9]{64}$/.test(actors.ip))) return false;
  const month = budgetMonth(now), minute = Math.floor(now / 60_000), path = ledgerPath(now);
  const signal = AbortSignal.timeout(6000);
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      signal.throwIfAborted();
      const current = await store.read(path, signal);
      if (current && !validLedger(current.value, month)) return false;
      const ledger: Ledger = current ? current.value as Ledger : { version: 1, month, reserved: 0, calls: 0, minute, minuteCalls: 0 };
      const minuteCalls = ledger.minute === minute ? ledger.minuteCalls : 0;
      const reserved = ledger.reserved + tokens * NANODOLLARS_PER_TOKEN;
      if (reserved > MONTHLY_CAP || minuteCalls >= 120) return false;
      let abuse = ledger.abuse;
      if (actors) {
        const day = budgetDay(now);
        abuse = abuse?.day === day ? { ...abuse, actors: { ...abuse.actors } } : { day, reserved: 0, actors: {} };
        if (abuse.reserved + tokens * NANODOLLARS_PER_TOKEN > DAILY_QUERY_CAP) return false;
        for (const [id, perMinute, perDay] of [[`k:${actors.key}`, 10, 200], [`i:${actors.ip}`, 30, 500]] as const) {
          const count = abuse.actors[id] || { count: 0, minute, minuteCount: 0 };
          const minuteCount = count.minute === minute ? count.minuteCount : 0;
          if (minuteCount >= perMinute || count.count >= perDay) return false;
          abuse.actors[id] = { count: count.count + 1, minute, minuteCount: minuteCount + 1 };
        }
        if (Object.keys(abuse.actors).length > 4000) return false; // Never evict active quotas to admit new identities.
        abuse.reserved += tokens * NANODOLLARS_PER_TOKEN;
      }
      if (await store.write(path, { ...ledger, ...(abuse ? { abuse } : {}), reserved, calls: ledger.calls + 1, minute, minuteCalls: minuteCalls + 1 }, current?.etag, signal)) return true;
    }
  } catch { /* Missing storage, corruption and uncertain writes all fail closed. */ }
  return false;
}
