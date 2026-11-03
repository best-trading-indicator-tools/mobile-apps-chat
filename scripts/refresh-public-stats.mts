// Only daily counts and known public persona slugs leave this job.
import { get, put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import { STATS_BLOB, utcDay, type StatsSnapshot, type StatsDay } from '../src/lib/public-stats';

const since = '2026-10-30'; // First recorded website messages.
const now = new Date();
const today = utcDay(now);
const dayMs = 86_400_000;
const { VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_ORG_ID } = process.env;
if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID || !VERCEL_ORG_ID) throw new Error('Missing analytics credentials.');
const roster: { slug: string }[] = JSON.parse(await readFile(new URL('../content/roster.json', import.meta.url), 'utf8'));
const slugs = new Set(roster.map(person => person.slug));
const printOnly = process.argv.includes('--print');
const previous = printOnly ? null : await get(STATS_BLOB, { access: 'private', useCache: false });
if (previous && previous.statusCode !== 200) throw new Error('Could not read the previous snapshot.');
const saved: StatsSnapshot | null = previous ? await new Response(previous.stream).json() : null;
// Re-read the last three days for delayed events. Keep older aggregates past the provider retention window.
const refreshFrom = saved ? utcDay(new Date(Date.parse(saved.updatedAt.slice(0, 10)) - 2 * dayMs)) : since;
const start = refreshFrom < since ? since : refreshFrom;
const days = new Map<string, StatsDay>((saved?.days ?? []).filter(row => row.date < start).map(row => [row.date, row]));

async function counts(event: string, from: string, until: string, groupMentors = false) {
  const query = new URLSearchParams({ teamId: VERCEL_ORG_ID!, projectId: VERCEL_PROJECT_ID!, since: from,
    until, filter: `environment eq 'production' and eventName eq '${event}'`, by: 'day', limit: '100' });
  if (groupMentors) query.append('by', 'eventData/persona');
  const response = await fetch('https://api.vercel.com/v1/query/web-analytics/events/aggregate?' + query, {
    headers: { Authorization: 'Bearer ' + VERCEL_TOKEN }, signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Analytics query for ${event} returned ${response.status}.`);
  const result = await response.json();
  if (!Array.isArray(result.data)) throw new Error('Unexpected analytics response.');
  const seen = new Set<string>();
  for (const row of result.data) {
    if (row.count === null || row.count === 0) continue;
    if (!Number.isSafeInteger(row.count) || row.count < 0) throw new Error('Invalid event count.');
    const date = utcDay(new Date(row.timestamp));
    if (date < from.slice(0, 10) || date > today || row.timestamp >= until) continue;
    const entry = days.get(date) ?? { date, starts: 0, mentors: {} as Record<string, number> };
    if (groupMentors) {
      const slug = row['eventData/persona'];
      seen.add(slug);
      if (!slugs.has(slug)) continue;
      entry.mentors[slug] = row.count;
    } else entry.starts += row.count;
    days.set(date, entry);
  }
  if (seen.size >= 100) throw new Error('Mentor dimension reached its API limit. Update the grouping before publishing.');
}

// Bound each provider query even when recovering from a missed run.
for (let cursor = Date.parse(start); cursor <= now.getTime(); cursor += 14 * dayMs) {
  const from = new Date(cursor).toISOString();
  const until = new Date(Math.min(cursor + 14 * dayMs, now.getTime())).toISOString();
  await Promise.all([counts('Free Roast', from, until), counts('Connected Chat Started', from, until), counts('Message Sent', from, until, true)]);
}
const snapshot: StatsSnapshot = { since, updatedAt: now.toISOString(), days: [...days.values()].sort((a,b) => a.date.localeCompare(b.date)) };
if (printOnly) console.log(JSON.stringify(snapshot, null, 2));
else {
  await put(STATS_BLOB, JSON.stringify(snapshot), { access: 'private', addRandomSuffix: false,
  allowOverwrite: !!previous, ...(previous ? { ifMatch: previous.blob.etag } : {}), contentType: 'application/json' });
  console.log(`Updated public aggregate usage through ${snapshot.updatedAt}.`);
}
