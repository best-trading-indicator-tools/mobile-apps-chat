import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

// Integer nanodollars avoid floating-point drift. This cap covers embeddings,
// including indexing and failed/uncertain requests, not hosting or chat replies.
export const MONTHLY_CAP = 10_000_000_000;
export const NANODOLLARS_PER_TOKEN = 20; // $0.02 / 1M tokens, checked 2026-10-29
export const PRICE_VALID_UNTIL = Date.parse('2026-12-01T00:00:00Z');
export type Ledger = { version: 1; month: string; reserved: number; calls: number; minute: number; minuteCalls: number };
export type BudgetStore = {
  read: (path: string, signal?: AbortSignal) => Promise<{ value: unknown; etag: string } | null>;
  write: (path: string, value: Ledger, etag?: string, signal?: AbortSignal) => Promise<boolean>;
};
export function budgetMonth(now: number): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit' }).formatToParts(now);
  return `${parts.find(p => p.type === 'year')!.value}-${parts.find(p => p.type === 'month')!.value}`;
}
export const ledgerPath = (now: number) => `search-budget/v1/${budgetMonth(now)}.json`;
export function validLedger(value: unknown, month: string): value is Ledger {
  const x = value as Ledger | null;
  return !!x && x.version === 1 && x.month === month && [x.reserved, x.calls, x.minute, x.minuteCalls].every(n => Number.isSafeInteger(n) && n >= 0) && x.reserved <= MONTHLY_CAP;
}
export const blobBudgetStore: BudgetStore = {
  async read(path, signal = AbortSignal.timeout(6000)) {
    const result = await get(path, { access: 'private', useCache: false, abortSignal: signal });
    if (!result) return null;
    if (result.statusCode !== 200 || result.blob.size > 4096) throw new Error('Invalid budget state');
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
export async function reserveEmbeddingTokens(tokens: number, store = blobBudgetStore, now = Date.now()): Promise<boolean> {
  if (!Number.isSafeInteger(tokens) || tokens <= 0 || tokens > 100_000 || now >= PRICE_VALID_UNTIL) return false;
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
      if (await store.write(path, { ...ledger, reserved, calls: ledger.calls + 1, minute, minuteCalls: minuteCalls + 1 }, current?.etag, signal)) return true;
    }
  } catch { /* Missing storage, corruption and uncertain writes all fail closed. */ }
  return false;
}
