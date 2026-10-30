import { describeError, isProvider, listModels } from "@/lib/providers";
import { issueSearchAccess } from '@/lib/search/access';
import { requestKey, rejectCrossOrigin } from '@/lib/key-request';
import { smallJson } from '@/lib/small-json';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

// Validates a user's key and returns the models it can use, most capable first.
export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const apiKey = requestKey(request);
  let provider: unknown;
  try {
    ({ provider } = await smallJson(request, 1024));
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400, headers });
  }
  if (!apiKey || apiKey.length > 512 || !isProvider(provider)) return Response.json({ error: "Bad request." }, { status: 400, headers });

  try {
    const models = await listModels(provider, apiKey, AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]));
    if (!models.length) return Response.json({ error: "No chat models found for this key." }, { status: 404, headers });
    return Response.json({ models, searchAccess: issueSearchAccess(provider, apiKey) }, { headers });
  } catch (err) {
    const { status, message } = describeError(err);
    return Response.json({ error: message }, { status, headers });
  }
}
