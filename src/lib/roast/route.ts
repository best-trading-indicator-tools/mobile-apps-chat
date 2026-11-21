import 'server-only';
import { rejectCrossOrigin } from '../key-request';
import type { RoastError, RoastResult } from './types';

const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

/** Shared guard for the free roast endpoints: same origin, JSON, bounded size, safe errors. */
export async function roastRoute(request: Request, maxBytes: number, run: (body: Record<string, unknown>, signal: AbortSignal) => Promise<RoastResult | RoastError>): Promise<Response> {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  if (Number(request.headers.get('content-length')) > maxBytes) return fail('Those screenshots are too large. Use up to five images under 450 KB each.', 413);
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > maxBytes) return fail('Those screenshots are too large. Use up to five images under 450 KB each.', 413);
    body = JSON.parse(text);
  } catch { return fail('Invalid request.', 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.', 400);
  try {
    const result = await run(body as Record<string, unknown>, request.signal);
    if ('error' in result) return fail(result.error, result.status);
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (request.signal.aborted) return fail('Request cancelled.', 499);
    const message = (e as Error).message || '';
    console.error('sauce_roast_failed', (e as Error).name, message.slice(0, 200));
    const userFacing = /^(Screenshot \d|Add at least|Up to \d)/.test(message);
    return fail(userFacing ? message : 'The roast failed this time. Try again in a minute.', userFacing ? 400 : 502);
  }
}
