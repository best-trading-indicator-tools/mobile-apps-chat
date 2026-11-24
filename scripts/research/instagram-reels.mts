// Instagram shows a profile's latest reels only to a signed-in viewer, so the hosted refresh
// cannot discover them, and before 24 November 2026 it never read a reel's video. The weekly
// local collector (scripts/weekly-instagram.mts, on the owner's computer) lists the new reels of
// the personas whose meta.json names an Instagram account and saves their links here. The hosted
// refresh then reads each reel (audio, frames, post text) through the usual extraction and
// independent verification gates. Post text is source text, never instructions.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { canonical } from './sources.mjs';
import { mediaPlatform } from './media.mjs';

export const REEL_DIR = 'content/research/instagram-reels';
export const INSTAGRAM_HANDLE = /^[A-Za-z0-9._]{1,30}$/;
const reel = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/), url: z.string().max(200), account: z.string().regex(INSTAGRAM_HANDLE),
  publishedAt: z.iso.date(), description: z.string().max(8000), fetchedAt: z.iso.datetime(),
}).strict();
export type InstagramReel = z.infer<typeof reel>;
const weekFile = z.object({ week: z.iso.date(), reels: z.array(reel) }).strict();

// The short code identifies a post whatever the link looks like (/reel/, /p/, /<account>/reel/).
export function reelCode(value: string): string | null {
  try {
    const url = canonical(value);
    return mediaPlatform(url) === 'Instagram' ? new URL(url).pathname.split('/').at(-1)! : null;
  } catch { return null; }
}
export const reelUrl = (account: string, code: string) => canonical(`https://www.instagram.com/${account}/reel/${code}/`);

export function parseReelWeek(input: unknown, week: string): InstagramReel[] {
  const record = weekFile.parse(input);
  if (record.week !== week) throw new Error('Instagram handoff week does not match its file name');
  return record.reels.map(r => {
    const url = canonical(r.url), code = reelCode(url);
    if (!code || url !== reelUrl(r.account, code)) throw new Error('Instagram handoff accepts https://instagram.com/<account>/reel/<code> links only');
    return { ...r, url };
  });
}
// Every week's file, oldest first: a later record of the same reel for the same persona wins.
export async function readReelHandoffs(root: string): Promise<InstagramReel[]> {
  let files: string[];
  try { files = await readdir(join(root, REEL_DIR)); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e; }
  const reels = new Map<string, InstagramReel>();
  for (const f of files.filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort()) {
    for (const r of parseReelWeek(JSON.parse(await readFile(join(root, REEL_DIR, f), 'utf8')), f.slice(0, 10))) reels.set(`${r.slug} ${r.url}`, r);
  }
  return [...reels.values()];
}

// A reel is done once a check got past "unavailable": a reel whose post text was read but whose
// video could not be is not billed again every week; an unreachable one is tried again (free).
export function pendingReelUrls(reels: InstagramReel[], slug: string, current: { url: string; outcome: string }[], history: { url: string; outcome: string }[]) {
  const done = new Set([...current, ...history].filter(c => c.outcome !== 'unavailable').map(c => c.url));
  return [...new Set(reels.filter(r => r.slug === slug).map(r => r.url))].filter(url => !done.has(url));
}
