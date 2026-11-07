import { z } from 'zod';

/** Display-only external references. Never used for server-side fetching. */
export function publicMediaUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/\.$/, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !host.includes('.')
      || /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host) || /^[\d.]+$/.test(host) || host.includes(':')) return null;
    return url.href;
  } catch { return null; }
}

export type YoutubeReference = { id: string; url: string; start: number };
export function youtubeReference(value: unknown): YoutubeReference | null {
  const safe = publicMediaUrl(value);
  if (!safe) return null;
  const url = new URL(safe);
  const hosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com', 'youtu.be'];
  if (!hosts.includes(url.hostname)) return null;
  const id = url.hostname === 'youtu.be' ? /^\/([\w-]{11})\/?$/.exec(url.pathname)?.[1]
    : url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  if (!id || !/^[\w-]{11}$/.test(id)) return null;
  const time = url.searchParams.get('t') || url.searchParams.get('start') || /^#t=(.+)$/.exec(url.hash)?.[1] || '';
  const parts = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(time);
  const seconds = /^\d+$/.test(time) ? Number(time) : parts ? Number(parts[1] || 0) * 3600 + Number(parts[2] || 0) * 60 + Number(parts[3] || 0) : 0;
  const start = Number.isSafeInteger(seconds) && seconds >= 0 && seconds <= 86400 ? seconds : 0;
  return { id, start, url: `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}` };
}

export type XPostReference = { id: string; url: string; handle?: string };
export function xPostReference(value: unknown): XPostReference | null {
  const safe = publicMediaUrl(value);
  if (!safe) return null;
  const url = new URL(safe);
  if (!['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com', 'm.twitter.com'].includes(url.hostname)) return null;
  const match = /^\/(?:(\w{1,15})\/status|i\/(?:web\/)?status)\/([1-9]\d{0,19})(?:\/(?:photo|video)\/[1-4])?\/?$/.exec(url.pathname);
  if (!match) return null;
  const [, handle, id] = match;
  return { id, url: `https://x.com/${handle || 'i'}/status/${id}`, ...(handle ? { handle } : {}) };
}

const text = (max: number) => z.string().trim().min(1).max(max);
const common = { title: text(120), caption: text(300).optional() };
const flow = z.object({ type: z.literal('flow'), ...common,
  steps: z.array(z.object({ label: text(60), detail: text(160).optional(), icon: z.enum(['target', 'browser', 'cursor', 'message', 'spark', 'flag']).optional() }).strict()).min(2).max(6),
}).strict();
const bars = z.object({ type: z.literal('bars'), ...common, unit: text(24),
  basis: z.enum(['user', 'source', 'illustrative']), source: text(2048).optional(),
  items: z.array(z.object({ label: text(60), value: z.number().finite().min(0).max(1e12) }).strict()).min(2).max(8),
}).strict().refine(value => (!value.source || !!publicMediaUrl(value.source)) && (value.basis !== 'source' || !!value.source));
const visualSchema = z.discriminatedUnion('type', [flow, bars]);
export type ReplyVisualSpec = z.infer<typeof visualSchema>;
export function parseReplyVisual(raw: string): ReplyVisualSpec | null {
  if (raw.length > 6000) return null;
  try { const result = visualSchema.safeParse(JSON.parse(raw)); return result.success ? result.data : null; } catch { return null; }
}

// Format-independent principles also travel to MCP/skill hosts.
export const VISUAL_REPLY_GUIDANCE = `RELEVANT VISUALS
Use a visual when it makes this answer easier to understand: a flow for a sequence or funnel, a chart for a meaningful numerical comparison, a table for tradeoffs, or a relevant image/video reference. Give the reasoned advice the question needs, then use visuals to make a specific mechanism, comparison or example easier to grasp. The reader should understand the recommendation, why it fits and what to do next from the prose alone. Do not replace this explanation with a one-sentence caption. Short answers can stay text-only. Usually one visual is enough; combine a diagram and a source image when each explains something distinct. Do not decorate every reply, repeat the previous mentor's visual, or pad the answer.
Use only image, YouTube and X post URLs actually supplied by the user or present in the available research/web evidence. Never invent an image URL, video ID, post ID, thumbnail, screenshot, quote or timestamp. Link a relevant video or example post with a descriptive title; a mention without an exact source URL must stay text. A preview does not mean you watched the video. Images must illustrate the point, not be filler portraits. Attribute the source in the sentence discussing the example. Show the image or video on its own, without an added footer, title strip or credit band.
Chart values must come from the user's figures or a cited source. Clearly label any explicitly hypothetical worked example as illustrative; never invent measurements, imply causation or draw quantitative bars for unsupported guesses. Do not make image-generation calls or promise generated artwork unless the user's request and available tools support that.`;

export const WEBSITE_VISUAL_FORMAT = `WEBSITE VISUAL FORMAT
The website renders two optional native visuals from a fenced code block whose language is sauce-visual. Use valid JSON, no HTML, scripts or styling. Maximum two visual blocks per reply. Formats:
Flow: {"type":"flow","title":"Activation path","steps":[{"label":"First useful result","detail":"Help them complete one meaningful action."},{"label":"Return visit","detail":"Give them a reason to come back."}]}
Bar chart: {"type":"bars","title":"Illustrative funnel","unit":"people","basis":"illustrative","items":[{"label":"Visits","value":1000},{"label":"Trials","value":100},{"label":"Paid","value":20}],"caption":"Example numbers, not measured results."}
Flows take 2–6 steps (label, optional detail and optional icon: target, browser, cursor, message, spark or flag). Choose an icon only when it fits the step. Bar charts take 2–8 non-negative values in one unit. Set basis to user for user-supplied numbers, source for sourced figures (also include source with the exact HTTPS citation URL), or illustrative for an explicitly hypothetical example. Titles, labels and captions are plain text. Prefer a Markdown table when numbers are negative or units differ. Keep all essential conclusions in prose too.
Use ordinary Markdown image syntax ![descriptive caption](exact HTTPS image URL) for a known image reference. Known public HTTPS images display inline automatically after the reply finishes. Ordinary YouTube links become preview cards automatically. Cite X posts with exact Markdown source links. Every distinct post appears automatically in chat after the reply, loading near the viewport. Citations jump to these cards; do not suggest opening X. Available photos/video stay inline. Long posts may be truncated; private, deleted, restricted or blocked posts may be unavailable. External Instagram/TikTok playback is not guaranteed. Do not output embed HTML or claim displayed media was reviewed. Use these supported formats, not Mermaid, HTML iframes, ASCII art or raw SVG. If none fits, use clear prose or a Markdown table.`;
