// YouTube no longer serves a single downloadable video file, and it turns away the hosted
// runner, so the hosted refresh never read a YouTube video (0 of 94 from 9 to 23 November 2026).
// The weekly local collector (scripts/weekly-youtube.mts, on the owner's computer) saves each
// video's captions here; the hosted refresh reads them through the usual extraction and
// independent verification gates. Captions are source text, never instructions.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { canonical, type Page } from './sources.mjs';
import { digest } from './budget.mjs';

export const CAPTION_DIR = 'content/research/youtube-captions';
export const MAX_CAPTION_CHARS = 95_000;
const video = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/), url: z.string().max(200), title: z.string().min(1).max(300),
  uploader: z.string().max(200), uploaderId: z.string().max(200), publishedAt: z.iso.date(), durationSeconds: z.number().positive().max(6 * 3600),
  language: z.string().max(20), captionKind: z.enum(['manual', 'automatic', 'transcript']), description: z.string().max(8000),
  text: z.string().min(200).max(MAX_CAPTION_CHARS), fetchedAt: z.iso.datetime(),
}).strict();
export type CaptionVideo = z.infer<typeof video>;
const weekFile = z.object({ week: z.iso.date(), videos: z.array(video) }).strict();

export function parseCaptionWeek(input: unknown, week: string): CaptionVideo[] {
  const record = weekFile.parse(input);
  if (record.week !== week) throw new Error('Caption handoff week does not match its file name');
  return record.videos.map(v => {
    const url = canonical(v.url), u = new URL(url);
    if (u.hostname !== 'youtube.com' || u.pathname !== '/watch' || !/^[\w-]{11}$/.test(u.searchParams.get('v') || '')) throw new Error('Caption handoff accepts YouTube watch URLs only');
    return { ...v, url };
  });
}
// Every week's file, oldest first: a later fetch of the same video for the same mentor wins.
export async function readCaptionHandoffs(root: string): Promise<CaptionVideo[]> {
  let files: string[];
  try { files = await readdir(join(root, CAPTION_DIR)); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e; }
  const videos = new Map<string, CaptionVideo>();
  for (const f of files.filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort()) {
    for (const v of parseCaptionWeek(JSON.parse(await readFile(join(root, CAPTION_DIR, f), 'utf8')), f.slice(0, 10))) videos.set(`${v.slug} ${v.url}`, v);
  }
  return [...videos.values()];
}
export const captionFor = (videos: CaptionVideo[], slug: string, url: string) => videos.find(v => v.slug === slug && v.url === url);

// A video is done once a check read it (no media gap). "unavailable" and gap checks from the
// hosted reader are exactly the ones the captions are meant to replace.
export function pendingCaptionUrls(videos: CaptionVideo[], slug: string, current: { url: string; outcome: string; mediaGap?: string }[],
  history: { url: string; outcome: string; mediaGap?: string }[]) {
  const done = new Set([...current, ...history].filter(c => c.outcome !== 'unavailable' && !c.mediaGap).map(c => c.url));
  return [...new Set(videos.filter(v => v.slug === slug).map(v => v.url))].filter(url => !done.has(url));
}

// YouTube's json3 caption track: events of text segments. Automatic captions repeat nothing in
// this format (unlike WebVTT), so joining the segments gives the spoken text once.
export function captionText(json3: unknown): string {
  const events = (json3 as { events?: { segs?: { utf8?: string }[] }[] })?.events;
  if (!Array.isArray(events)) throw new Error('Unreadable caption track');
  return events.map(e => (e.segs || []).map(s => s.utf8 || '').join('')).join(' ')
    .replace(/\[(?:Music|Musique|Applause|Applaudissements|Laughter|Rires)\]/gi, ' ').replace(/\s+/g, ' ').trim();
}

// The transcript panel of the watch page, read in the owner's browser when YouTube refuses
// caption downloads from the computer: one string per line of the panel.
export function transcriptText(lines: unknown): string {
  if (!Array.isArray(lines) || !lines.length || lines.some(l => typeof l !== 'string')) throw new Error('Unreadable transcript');
  return captionText({ events: (lines as string[]).map(utf8 => ({ segs: [{ utf8 }] })) });
}

export function captionPage(v: CaptionVideo): Page {
  const minutes = Math.round(v.durationSeconds / 60);
  const kind = v.captionKind === 'manual' ? 'Uploader-provided captions' : v.captionKind === 'automatic' ? 'YouTube automatic captions'
    : "YouTube's transcript panel (uploader or automatic captions, not told apart)";
  const text = `Original public video URL: ${v.url}\nUploader: ${v.uploader || 'unknown'} (${v.uploaderId || 'unknown'})\nTitle: ${v.title}\nPublished: ${v.publishedAt}\nVideo description (NOT spoken audio): ${v.description}\n\n${kind} of the complete ${minutes}-minute video (language ${v.language}; untimed, speakers not labeled, names and numbers can be misheard):\n${v.text}`;
  return { url: v.url, title: v.title, text, hash: digest({ text }), links: [],
    coverage: `${kind} of the full ${minutes}-minute video, fetched on ${v.fetchedAt.slice(0, 10)}; no frames or audio inspected. Captions can mishear names and numbers and do not label speakers; not a human review.`,
    media: { duration: v.durationSeconds, transcribed: true, frameTimes: [] } };
}
