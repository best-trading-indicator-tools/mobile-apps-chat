import 'server-only';
import { linkKind, MAX_LINKED_PAGE_CHARS, type LinkedPage } from './linked-pages';

// Readers for links web search cannot open. A shared Claude artifact page (claude.ai/artifact/<id>) is an empty shell that loads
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

async function get(url: string, signal: AbortSignal, request: Fetch, init: RequestInit = {}) {
  const response = await request(url, { signal, redirect: 'manual', cache: 'no-store', ...init, headers: { ...BROWSER, ...init.headers as Record<string, string> } });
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
  return page(url, pageTitle || 'Claude artifact', text);
}

function page(url: string, title: string, text: string): LinkedPage | null {
  text = text.trim();
  if (!text) return null;
  // Long chats keep their opening (the brief) and their latest turns (where the decision is).
  if (text.length > MAX_LINKED_PAGE_CHARS) {
    const head = Math.floor(MAX_LINKED_PAGE_CHARS * 0.25), tail = MAX_LINKED_PAGE_CHARS - head - 60;
    text = `${text.slice(0, head).trimEnd()}\n\n[…middle of the page cut for length…]\n\n${text.slice(-tail).trimStart()}`;
  }
  return { url, title: title.replace(/\s+/g, ' ').trim().slice(0, 200), text };
}

type Turn = { who: string; text: string };
const transcript = (turns: Turn[]) => turns.filter(t => t.text.trim()).map(t => `${t.who}:\n${t.text.trim()}`).join('\n\n');

/** chatgpt.com/share/<id>: the public share API returns the conversation tree. */
export async function readChatGptShare(url: string, signal: AbortSignal, request: Fetch = fetch): Promise<LinkedPage | null> {
  const id = url.split('/share/')[1];
  const body = await get(`https://chatgpt.com/backend-api/share/${id}`, signal, request, { headers: { Accept: 'application/json' } });
  if (!body) return null;
  const data = JSON.parse(body) as { title?: string; mapping?: Record<string, { parent?: string | null; message?: ChatGptMessage | null }>; current_node?: string };
  const chain: ChatGptMessage[] = [];
  for (let node = data.current_node, hops = 0; node && data.mapping?.[node] && hops < 5000; node = data.mapping[node].parent ?? undefined, hops++) {
    const message = data.mapping[node].message; if (message) chain.push(message);
  }
  const turns = chain.reverse().flatMap(message => {
    const role = message.author?.role, content = message.content;
    if ((role !== 'user' && role !== 'assistant') || message.metadata?.is_visually_hidden_from_conversation) return [];
    if (content?.content_type !== 'text' && content?.content_type !== 'multimodal_text') return [];
    const text = (content.parts || []).map(part => typeof part === 'string' ? part : part && typeof part === 'object' ? '[Image]' : '').join('\n');
    return [{ who: role === 'user' ? 'User' : 'ChatGPT', text }];
  });
  return page(url, `ChatGPT shared chat · ${data.title || 'Untitled'}`, transcript(turns));
}
type ChatGptMessage = { author?: { role?: string }; content?: { content_type?: string; parts?: unknown[] }; metadata?: { is_visually_hidden_from_conversation?: boolean } };

/** grok.com/share/<id>: the public share-link API returns the turns. */
export async function readGrokShare(url: string, signal: AbortSignal, request: Fetch = fetch): Promise<LinkedPage | null> {
  const id = url.split('/share/')[1];
  const body = await get(`https://grok.com/rest/app-chat/share_links/${encodeURIComponent(id)}`, signal, request, { headers: { Accept: 'application/json' } });
  if (!body) return null;
  const data = JSON.parse(body) as { conversation?: { title?: string }; responses?: { sender?: string; message?: string }[] };
  const turns = (data.responses || []).map(r => ({ who: r.sender === 'human' ? 'User' : 'Grok', text: typeof r.message === 'string' ? r.message : '' }));
  return page(url, `Grok shared chat · ${data.conversation?.title || 'Untitled'}`, transcript(turns));
}

/** gemini.google.com/share/<id>: the page loads the chat through one public batchexecute call. */
export async function readGeminiShare(url: string, signal: AbortSignal, request: Fetch = fetch): Promise<LinkedPage | null> {
  const id = url.split('/share/')[1];
  if (!/^[0-9a-f]{8,32}$/.test(id)) return null;
  const body = await get(`https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=ujx1Bf&source-path=%2Fshare%2F${id}&hl=en&rt=c`, signal, request, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: new URLSearchParams({ 'f.req': JSON.stringify([[['ujx1Bf', JSON.stringify([null, id, [4]]), null, 'generic']]]) }).toString(),
  });
  const line = body?.split('\n').find(l => l.startsWith('[["wrb.fr","ujx1Bf"'));
  if (!line) return null;
  const payload = (JSON.parse(line) as unknown[][])[0]?.[2];
  if (typeof payload !== 'string') return null;
  const chat = (JSON.parse(payload) as unknown[])?.[0] as unknown[] | undefined;
  const at = (value: unknown, ...path: number[]) => path.reduce<unknown>((v, i) => Array.isArray(v) ? v[i] : undefined, value);
  const turns = (Array.isArray(chat?.[1]) ? chat[1] as unknown[] : []).flatMap(turn => {
    const asked = at(turn, 2, 0, 0), answered = at(turn, 3, 0, 0, 1, 0);
    return [{ who: 'User', text: typeof asked === 'string' ? asked : '' }, { who: 'Gemini', text: typeof answered === 'string' ? answered : '' }];
  });
  const title = at(chat, 2, 1);
  return page(url, `Gemini shared chat · ${typeof title === 'string' && title ? title : 'Untitled'}`, transcript(turns));
}

/** Read any supported link, or null when it is private, deleted, blocked or unreachable. */
export async function readLinkedPage(url: string, signal: AbortSignal, request: Fetch = fetch): Promise<LinkedPage | null> {
  switch (linkKind(url)) {
    case 'claude-artifact': return readClaudeArtifact(url, signal, request);
    case 'chatgpt-chat': return readChatGptShare(url, signal, request);
    case 'grok-chat': return readGrokShare(url, signal, request);
    case 'gemini-chat': return readGeminiShare(url, signal, request);
    // Shared Claude chats load from an API that answers only real browsers (a Cloudflare
    // challenge). Sauce does not try to get around it; the visitor is asked to paste the text.
    default: return null;
  }
}
