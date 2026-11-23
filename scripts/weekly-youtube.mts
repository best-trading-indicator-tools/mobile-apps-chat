// Weekly local collector, run on the owner's computer before the hosted founder refresh.
// YouTube turns away the hosted runner, so this saves the captions of new videos into
// content/research/youtube-captions/<Monday>.json for the hosted run to read. No paid call,
// no cookies, no login: public metadata and public caption tracks only.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { realPeople } from './research/evidence.mjs';
import { cycleAt, readGrokWeek, earlierGrokWeeks } from './research/grok-news.mjs';
import { canonical } from './research/sources.mjs';
import { CAPTION_DIR, MAX_CAPTION_CHARS, captionText, transcriptText, parseCaptionWeek, readCaptionHandoffs, type CaptionVideo } from './research/youtube-captions.mjs';

const exec = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));
const read = async <T,>(path: string) => JSON.parse(await readFile(resolve(root, path), 'utf8')) as T;
const PER_MENTOR = 10, CHANNEL_UPLOADS = 6, CHANNEL_MAX_AGE_DAYS = 60;
const watchUrl = (value: string) => {
  try {
    const url = canonical(value), u = new URL(url);
    return u.hostname === 'youtube.com' && u.pathname === '/watch' && /^[\w-]{11}$/.test(u.searchParams.get('v') || '') ? url : null;
  } catch { return null; }
};
const ytdlp = async (args: string[]) => JSON.parse((await exec('yt-dlp', ['--ignore-config', '--no-plugin-dirs', '--no-warnings', '--skip-download', '--socket-timeout', '20',
  '--use-extractors', 'youtube,youtube:tab', '--dump-single-json', ...args], { timeout: 120000, encoding: 'utf8', maxBuffer: 64_000_000 })).stdout);

type Person = { slug: string; name: string; profile?: { url?: string } };
type Track = { ext?: string; url?: string };
type Info = { id: string; title: string; description?: string; uploader?: string; uploader_id?: string; channel?: string; upload_date?: string; duration?: number;
  language?: string; live_status?: string; subtitles?: Record<string, Track[]>; automatic_captions?: Record<string, Track[]> };

const now = new Date(), week = cycleAt('knowledge', now);
const roster = realPeople(await read<Person[]>('content/roster.json'));
const saved = await readCaptionHandoffs(root);
const only = process.argv.find(a => a.startsWith('--founder='))?.slice(10);

// Candidates, most useful first: the mentor's own channel, this week's Grok links, then
// videos the hosted run could not read in earlier weeks (from the committed reports).
const candidates = new Map<string, string[]>(roster.map(p => [p.slug, []]));
const add = (slug: string, value: string) => { const url = watchUrl(value), list = candidates.get(slug); if (url && list && !list.includes(url)) list.push(url); };
const channelGaps: string[] = [], channelSlugs = new Set<string>();
for (const p of roster) {
  const channel = p.profile?.url && /^https:\/\/(www\.)?youtube\.com\/@[\w.-]+/.exec(p.profile.url)?.[0];
  if (!channel) continue;
  channelSlugs.add(p.slug);
  if (only && only !== p.slug) continue;
  try {
    const list = await ytdlp(['--flat-playlist', '--playlist-end', String(CHANNEL_UPLOADS), '--', `${channel}/videos`]) as { entries?: { id?: string }[] };
    for (const e of list.entries || []) if (e.id) add(p.slug, `https://www.youtube.com/watch?v=${e.id}`);
  } catch { channelGaps.push(p.slug); }
}
const channelUrls = new Set([...candidates.values()].flat());
for (const rows of [await readGrokWeek(week), ...(await earlierGrokWeeks(week)).reverse()]) for (const [slug, answer] of rows) for (const url of answer.urls) add(slug, url);
for (const f of (await readdir(resolve(root, 'content/research'))).filter(f => /^automated-knowledge-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse()) {
  const report = await read<{ people: { slug: string; checks: { url: string; outcome: string; mediaGap?: string }[] }[] }>(`content/research/${f}`);
  for (const p of report.people) for (const c of p.checks) if (c.outcome === 'unavailable' || c.mediaGap) add(p.slug, c.url);
}

// When YouTube refuses caption downloads from this computer (it can last hours), the transcript
// panel of the watch page still opens in the owner's browser. --list prints the videos to read
// there; --transcripts=<file> takes what was read: { "<video id>": ["panel line", ...] }.
const listOnly = process.argv.includes('--list'), transcriptFile = process.argv.find(a => a.startsWith('--transcripts='))?.slice(14);
const transcripts = transcriptFile ? JSON.parse(await readFile(resolve(transcriptFile), 'utf8')) as Record<string, unknown> : null;
const pending: { slug: string; url: string }[] = [];
const path = `${CAPTION_DIR}/${week}.json`, dryRun = process.argv.includes('--dry-run') || listOnly;
let existing: CaptionVideo[] = [];
try { existing = parseCaptionWeek(await read(path), week); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
const merged = () => [...existing.filter(v => !videos.some(n => n.slug === v.slug && n.url === v.url)), ...videos];
// Saved after every video: a rate limit or an interruption keeps what was already fetched,
// and the next run resumes with the videos still missing.
const persist = async () => {
  if (dryRun) return;
  parseCaptionWeek({ week, videos: merged() }, week); // Never write a file the hosted run would reject.
  await mkdir(resolve(root, CAPTION_DIR), { recursive: true });
  await writeFile(resolve(root, path), JSON.stringify({ week, videos: merged() }, null, 2) + '\n');
};
const sleep = (ms: number) => new Promise(done => setTimeout(done, ms));
// YouTube answers 429 after a burst of caption downloads: go slowly, wait once, then stop.
let rateLimited = false;
async function captions(url: string): Promise<unknown | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (response.ok) return response.json();
    if (response.status !== 429) return null;
    if (attempt === 0) await sleep(60000);
  }
  rateLimited = true; return null;
}

const videos: CaptionVideo[] = [], skipped: { slug: string; url: string; reason: string }[] = [];
// Mentors whose own channel is watched come first: their library depends on YouTube.
const order = [...roster].sort((a, b) => Number(channelSlugs.has(b.slug)) - Number(channelSlugs.has(a.slug)));
collect: for (const p of order) {
  if (only && only !== p.slug) continue;
  const library = await read<{ documents: { url: string; evidence: string }[] }>(`content/founders/${p.slug}/library.json`);
  const known = new Set(library.documents.filter(d => ['verified', 'curated'].includes(d.evidence)).map(d => { try { return canonical(d.url); } catch { return d.url; } }));
  const todo = (candidates.get(p.slug) || []).filter(url => !known.has(url) && !saved.some(v => v.slug === p.slug && v.url === url)).slice(0, PER_MENTOR);
  for (const url of todo) {
    const skip = (reason: string) => { skipped.push({ slug: p.slug, url, reason }); };
    let info: Info;
    try { info = await ytdlp(['--no-playlist', '--', url]) as Info; } catch { skip('metadata unavailable'); continue; }
    const published = /^\d{8}$/.test(info.upload_date || '') ? `${info.upload_date!.slice(0, 4)}-${info.upload_date!.slice(4, 6)}-${info.upload_date!.slice(6)}` : null;
    if (!published || !info.duration || info.duration < 60 || ['is_live', 'is_upcoming'].includes(info.live_status || '')) { skip('live, upcoming, undated or under one minute'); continue; }
    // A channel listing is a watch on new uploads, not an archive import.
    if (channelUrls.has(url) && (now.getTime() - Date.parse(published)) / 86_400_000 > CHANNEL_MAX_AGE_DAYS) continue;
    const lang = (info.language || 'en').split('-')[0];
    const manualKey = Object.keys(info.subtitles || {}).find(k => k !== 'live_chat' && k.split('-')[0] === lang);
    const tracks = manualKey ? info.subtitles![manualKey] : info.automatic_captions?.[`${lang}-orig`] || info.automatic_captions?.[lang];
    const track = tracks?.find(t => t.ext === 'json3' && t.url && new URL(t.url).hostname.endsWith('youtube.com'));
    if (!track?.url) { skip('no caption track in the video language'); continue; }
    if (listOnly) { pending.push({ slug: p.slug, url }); continue; }
    let text: string;
    if (transcripts) {
      if (!(info.id in transcripts)) { skip('transcript not read in the browser yet'); continue; }
      try { text = transcriptText(transcripts[info.id]); } catch { skip('browser transcript could not be read'); continue; }
    } else try {
      const body = await captions(track.url);
      if (rateLimited) break collect;
      if (!body) throw new Error('caption status');
      text = captionText(body);
    } catch { skip('caption track could not be read'); continue; }
    if (text.length < 200) { skip('captions too short'); continue; }
    if (text.length > MAX_CAPTION_CHARS) { skip('captions exceed the evidence limit; not silently truncated'); continue; }
    videos.push({ slug: p.slug, url, title: info.title.slice(0, 300), uploader: (info.uploader || info.channel || '').slice(0, 200), uploaderId: (info.uploader_id || '').slice(0, 200),
      publishedAt: published, durationSeconds: info.duration, language: info.language || lang, captionKind: transcripts ? 'transcript' : manualKey ? 'manual' : 'automatic',
      description: (info.description || '').slice(0, 8000), text, fetchedAt: now.toISOString() });
    await persist();
    if (transcripts) continue;
    // 29 downloads a few seconds apart got this computer blocked for hours (23 November 2026).
    await sleep(15000);
  }
}
// Checked videos no longer need their captions here; keep six weeks for late relaunches.
if (!dryRun) for (const f of (await readdir(resolve(root, CAPTION_DIR)).catch(() => [] as string[])).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))) {
  if ((Date.parse(week) - Date.parse(f.slice(0, 10))) / 86_400_000 > 42) await rm(resolve(root, CAPTION_DIR, f));
}
const byMentor: Record<string, number> = {};
for (const v of videos) byMentor[v.slug] = (byMentor[v.slug] || 0) + 1;
console.log(JSON.stringify({ week, file: videos.length ? path : null, saved: videos.length, byMentor, ...(listOnly ? { pending } : {}), skipped, channelsNotListed: channelGaps,
  ...(rateLimited ? { rateLimited: 'YouTube limited caption downloads; run again later to fetch the rest.' } : {}) }, null, 2));
if (rateLimited) process.exitCode = 2;
