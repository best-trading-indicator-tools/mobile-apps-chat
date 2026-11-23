import { getEncoding } from 'js-tiktoken';
import { reserveEmbeddingTokens } from './budget';

export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 512;
let tokenizer: ReturnType<typeof getEncoding> | undefined;
export function embeddingTokens(text: string) {
  tokenizer ??= getEncoding('cl100k_base');
  return tokenizer.encode(text, [], []);
}
export function validVector(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === EMBEDDING_DIMENSIONS && value.every(n => typeof n === 'number' && Number.isFinite(n))
    && value.some(n => n !== 0);
}
// Why the last embed() returned null: a short code only (never keys, text or questions),
// so a failed index run says whether the budget, credentials or provider stopped it.
let lastEmbedFailure: string | null = null;
// A function, not an exported variable: an .mts script importing this CommonJS-compiled module
// would otherwise keep the value from import time.
export const embedFailure = () => lastEmbedFailure;
const fail = (reason: string) => { lastEmbedFailure = reason; return null; };
// Scripts (.mts) import this file through CommonJS interop, where a named `let` export is a
// copy taken at import time and stays null. Read the code through this function instead.
export const embedFailure = () => lastEmbedFailure;
export async function embed(inputs: number[][], options: { key?: string; signal?: AbortSignal; reserve?: (tokens: number) => Promise<boolean>; request?: typeof fetch } = {}): Promise<number[][] | null> {
  const key = options.key || process.env.SAUCE_EMBEDDING_API_KEY;
  if (!key) return fail('missing-key');
  if (!inputs.length || inputs.length > 64 || inputs.some(x => !x.length || x.length > 8191 || x.some(t => !Number.isSafeInteger(t) || t < 0))) return fail('invalid-input');
  const tokens = inputs.reduce((n, x) => n + x.length, 0);
  options.signal?.throwIfAborted();
  if (!await (options.reserve || reserveEmbeddingTokens)(tokens)) return fail('budget-reservation-refused');
  // Exactly these token IDs are billed. One attempt only, no SDK auto-retries.
  // Reservations are never refunded after an uncertain outcome.
  try {
    const signal = options.signal ? AbortSignal.any([options.signal, AbortSignal.timeout(12_000)]) : AbortSignal.timeout(12_000);
    const response = await (options.request || fetch)('https://api.openai.com/v1/embeddings', {
      method: 'POST', signal, cache: 'no-store', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: EMBEDDING_MODEL, dimensions: EMBEDDING_DIMENSIONS, encoding_format: 'float', input: inputs }),
    });
    if (!response.ok) {
      const code = await response.json().then((b: { error?: { code?: unknown; type?: unknown } }) => String(b?.error?.code || b?.error?.type || ''), () => '');
      return fail(`http-${response.status}${/^[a-z_]{1,40}$/.test(code) ? `-${code}` : ''}`);
    }
    const data = await response.json();
    if (data.model !== EMBEDDING_MODEL || data.usage?.total_tokens !== tokens || !Array.isArray(data.data) || data.data.length !== inputs.length) return fail('unexpected-response');
    const rows = data.data.slice().sort((a: { index: number }, b: { index: number }) => a.index - b.index);
    if (rows.some((r: { index: number; embedding: unknown }, i: number) => r.index !== i || !validVector(r.embedding))) return fail('invalid-vector');
    lastEmbedFailure = null;
    return rows.map((r: { embedding: number[] }) => r.embedding);
  } catch { return fail('network-or-timeout'); }
}
