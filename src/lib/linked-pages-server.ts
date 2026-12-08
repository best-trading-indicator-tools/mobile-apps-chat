import 'server-only';
import { MAX_LINKED_PAGE_CHARS, type LinkedPage } from './linked-pages';

// A shared Claude artifact page (claude.ai/artifact/<id>) is an empty shell that loads
// the artifact from its own frame host, <uuid>.frame.claudeusercontent.com. That host
// serves the current version under /_f/latest/ to anyone when the artifact is public and
// refuses private ones (403). Decks keep one HTML file per slide, listed in project/deck.json.

const FRAME_HOST = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.frame\.claudeusercontent\.com$/;
const MAX_HTML_BYTES = 3_000_000;
const MAX_SLIDES = 60;
const BROWSER = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36', Accept: 'text/html,application/json;q=0.9,*/*;q=0.8' };

type Fetch = typeof fetch;

async function readText(response: Response, signal: AbortSignal) {
  if (!response.body) return '';
  const reader = response.body.getReader(); const decoder = new TextDecoder(); let size = 0, text = '';
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength; if (size > MAX_HTML_BYTES) throw new Error('Page too large');
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally { await reader.cancel().catch(() => {}); }
}

async function get(url: string, signal: AbortSignal, request: Fetch) {
  const response = await request(url, { signal, redirect: 'manual', cache: 'no-store', headers: BROWSER });
  if (!response.ok) { await response.body?.cancel().catch(() => {}); return null; }
  return readText(response, signal);
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', hellip: '…', middot: '·', bull: '•', times: '×', euro: '€' };
const decode = (text: string) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
  if (code[0] === '#') { const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : Number(code.slice(1)); return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : all; }
  return ENTITIES[code.toLowerCase()] ?? all;
});

/** Visible text of an HTML document or fragment, keeping image captions and slide notes. */
export function htmlText(html: string) {
  const text = html
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<(script|style|svg|template|noscript|canvas)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<img\b[^>]*?\balt\s*=\s*("([^"]*)"|'([^']*)')[^>]*>/gi, (_all, _q, a, b) => (a ?? b)?.trim() ? ` [Image: ${a ?? b}] ` : ' ')
    .replace(/<aside\b[^>]*>/gi, '\nNotes: ')
    .replace(/<(br|hr)\b[^>]*>/gi, '\n')
    .replace(/<\/?(p|div|section|article|header|footer|li|ul|ol|tr|table|h[1-6]|aside|blockquote|pre|main|nav|figure|figcaption|dt|dd)\b[^>]*>/gi, '\n')
    .replace(/<\/?(td|th)\b[^>]*>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ');
  return decode(text).replace(/[ \t\f\v ]+/g, ' ').replace(/ *\n[ \n]*/g, '\n').trim();
}

const title = (html: string) => decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || '').trim();

/** Read a public Claude artifact as text, or null when it is private, deleted or unreachable. */
export async function readClaudeArtifact(url: string, signal: AbortSignal, request: Fetch = fetch): Promise<LinkedPage | null> {
  const shell = await get(url, signal, request);
  const host = shell && /data-frame-uchost="([^"]+)"/.exec(shell)?.[1];
  if (!host || !FRAME_HOST.test(host)) return null;
  const latest = await request(`https://${host}/_f/latest/`, { signal, redirect: 'manual', cache: 'no-store', headers: BROWSER });
  await latest.body?.cancel().catch(() => {});
  const location = latest.headers.get('location');
  const base = location && new URL(location, `https://${host}`);
  if (!base || base.host !== host || !/^\/_f\/[\w.-]+\/$/.test(base.pathname)) return null;

  let pageTitle = '', text = '';
  const deckJson = await get(new URL('project/deck.json', base).href, signal, request);
  if (deckJson) {
    const deck = JSON.parse(deckJson) as { title?: unknown; order?: unknown };
    const order = Array.isArray(deck.order) ? deck.order.filter((id): id is string => typeof id === 'string' && /^[\w-]{1,80}$/.test(id)).slice(0, MAX_SLIDES) : [];
    if (!order.length) return null;
    pageTitle = typeof deck.title === 'string' ? deck.title : '';
    const slides = await Promise.all(order.map(id => get(new URL(`project/slides/${id}.html`, base).href, signal, request).catch(() => null)));
    text = slides.map((slide, i) => slide ? `Slide ${i + 1}:\n${htmlText(slide)}` : '').filter(Boolean).join('\n\n');
  } else {
    const page = await get(base.href, signal, request);
    if (!page) return null;
    pageTitle = title(page); text = htmlText(page);
  }
  if (!text.trim()) return null;
  return { url, title: (pageTitle || 'Claude artifact').slice(0, 200),
    text: text.length > MAX_LINKED_PAGE_CHARS ? text.slice(0, MAX_LINKED_PAGE_CHARS - 40).trimEnd() + '\n[…page text cut for length]' : text };
}
