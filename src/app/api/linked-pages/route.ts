import { rejectCrossOrigin } from '@/lib/key-request';
import { smallJson } from '@/lib/small-json';
import { readableLinks, type LinkedPage } from '@/lib/linked-pages';
import { readLinkedPage } from '@/lib/linked-pages-server';

export const maxDuration = 30;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

// Reads public pages the visitor pasted that web search cannot see. No model call and no key.
export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  let urls: string[];
  try {
    const body = await smallJson(request, 2048);
    urls = Array.isArray(body.urls) ? body.urls.filter((u: unknown): u is string => typeof u === 'string').flatMap(readableLinks) : [];
  } catch { return Response.json({ error: 'Invalid request.' }, { status: 400, headers }); }
  urls = [...new Set(urls)].slice(0, 2);
  if (!urls.length) return Response.json({ error: 'Send a public Claude artifact or a shared ChatGPT, Gemini or Grok chat link.' }, { status: 400, headers });
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]);
  const results = await Promise.all(urls.map(url => readLinkedPage(url, signal).catch(() => null)));
  const pages = results.filter((page): page is LinkedPage => !!page);
  return Response.json({ pages, failed: urls.filter((_, i) => !results[i]) }, { headers });
}
