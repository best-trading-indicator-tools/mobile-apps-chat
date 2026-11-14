// Adds every Mobile Takeaway issue listed on the public archive that is not yet in
// content/research/mobile-takeaway-daily.json. The first run backfills the whole
// archive; the weekday workflow then picks up each new issue. Free: public pages only.
//   node --import tsx scripts/ingest-mobile-takeaway.mts [--dry-run] [--max=N]
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ARCHIVE_URL, PUBLISHER, SITE, issueLinks, issueNotes, parseIssue, type DailyNote } from './research/mobile-takeaway.mjs';

export type DailyStore = {
  publisher: string; url: string; archive: string; policy: string; coverage: string;
  issues: { date: string; url: string; subject: string; checkedAt: string; notes: number }[];
  documents: DailyNote[];
};

const STORE = fileURLToPath(new URL('../content/research/mobile-takeaway-daily.json', import.meta.url));
const POLICY = 'Daily public issues of The Mobile Takeaway (themobiletakeaway.com), ingested automatically every weekday. Each video or podcast summary and each news item is one shared-knowledge note labeled curated: the newsletter’s condensation, attributed to the original speaker or publisher with the original link. The linked videos, episodes and articles were not reviewed by Sauce, so figures and quotes are unaudited claims. News notes are only offered for questions about recent developments and carry their issue date. Earlier persona-specific notes from the October 28, 2026 snapshot remain in content/research/mobile-takeaway.json.';

const today = new Date().toISOString().slice(0, 10);
const args = new Map(process.argv.slice(2).map(arg => { const [key, value] = arg.replace(/^--/, '').split('='); return [key, value ?? 'true']; }));
const dryRun = args.get('dry-run') === 'true';
const max = Number(args.get('max') || Infinity);

async function fetchText(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'user-agent': 'GimmeTheSauce knowledge reader (+https://gimmethesauce.com)', accept: 'text/html' }, signal: AbortSignal.timeout(20_000), redirect: 'follow' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (new URL(response.url).origin !== SITE) throw new Error(`Redirected off-site to ${response.url}`);
      const text = await response.text();
      if (text.length > 2_000_000) throw new Error('Response too large');
      return text;
    } catch (error) {
      if (attempt >= 3) throw new Error(`${url}: ${(error as Error).message}`);
      await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
    }
  }
}

function load(): DailyStore {
  if (existsSync(STORE)) return JSON.parse(readFileSync(STORE, 'utf8'));
  return { publisher: PUBLISHER, url: `${SITE}/`, archive: ARCHIVE_URL, policy: POLICY, coverage: '', issues: [], documents: [] };
}

const store = load();
const known = new Set(store.issues.map(issue => issue.url));
const links = issueLinks(await fetchText(ARCHIVE_URL));
if (!links.length) throw new Error('No issues found on the archive page; its layout may have changed.');
const missing = links.filter(url => !known.has(url)).slice(0, max);
const urls = new Set(store.documents.map(note => note.url));
const added: string[] = [];
for (const url of missing) {
  const issue = parseIssue(await fetchText(url), url);
  // An issue with no parsed item means the template changed: stop rather than record it as empty.
  if (!issue.news.length && !issue.media.length) throw new Error(`No items parsed from ${url}; update scripts/research/mobile-takeaway.mts.`);
  // The same original story sometimes reappears in a later issue; keep its first summary.
  const notes = issueNotes(issue, today).filter(note => !urls.has(note.url) && Boolean(urls.add(note.url)));
  store.documents.push(...notes);
  store.issues.push({ date: issue.date, url, subject: issue.subject, checkedAt: today, notes: notes.length });
  added.push(`${issue.date}: ${issue.media.length} video/podcast, ${issue.news.length} news → ${notes.length} notes`);
}
store.issues.sort((a, b) => a.date.localeCompare(b.date));
store.documents.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) || a.id.localeCompare(b.id));
store.policy = POLICY;
const first = store.issues[0]?.date, last = store.issues.at(-1)?.date;
store.coverage = `${store.issues.length} issues from ${first} to ${last}; ${store.documents.length} notes (${store.documents.filter(n => !n.activationScope).length} video/podcast summaries, ${store.documents.filter(n => n.activationScope).length} news items). Last archive check ${today}.`;

console.log(added.length ? added.join('\n') : 'No new issues.');
console.log(store.coverage);
if (!dryRun && added.length) writeFileSync(STORE, JSON.stringify(store, null, 1) + '\n');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${!dryRun && added.length > 0}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## The Mobile Takeaway\n\n${added.length ? added.map(line => `- ${line}`).join('\n') : 'No new issues.'}\n\n${store.coverage}\n`);
