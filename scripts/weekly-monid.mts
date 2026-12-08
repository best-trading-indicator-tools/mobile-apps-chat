// Weekly Monid pass: asks Monid's free social endpoints for each mentor's latest original posts
// (X, YouTube, Instagram) and adds the new links to that mentor's answer in the weekly handoff
// (content/research/grok-news/<week>.json). Like Grok's links, they are candidates only: the hosted
// knowledge run reads and verifies every one before anything is published.
//
//   node --import tsx scripts/weekly-monid.mts            ask Monid, record, merge into the handoff
//   node --import tsx scripts/weekly-monid.mts --plan     print the calls it would make (no network)
//
// Needs MONID_API_KEY (env or .env.local, never committed). Only free endpoints run: every call
// carries maxCost 0, so Monid refuses anything that would charge the wallet. The free tier allows
// 50 calls an hour and 200 a day per workspace: on a rate limit the script saves its progress and
// stops with exit code 2; run it again later and it resumes.
import { existsSync, readFileSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { realPeople } from './research/evidence.mjs';
import { canonical } from './research/sources.mjs';
import { cycleAt, earlierGrokWeeks, readGrokWeek } from './research/grok-news.mjs';

type Person = { slug: string; name: string; handle?: string; profile?: { url?: string } };
type Post = { url?: string; postedAt?: string; text?: string | null; author?: { handle?: string } | string; views?: number; likes?: number };
type Found = { slug: string; checkedAt: string; since: string; calls: string[]; urls: string[]; gaps: string[] };
type Record = { week: string; source: 'monid'; founders: Found[] };

const root = new URL('../content/', import.meta.url);
const read = async (path: string) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const plan = process.argv.includes('--plan');
const now = new Date(), week = cycleAt('knowledge', now);
const MAX_PER_FOUNDER = 8;

function apiKey() {
  if (process.env.MONID_API_KEY) return process.env.MONID_API_KEY;
  const env = new URL('../.env.local', import.meta.url);
  if (existsSync(env)) {
    const line = readFileSync(env, 'utf8').split('\n').find(l => l.startsWith('MONID_API_KEY='));
    if (line) return line.slice('MONID_API_KEY='.length).trim().replace(/^['"]|['"]$/g, '');
  }
  throw new Error('MONID_API_KEY is missing (set it in the environment or in .env.local).');
}

class RateLimited extends Error {}

async function monid(endpoint: string, body: object): Promise<Post[] | null> {
  const res = await fetch('https://api.monid.ai/v1/run', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'sft', endpoint, input: { body }, maxCost: 0, tag: 'sauce-weekly-' + week }),
    signal: AbortSignal.timeout(120_000),
  });
  const data = await res.json().catch(() => ({})) as any;
  if (res.status === 429 || data?.errorCode === 'RATE_LIMITED' || data?.providerResponse?.httpStatus === 429) throw new RateLimited(endpoint);
  if (res.status === 401 || res.status === 403) throw new Error(`Monid refused the API key (HTTP ${res.status}).`);
  if (!res.ok) { console.error(`Monid ${endpoint}: HTTP ${res.status} ${data?.errorCode || ''}`.trim()); return null; }
  if (data.status === 'BLOCKED') throw new Error(`Monid blocked ${endpoint}: ${data.reason || 'workspace control'}`);
  const http = data.providerResponse?.httpStatus;
  if (http === 404) return [];                    // nothing found / unknown account
  if (data.status !== 'COMPLETED' || (http && http >= 400)) return null;
  const out = data.output;
  return Array.isArray(out) ? out : out?.posts || out?.videos || out?.reels || out?.items || [];
}

const authorOf = (p: Post) => (typeof p.author === 'string' ? p.author : p.author?.handle || '').replace(/^@/, '').toLowerCase();
const inWindow = (p: Post, since: Date) => !!p.postedAt && new Date(p.postedAt) >= since && new Date(p.postedAt) <= now;
const original = (p: Post) => !/^\s*(@\w|RT @)/.test(p.text || '');

const roster = realPeople(await read('roster.json') as Person[]);
const answers = await readGrokWeek(week);
const lastAsked = new Map<string, string>();
for (const rows of await earlierGrokWeeks(week)) for (const [slug, a] of rows) lastAsked.set(slug, a.askedAt);
const inbox = new Set<string>((await read('research/source-inbox.json')).sources.map((s: {url: string}) => safe(s.url)));
function safe(u: string) { try { return canonical(u); } catch { return u; } }

const recordFile = new URL(`research/handoffs/monid/${week}.json`, root);
const record: Record = existsSync(recordFile) ? JSON.parse(await readFile(recordFile, 'utf8')) : { week, source: 'monid', founders: [] };
const done = new Set(record.founders.map(f => f.slug));
const save = async () => {
  await mkdir(new URL('.', recordFile), { recursive: true });
  record.founders.sort((a, b) => a.slug.localeCompare(b.slug));
  await writeFile(recordFile, JSON.stringify(record, null, 2) + '\n');
};

const jobs = [];
for (const p of roster) {
  if (done.has(p.slug)) continue;
  const meta = await read(`founders/${p.slug}/meta.json`);
  const since = new Date(lastAsked.get(p.slug) || now);
  since.setUTCDate(since.getUTCDate() - (lastAsked.has(p.slug) ? 1 : 14));
  const calls: { endpoint: string; body: object; account: string }[] = [];
  if (p.handle && /^[A-Za-z0-9_]{1,15}$/.test(p.handle)) calls.push({ endpoint: '/free/x/search', body: { query: `from:${p.handle}`, limit: 20 }, account: p.handle });
  const channel = p.profile?.url && /^https:\/\/(www\.)?youtube\.com\/@[\w.-]+/.exec(p.profile.url)?.[0];
  if (channel) calls.push({ endpoint: '/free/youtube/channel-videos', body: { channel, limit: 10 }, account: '' });
  if (typeof meta.instagram === 'string') calls.push({ endpoint: '/free/instagram/reels', body: { handle: meta.instagram, limit: 12 }, account: meta.instagram });
  if (calls.length) jobs.push({ p, since, calls });
}

if (plan) {
  console.log(JSON.stringify({ week, pending: jobs.length, calls: jobs.reduce((n, j) => n + j.calls.length, 0), jobs: jobs.map(j => ({ slug: j.p.slug, since: j.since.toISOString().slice(0, 10), calls: j.calls.map(c => c.endpoint + ' ' + JSON.stringify(c.body)) })) }, null, 2));
  process.exit(0);
}

let stopped = false;
for (const { p, since, calls } of jobs) {
  const library = new Set<string>((await read(`founders/${p.slug}/library.json`)).documents.map((d: {url: string}) => safe(d.url)));
  const known = new Set([...(answers.get(p.slug)?.urls || [])]);
  const found: Found = { slug: p.slug, checkedAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'), since: since.toISOString().slice(0, 10), calls: [], urls: [], gaps: [] };
  const picked: Post[] = [];
  try {
    for (const c of calls) {
      const posts = await monid(c.endpoint, c.body);
      found.calls.push(c.endpoint);
      if (posts === null) { found.gaps.push(c.endpoint + ' failed'); continue; }
      picked.push(...posts.filter(x => x.url && inWindow(x, since) && original(x) && (!c.account || !authorOf(x) || authorOf(x) === c.account.toLowerCase())));
    }
  } catch (error) {
    if (error instanceof RateLimited) { console.error(`Monid free-tier limit reached at ${p.slug}; progress saved, run again later.`); stopped = true; break; }
    throw error;
  }
  picked.sort((a, b) => (b.views || b.likes || 0) - (a.views || a.likes || 0));
  for (const x of picked) {
    const u = safe(x.url!);
    if (library.has(u) || inbox.has(u) || known.has(u) || found.urls.includes(u)) continue;
    if (found.urls.length < MAX_PER_FOUNDER) found.urls.push(u);
  }
  record.founders.push(found);
  await save();
  console.error(`${p.slug}: ${found.urls.length} new link(s)${found.gaps.length ? ' (gaps: ' + found.gaps.join(', ') + ')' : ''}`);
}
await save();

// Add Monid's links to the mentors Grok has answered this week. A mentor Grok has not answered yet
// keeps its links here until it is; the next run of this script then merges them.
const handoff = new URL(`research/grok-news/${week}.json`, root);
if (existsSync(handoff)) {
  const data = JSON.parse(await readFile(handoff, 'utf8'));
  let added = 0;
  for (const a of data.answers as { slug: string; urls: string[] }[]) {
    const f = record.founders.find(x => x.slug === a.slug);
    if (!f) continue;
    const have = new Set(a.urls.map(safe));
    for (const u of f.urls) if (!have.has(u)) { a.urls.push(u); have.add(u); added++; }
  }
  await writeFile(handoff, JSON.stringify(data, null, 2) + '\n');
  await readGrokWeek(week); // validates the merged handoff
  console.error(`Merged ${added} Monid link(s) into ${week} handoff.`);
}
const waiting = record.founders.filter(f => f.urls.length && !answers.has(f.slug)).map(f => f.slug);
if (waiting.length) console.error(`Waiting for a Grok answer before merging: ${waiting.join(', ')}`);
if (stopped) process.exitCode = 2;
