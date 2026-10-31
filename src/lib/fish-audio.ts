import 'server-only';
import { requestKey, rejectCrossOrigin } from './key-request';

export const VOICE_HEADERS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export class FishError extends Error { constructor(message: string, public status = 502) { super(message); } }
export function voiceError(error: unknown) {
  const status = error instanceof FishError ? error.status : 400;
  return Response.json({ error: error instanceof FishError ? error.message : 'The voice request could not be completed. Check the sample and try again.' }, { status, headers: VOICE_HEADERS });
}
export function voiceAuth(request: Request): string | Response {
  const rejected = rejectCrossOrigin(request); if (rejected) return rejected;
  const key = requestKey(request);
  if (!key || key.length > 512 || /[\r\n]/.test(key)) return Response.json({ error: 'Connect your own Fish Audio API key in call setup.' }, { status: 401, headers: VOICE_HEADERS });
  return key;
}
export async function fishFetch(path: string, apiKey: string, init: RequestInit = {}): Promise<Response> {
  if (!/^\/(?:v1\/tts|wallet\/self\/api-credit|model(?:\/[a-zA-Z0-9_-]{1,128})?)$/.test(path)) throw new FishError('Unsupported Fish Audio endpoint.', 400);
  let res: Response;
  try {
    res = await fetch(`https://api.fish.audio${path}`, { ...init, redirect: 'error', cache: 'no-store',
      headers: { ...Object.fromEntries(new Headers(init.headers)), Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.any([...(init.signal ? [init.signal] : []), AbortSignal.timeout(90_000)]) });
  } catch { throw new FishError(init.signal?.aborted ? 'Voice request cancelled.' : 'Fish Audio could not be reached. Try again.', init.signal?.aborted ? 499 : 502); }
  if (!res.ok) {
    await res.body?.cancel();
    const message = res.status === 401 || res.status === 403 ? 'Fish Audio rejected this key or access to this voice. Reconnect your key or choose a voice in your account.'
      : res.status === 402 ? 'Your Fish Audio account needs API credit for this request. Select the free speech model or add credit.'
      : res.status === 404 ? 'This Fish voice was not found. Choose another voice or clone a new sample.'
      : res.status === 429 ? 'Fish Audio is busy or your account has reached its request limit. Try again shortly.'
      : 'Fish Audio could not process this request. Check the voice sample or try again.';
    throw new FishError(message, [401, 402, 403, 404, 429].includes(res.status) ? res.status : 502);
  }
  return res;
}

export async function boundedForm(request: Request, max: number): Promise<FormData> {
  if (!request.body || Number(request.headers.get('content-length')) > max) throw new FishError('The voice sample is too large.', 413);
  const reader = request.body.getReader(), chunks: Uint8Array[] = []; let size = 0;
  try {
    while (true) { const { value, done } = await reader.read(); if (done) break; size += value.length; if (size > max) throw new FishError('The voice sample is too large.', 413); chunks.push(value); }
  } finally { await reader.cancel().catch(() => {}); }
  return new Response(Buffer.concat(chunks), { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData();
}
