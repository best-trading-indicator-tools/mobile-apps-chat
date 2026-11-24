// Weekly local collector, run on the owner's computer before the hosted founder refresh.
// Instagram lists a profile's reels only to a signed-in viewer, so the latest reels of each
// persona whose meta.json names an Instagram account are read from his browser
// (scripts/research/instagram-profile-reels.js). This script checks each new reel's public
// metadata (date, account) and saves its link into content/research/instagram-reels/<Monday>.json
// for the hosted run, which reads the video itself. No paid call, no cookies, no login.
//   --list            the profile pages to open in the browser
//   --reels=<file>    { "<account>": ["<short code>", ...] } as read in the browser
//   --founder=<slug>  one persona only;  --dry-run  write nothing
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { realPeople } from './research/evidence.mjs';
import { cycleAt } from './research/grok-news.mjs';
import { INSTAGRAM_HANDLE, REEL_DIR, parseReelWeek, readReelHandoffs, reelCode, reelUrl, type InstagramReel } from './research/instagram-reels.mjs';

const exec = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));
const read = async <T,>(path: string) => JSON.parse(await readFile(resolve(root, path), 'utf8')) as T;
const PER_PERSONA = 6, MAX_AGE_DAYS = 60;
type Info = { webpage_url?: string; channel?: string; upload_date?: string; description?: string; formats?: { vcodec?: string }[] };

const now = new Date(), week = cycleAt('knowledge', now);
const only = process.argv.find(a => a.startsWith('--founder='))?.slice(10);
const people: { slug: string; account: string }[] = [];
for (const p of realPeople(await read<{ slug: string }[]>('content/roster.json'))) {
  const account = (await read<{ instagram?: unknown }>(`content/founders/${p.slug}/meta.json`)).instagram;
  if (account === undefined) continue;
  if (typeof account !== 'string' || !INSTAGRAM_HANDLE.test(account)) throw new Error(`${p.slug}: meta.json "instagram" must be an account name`);
  if (!only || only === p.slug) people.push({ slug: p.slug, account });
}
if (process.argv.includes('--list')) {
  console.log(JSON.stringify({ week, profiles: people.map(p => ({ ...p, page: `https://www.instagram.com/${p.account}/reels/` })) }, null, 2));
  process.exit(0);
}
const reelsFile = process.argv.find(a => a.startsWith('--reels='))?.slice(8);
if (!reelsFile) throw new Error('Pass --list, or --reels=<file> with the reels read in the browser');
const listed = JSON.parse(await readFile(resolve(reelsFile), 'utf8')) as Record<string, unknown>;

const saved = await readReelHandoffs(root), dryRun = process.argv.includes('--dry-run');
const path = `${REEL_DIR}/${week}.json`;
let existing: InstagramReel[] = [];
try { existing = parseReelWeek(await read(path), week); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
const reels: InstagramReel[] = [], skipped: { slug: string; code: string; reason: string }[] = [], notListed: string[] = [];
const merged = () => [...existing.filter(r => !reels.some(n => n.slug === r.slug && n.url === r.url)), ...reels];
const persist = async () => {
  if (dryRun) return;
  parseReelWeek({ week, reels: merged() }, week); // Never write a file the hosted run would reject.
  await mkdir(resolve(root, REEL_DIR), { recursive: true });
  await writeFile(resolve(root, path), JSON.stringify({ week, reels: merged() }, null, 2) + '\n');
};
const sleep = (ms: number) => new Promise(done => setTimeout(done, ms));

for (const p of people) {
  const codes = listed[p.account];
  if (!Array.isArray(codes)) { notListed.push(p.slug); continue; }
  const library = await read<{ documents: { url: string }[] }>(`content/founders/${p.slug}/library.json`);
  const known = new Set([...library.documents.map(d => reelCode(d.url)), ...saved.filter(r => r.slug === p.slug).map(r => reelCode(r.url))].filter(Boolean));
  let kept = 0;
  for (const code of codes) {
    if (kept >= PER_PERSONA) break;
    if (typeof code !== 'string' || !/^[\w-]{5,40}$/.test(code)) { skipped.push({ slug: p.slug, code: String(code), reason: 'not a reel code' }); continue; }
    if (known.has(code)) continue;
    const url = reelUrl(p.account, code), skip = (reason: string) => { skipped.push({ slug: p.slug, code, reason }); };
    let info: Info;
    try {
      info = JSON.parse((await exec('yt-dlp', ['--ignore-config', '--no-plugin-dirs', '--no-playlist', '--no-warnings', '--skip-download', '--socket-timeout', '20',
        '--use-extractors', 'Instagram', '--dump-single-json', '--', url], { timeout: 90000, encoding: 'utf8', maxBuffer: 16_000_000 })).stdout);
    } catch { skip('metadata unavailable'); continue; }
    finally { await sleep(3000); } // A gentle pace: one public request every few seconds.
    if (info.channel?.toLowerCase() !== p.account.toLowerCase()) { skip('posted by another account'); continue; }
    if (!info.formats?.some(f => f.vcodec !== 'none')) { skip('no video'); continue; }
    const published = /^\d{8}$/.test(info.upload_date || '') ? `${info.upload_date!.slice(0, 4)}-${info.upload_date!.slice(4, 6)}-${info.upload_date!.slice(6)}` : null;
    if (!published) { skip('undated'); continue; }
    // A watch on new reels, not an archive import: pinned older reels are dropped here.
    if ((now.getTime() - Date.parse(published)) / 86_400_000 > MAX_AGE_DAYS) continue;
    reels.push({ slug: p.slug, url, account: p.account, publishedAt: published, description: (info.description || '').slice(0, 8000), fetchedAt: now.toISOString() });
    kept++;
    await persist();
  }
}
// Checked reels no longer need their entry here; keep six weeks for late relaunches.
if (!dryRun) for (const f of (await readdir(resolve(root, REEL_DIR)).catch(() => [] as string[])).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))) {
  if ((Date.parse(week) - Date.parse(f.slice(0, 10))) / 86_400_000 > 42) await rm(resolve(root, REEL_DIR, f));
}
const byPersona: Record<string, number> = {};
for (const r of reels) byPersona[r.slug] = (byPersona[r.slug] || 0) + 1;
console.log(JSON.stringify({ week, file: reels.length ? path : null, saved: reels.length, byPersona, skipped, profilesNotRead: notListed }, null, 2));
