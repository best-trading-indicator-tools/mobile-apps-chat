import type { HistoryMessage } from './chat-history';
import { cleanLinkedPages, readableLinks as linksIn, unreadableNote, type LinkedPage } from './linked-pages';
import { cleanLiveSocial, savedMonidKey, socialIntent, type LiveSocial } from './live-social';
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

/** Links in the latest user message that only a direct read can open (artifacts, shared AI chats). */
export function readableLinks(history: HistoryMessage[]) {
  const current = history.findLast(m => m.role === 'user');
  return current ? linksIn(current.content) : [];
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

export async function prepareWebLookup(history: HistoryMessage[], mode: WebMode, connection: WebConnection | null, signal: AbortSignal, request: typeof fetch = fetch, socialMode: WebMode = mode): Promise<WebLookup> {
  signal.throwIfAborted();
  const [searched, linked, social] = await Promise.all([
    searchLookup(history, mode, connection, signal, request),
    readLinkedPages(readableLinks(history), signal, request),
    socialMode === 'off' ? Promise.resolve(null) : liveSocial(history, signal, request),
  ]);
  signal.throwIfAborted();
  const lookup = social ? { ...searched, social } : searched;
  if (!linked.pages.length && !linked.failed.length) return lookup;
  const failedNote = unreadableNote(linked.failed);
  return { ...lookup, ...(linked.pages.length ? { pages: linked.pages } : {}),
    ...(failedNote ? { note: [lookup.note, failedNote].filter(Boolean).join(' ').slice(0, 300) } : {}) };
}

// Live TikTok/YouTube/X posts through Sauce's Monid key; only the question and the app's public name/category are sent.
async function liveSocial(history: HistoryMessage[], signal: AbortSignal, request: typeof fetch): Promise<LiveSocial | null> {
  const current = history.findLast(m => m.role === 'user');
  if (!current?.content.trim()) return null;
  const app = current.appContext ? { name: current.appContext.name, category: current.appContext.listings[0]?.category } : undefined;
  if (!socialIntent(current.content, app)) return null;
  try {
    const monidKey = savedMonidKey();
    const response = await request('/api/live-social', { method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', ...(monidKey ? { Authorization: `Bearer ${monidKey}` } : {}) }, body: JSON.stringify({ question: current.content.slice(0, 2000), ...(app ? { app } : {}) }) });
    if (!response.ok) return null;
    const body = await response.json() as { social?: unknown };
    return body.social ? cleanLiveSocial(body.social) || null : null;
  } catch { signal.throwIfAborted(); return null; }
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
