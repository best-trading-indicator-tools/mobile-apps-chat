import { smallJson } from '@/lib/small-json';
import { cleanStoreSearchInput, type StoreSearchResponse } from '@/lib/store-search-types';
import { searchStoreApps } from '@/lib/store-search';

export const maxDuration = 25;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
// Small, transient cache of public store results only; no profiles, keys or chats.
const cache = new Map<string, { expires: number; result: StoreSearchResponse }>();

export async function POST(request: Request) {
  let input;
  try { input = cleanStoreSearchInput(await smallJson(request, 2000)); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Enter an app name.' }, { status: 400, headers }); }
  const key = JSON.stringify([input.query.toLowerCase(), input.country, input.store]);
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return Response.json(cached.result, { headers });
  try {
    const result = await searchStoreApps(input, request.signal);
    if (!result.unavailable.length) {
      if (cache.size >= 60) cache.delete(cache.keys().next().value!);
      cache.set(key, { result, expires: Date.now() + 5 * 60_000 });
    }
    return Response.json(result, { headers });
  } catch {
    return Response.json({ error: 'Store search could not finish. Try again or paste a store link.' }, { status: request.signal.aborted ? 499 : 502, headers });
  }
}
