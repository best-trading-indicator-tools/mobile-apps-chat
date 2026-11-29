import 'server-only';
import { rejectCrossOrigin, requestKey } from '../key-request';
import { supportsImages } from '../chat-types';
import { isProvider } from '../provider-catalog';
import { describeError } from '../providers';
import { DevicePrompt, OWN_AI_REQUIRED, type RoastRun } from './llm';
import type { RoastError, RoastResult } from './types';

const fail = (error: string, status: number, code?: string) => Response.json({ error, ...(code ? { code } : {}) }, { status, headers: { 'Cache-Control': 'no-store' } });
const MAX_DEVICE_OUTPUT = 60_000;

/**
 * Who runs this roast, from the request headers (see RoastRun). A visitor's key travels in the
 * Authorization header like the chat's and is used for this request only. Screenshot and video roasts
 * need a model that reads pictures; the page offers only compatible connections, and this re-checks it.
 */
export function roastRunFor(request: Request, body: Record<string, unknown>, needsImages: boolean): RoastRun | RoastError {
  const mode = request.headers.get('x-sauce-run');
  if (!mode) return OWN_AI_REQUIRED;
  if (mode === 'key') {
    const apiKey = requestKey(request), provider = request.headers.get('x-sauce-provider') ?? '', model = (request.headers.get('x-sauce-model') ?? '').trim();
    if (!apiKey || apiKey.length > 4096 || !isProvider(provider) || !model || model.length > 120) return { error: 'Add your API key and pick a model in Settings, then try again.', status: 400 };
    if (needsImages && !supportsImages(provider, model)) return { error: 'This roast reads pictures. Pick a vision model in Settings: Claude, GPT, Gemini, Grok or DeepSeek Flash.', status: 400 };
    return { mode: 'key', model: { provider, model, apiKey, input: 0, output: 0 } };
  }
  if (mode === 'device') {
    const out = body.deviceOutput;
    if (out !== undefined && (typeof out !== 'string' || !out.trim() || out.length > MAX_DEVICE_OUTPUT)) return { error: 'Your connected AI returned an empty or oversized answer. Try again.', status: 400 };
    return { mode: 'device', model: null, deviceOutput: out as string | undefined };
  }
  return { error: 'Invalid request.', status: 400 };
}

/** Images the browser already holds are sent back as references, so the device prompt stays small. */
function devicePayload(prompt: DevicePrompt, body: Record<string, unknown>) {
  const sent = ['images', 'images2'].flatMap(k => Array.isArray(body[k]) ? body[k] as { dataUrl?: unknown }[] : []).map(i => typeof i?.dataUrl === 'string' ? i.dataUrl : '');
  const images = prompt.payload.images.map(img => { const ref = sent.indexOf(img.dataUrl); return ref >= 0 ? { ref } : { mediaType: img.mediaType, dataUrl: img.dataUrl }; });
  return { devicePrompt: { system: prompt.payload.system, text: prompt.payload.text, images } };
}

/** Shared guard for the roast endpoints: same origin, JSON, bounded size, safe errors, and the run mode. */
export async function roastRoute(request: Request, maxBytes: number, run: (body: Record<string, unknown>, signal: AbortSignal, mode: RoastRun) => Promise<RoastResult | RoastError>, needsImages = true): Promise<Response> {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const tooLarge = 'Those screenshots are too large. Remove a few screens and try again.';
  if (Number(request.headers.get('content-length')) > maxBytes) return fail(tooLarge, 413);
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > maxBytes) return fail(tooLarge, 413);
    body = JSON.parse(text);
  } catch { return fail('Invalid request.', 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.', 400);
  const fields = body as Record<string, unknown>;
  const mode = roastRunFor(request, fields, needsImages);
  if ('error' in mode) return fail(mode.error, mode.status, mode.code);
  try {
    const result = await run(fields, request.signal, mode);
    if ('error' in result) return fail(result.error, result.status, result.code);
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof DevicePrompt) return Response.json(devicePayload(e, fields), { headers: { 'Cache-Control': 'no-store' } });
    if (request.signal.aborted) return fail('Request cancelled.', 499);
    const message = (e as Error).message || '';
    console.error('sauce_roast_failed', mode.mode, (e as Error).name, message.slice(0, 200));
    const userFacing = /^(Screenshot \d|Add at least|Up to \d|The model did not return JSON)/.test(message);
    // A visitor's own key fails with the provider's own reason (bad key, no credit, rate limit): say so.
    if (mode.mode === 'key' && !userFacing) { const d = describeError(e); return fail(d.message, d.status >= 500 ? 502 : d.status); }
    return fail(userFacing ? (message.startsWith('The model did not return JSON') ? 'Your AI did not return a usable answer. Try again.' : message) : 'The roast failed this time. Try again in a minute.', userFacing ? 400 : 502);
  }
}
