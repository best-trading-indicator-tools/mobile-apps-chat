import { rejectCrossOrigin } from '@/lib/key-request';
import { smallJson } from '@/lib/small-json';
import { liveSocialLookup } from '@/lib/live-social-server';

export const maxDuration = 60;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

// Runs on Sauce's Monid key (free endpoints only), not the visitor's AI: it fetches public post data, no model call.
export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  let body: { question?: unknown; app?: { name?: unknown; category?: unknown } };
  try { body = await smallJson(request, 8000) as typeof body; } catch { return Response.json({ error: 'Invalid request.' }, { status: 400, headers }); }
  if (typeof body.question !== 'string' || !body.question.trim()) return Response.json({ error: 'Invalid request.' }, { status: 400, headers });
  const app = body.app && typeof body.app === 'object' ? {
    ...(typeof body.app.name === 'string' ? { name: body.app.name.slice(0, 100) } : {}),
    ...(typeof body.app.category === 'string' ? { category: body.app.category.slice(0, 100) } : {}),
  } : undefined;
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]);
  try { return Response.json({ social: await liveSocialLookup(body.question, app, signal) }, { headers }); }
  catch { return Response.json({ social: null }, { headers }); }
}
