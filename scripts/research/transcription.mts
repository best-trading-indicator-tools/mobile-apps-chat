import OpenAI from 'openai';
import { createReadStream } from 'node:fs';
import { z } from 'zod';
import { digest, monthAt, reserve, settle, type Store } from './budget.mjs';
// One video whose upload failed earlier: its reservation stays, it is never retried,
// and the refresh reads the post text instead of stopping every other founder.
export class TranscriptionUnavailable extends Error {}

// Duration pricing, checked against the official model page before each run.
export const TRANSCRIPTION_MODEL = 'gpt-transcribe';
export const TRANSCRIPTION_MINUTE = 4_500_000; // nanodollars ($0.0045)
export const MAX_VIDEO_SECONDS = 1800;
export function transcriptionReservation(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > MAX_VIDEO_SECONDS) throw new Error('Unsupported audio duration');
  // Round UP to whole minutes, with padding for encoder/container rounding.
  return Math.ceil((seconds + 5) / 60) * TRANSCRIPTION_MINUTE;
}
export async function assertTranscriptionPrice(request = fetch) {
  const r = await request('https://developers.openai.com/api/docs/models/gpt-transcribe.md', { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('Official transcription pricing unavailable');
  const text = await r.text();
  if (!text.includes('Model ID: `gpt-transcribe`') || /Status:\s*Deprecated/i.test(text)
    || !/\| Price \| \$0\.0045 \| minute \|/.test(text)) throw new Error('Transcription pricing/model changed; review before spending');
}
type Response = { text: string; usage?: { type: string; seconds?: number }; _request_id?: string | null };
export function transcriptionCost(response: Response, seconds: number) {
  const maximum = transcriptionReservation(seconds), usage = response.usage;
  // Missing duration is not free: retain the full conservative reservation.
  if (!usage) return maximum;
  if (usage.type !== 'duration' || !Number.isFinite(usage.seconds) || usage.seconds! <= 0 || usage.seconds! > seconds + 5) {
    throw new Error('Unreconciled transcription usage; reservation retained');
  }
  const cost = Math.ceil(usage.seconds! / 60) * TRANSCRIPTION_MINUTE;
  if (cost > maximum) throw new Error('Transcription exceeded reservation');
  return cost;
}
const cachedSchema = z.object({ text: z.string().max(70000), month: z.string(), cost: z.number().int().nonnegative(),
  source: z.string(), audioHash: z.string(), seconds: z.number() });
export function createTranscriber(store: Store, send?: (file: string) => Promise<Response>) {
  // Only video transcription still uses OpenAI; create its client on first use.
  let client: OpenAI | undefined;
  const request = send || (async (file: string) => (client ??= new OpenAI({ apiKey: process.env.SAUCE_RESEARCH_API_KEY, maxRetries: 0, timeout: 180000 })).audio.transcriptions.create({
    file: createReadStream(file), model: TRANSCRIPTION_MODEL, response_format: 'json',
  }));
  return async (source: string, file: string, audioHash: string, seconds: number) => {
    const maximum = transcriptionReservation(seconds);
    // Cross-week and cross-founder reuse. No paid retries after ambiguous failures.
    const id = digest({ revision: 1, model: TRANSCRIPTION_MODEL, source, audioHash, seconds });
    const path = `research-transcripts/v1/${id}.json`, existing = await store.read(path);
    if (existing) {
      const cached = cachedSchema.parse(existing.value);
      if (cached.source !== source || cached.audioHash !== audioHash || cached.seconds !== seconds || cached.cost > maximum) throw new Error('Invalid transcript cache');
      await settle(store, id, cached.cost, cached.month);
      return cached.text;
    }
    const month = monthAt();
    try { await reserve(store, id, 'video-transcription', maximum, month); }
    catch (e) {
      if (e instanceof Error && /already reserved without a recoverable result|rejected earlier this cycle/.test(e.message)) throw new TranscriptionUnavailable('Transcription failed earlier; reservation retained; no automatic paid retry');
      throw e;
    }
    let response: Response;
    try { response = await request(file); }
    catch { throw new TranscriptionUnavailable('Transcription provider failed or timed out; reservation retained; no automatic paid retry'); }
    if (!await store.write(`research-receipts/v1/${id}.json`, { model: TRANSCRIPTION_MODEL, requestId: response._request_id,
      usage: response.usage || null, seconds, source, audioHash, estimate: 'Duration rounded up to whole minutes; missing usage retains full reservation.' })) throw new Error('Transcription receipt collision');
    const cost = transcriptionCost(response, seconds);
    const text = z.string().max(70000).parse(response.text).trim();
    if (!await store.write(path, { text, month, cost, source, audioHash, seconds })) throw new Error('Transcript checkpoint collision');
    await settle(store, id, cost, month);
    return text;
  };
}
