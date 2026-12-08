import type { HistoryMessage } from './chat-history';
import { artifactLinks, cleanLinkedPages, type LinkedPage } from './linked-pages';
import { cleanWebLookup, type LookupQuestion, type WebConnection, type WebLookup, type WebMode } from './web-lookup';

// Only recent user text and public product identifiers go to the search provider.
// Uploaded media, persona packs and owner-written app metrics/notes stay out.
export function lookupQuestion(history: HistoryMessage[]): LookupQuestion {
  const users = history.filter(m => m.role === 'user');
  const current = users.at(-1)!;
  return {
    question: current.content.slice(0, 12000),
    previousQuestions: users.slice(-3, -1).map(m => m.content.slice(0, 1500)),
    ...(current.appContext ? { app: { name: current.appContext.name,
      urls: current.appContext.listings.map(listing => listing.url).slice(0, 2),
    } } : {}),
  };
}

/** Links in the latest user message that only a direct read can open (shared Claude artifacts). */
export function readableLinks(history: HistoryMessage[]) {
  const current = history.findLast(m => m.role === 'user');
  return current ? artifactLinks(current.content) : [];
}

async function readLinkedPages(urls: string[], signal: AbortSignal, request: typeof fetch): Promise<{ pages: LinkedPage[]; failed: string[] }> {
  if (!urls.length) return { pages: [], failed: [] };
  try {
    const response = await request('/api/linked-pages', { method: 'POST', signal,
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ urls }) });
    if (!response.ok) throw new Error('Linked pages unavailable');
    const body = await response.json() as { pages?: unknown };
    const pages = cleanLinkedPages(body.pages) || [];
    return { pages, failed: urls.filter(url => !pages.some(page => page.url === url)) };
  } catch {
    signal.throwIfAborted();
    return { pages: [], failed: urls };
  }
}

export async function prepareWebLookup(history: HistoryMessage[], mode: WebMode, connection: WebConnection | null, signal: AbortSignal, request: typeof fetch = fetch): Promise<WebLookup> {
  signal.throwIfAborted();
  const [lookup, linked] = await Promise.all([
    searchLookup(history, mode, connection, signal, request),
    readLinkedPages(readableLinks(history), signal, request),
  ]);
  signal.throwIfAborted();
  if (!linked.pages.length && !linked.failed.length) return lookup;
  const failedNote = linked.failed.length ? `Couldn’t open ${linked.failed.length === 1 ? 'the linked Claude artifact' : 'some linked Claude artifacts'}: make sure it is shared publicly, or paste its text.` : '';
  return { ...lookup, ...(linked.pages.length ? { pages: linked.pages } : {}),
    ...(failedNote ? { note: [lookup.note, failedNote].filter(Boolean).join(' ').slice(0, 300) } : {}) };
}

async function searchLookup(history: HistoryMessage[], mode: WebMode, connection: WebConnection | null, signal: AbortSignal, request: typeof fetch): Promise<WebLookup> {
  signal.throwIfAborted();
  const base = { checkedAt: new Date().toISOString(), sources: [], summary: '' };
  if (mode === 'off') return { ...base, status: 'off' };
  if (!connection) return { ...base, status: 'unavailable', note: 'No search key connected. Connect OpenAI, Claude or Grok for web lookup. Answers use existing context.' };
  try {
    const response = await request('/api/web-lookup', { method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${connection.apiKey}` },
      body: JSON.stringify({ provider: connection.provider, model: connection.model, mode, ...lookupQuestion(history) }),
    });
    if (!response.ok) throw new Error('Lookup unavailable');
    const lookup = cleanWebLookup(await response.json());
    if (!lookup) throw new Error('Invalid lookup');
    signal.throwIfAborted();
    return lookup;
  } catch {
    signal.throwIfAborted();
    return { ...base, provider: connection.provider, status: 'error', note: 'Web lookup could not finish. Answers use existing context; live information was not verified.' };
  }
}
