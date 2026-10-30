import { requestKey, rejectCrossOrigin } from '@/lib/key-request';
import { utilityModel } from "@/lib/utility-model";
import { PROVIDERS } from '@/lib/provider-catalog';
import { smallJson } from '@/lib/small-json';
import { isSearchProvider } from '@/lib/web-lookup';
import { cleanLookupQuestion, searchWeb } from '@/lib/web-search-server';

export const maxDuration = 120;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const apiKey = requestKey(request);
  if (!apiKey || apiKey.length > 512) return Response.json({ error: 'Connect a search provider key.' }, { status: 401, headers });
  let body, question;
  try { body = await smallJson(request, 24000); question = cleanLookupQuestion(body); }
  catch { return Response.json({ error: 'Invalid lookup request.' }, { status: 400, headers }); }
  const { provider, model, mode } = body;
  if (!isSearchProvider(provider) || typeof model !== 'string' || !PROVIDERS[provider].preferred.includes(model)
    || (mode !== 'auto' && mode !== 'always')) return Response.json({ error: 'Choose a supported search provider and model.' }, { status: 400, headers });
  const cancel = new AbortController();
  const signal = AbortSignal.any([request.signal, cancel.signal, AbortSignal.timeout(80_000)]);
  try {
    return Response.json(await searchWeb({ provider, model: utilityModel(provider, model), apiKey }, mode, question, signal), { headers });
  } catch {
    return Response.json({ status: 'error', provider, checkedAt: new Date().toISOString(), summary: '', sources: [],
      note: 'Web lookup could not finish. Answers use existing context; live information was not verified.',
    }, { status: request.signal.aborted ? 499 : 200, headers });
  } finally { cancel.abort(); }
}
