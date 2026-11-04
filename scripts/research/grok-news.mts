// Grok supplies candidate links. Only the existing independent source checks can publish them.
import { readFile, readdir } from 'node:fs/promises';
import { z } from 'zod';
import { canonical } from './sources.mjs';

export function cycleAt(mode: string, date = new Date()) {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  if (mode === 'revenue') return day.slice(0, 7);
  const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}

const answer = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  askedAt: z.iso.datetime(),
  urls: z.array(z.string().max(2048)),
}).strict();
export type GrokAnswer = z.infer<typeof answer>;
export function parseGrokWeek(input: unknown, week: string, now = new Date()) {
  const record = z.object({ week: z.literal(week), answers: z.array(answer) }).strict().parse(input);
  const answers = new Map<string, GrokAnswer>();
  for (const row of record.answers) {
    const asked = new Date(row.askedAt);
    if (asked > now || cycleAt('knowledge', asked) !== week || answers.has(row.slug)) {
      throw new Error('Invalid or duplicate Grok answer for ' + row.slug);
    }
    const urls = [...new Set(row.urls.map(url => {
      const source = canonical(url);
      if (/(^|\.)(grok\.com|x\.ai)$/.test(new URL(source).hostname) && /\/(c|share|chat)\//.test(new URL(source).pathname)) {
        throw new Error('Use public source URLs, not private Grok chats.');
      }
      return source;
    }))];
    answers.set(row.slug, { ...row, urls });
  }
  return answers;
}
export const inbox = new URL('../../content/research/grok-news/', import.meta.url);
export async function readGrokWeek(week: string) {
  try { return parseGrokWeek(JSON.parse(await readFile(new URL(week + '.json', inbox), 'utf8')), week); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Map<string, GrokAnswer>(); throw error; }
}

export async function earlierGrokWeeks(week: string) {
  let files: string[];
  try { files = await readdir(inbox); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; files = []; }
  const weeks = [];
  for (const f of files.filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f) && f < week + '.json').sort()) {
    weeks.push(await readGrokWeek(f.slice(0, 10)));
  }
  return weeks;
}

export function grokQuestion(person: {name: string; handle?: string}, products: string[], lastAsked: string | undefined, now: Date) {
  const since = new Date(lastAsked || now);
  since.setUTCDate(since.getUTCDate() - (lastAsked ? 1 : 14));
  return `What is the latest news about ${person.name}${person.handle ? ' (@' + person.handle + ')' : ''} and ${products.join(', ') || 'their products'} from ${since.toISOString().slice(0, 10)} through ${now.toISOString().slice(0, 10)}? Search X and the web. Prioritize launches, removals, reinstatements, acquisitions, founder role changes, corrections to reported metrics and new operating lessons. Explicitly find their original video posts on X, YouTube, Instagram and TikTok that teach actionable tactics, hooks, experiments or product demonstrations. Return exact original video/post URLs even when their useful content is spoken or on screen rather than in the caption; the hosted refresh will inspect audio and sampled frames. Do not treat a title or your summary as verified video contents. For each material event give its date, what changed, and exact public links to original founder posts, company announcements, store records or interviews. Identify the matching person and product, distinguish claims from confirmed events, and flag missing evidence. If you find no material update, say so. Don't repeat old news as new.`;
}

export function pendingGrokUrls(current: GrokAnswer | undefined, earlier: GrokAnswer[], through: string | undefined, checks: {url: string}[]) {
  const checked = new Set(checks.map(c => c.url));
  const backlog = earlier.filter(a => !through || a.askedAt > through).flatMap(a => a.urls);
  const urls = [...(current?.urls || []), ...backlog];
  return [...new Set(urls)].filter(url => !checked.has(url));
}
