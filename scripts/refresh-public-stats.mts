// Only daily counts and known public persona slugs leave this job.
import { get, put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import { MODES } from '../src/lib/mode-catalog';
import { MAX_GUEST_MENTORS } from '../src/lib/mentor-mentions';
import { STATS_BLOB, utcDay, type StatsSnapshot, type StatsDay, type Breakdown } from '../src/lib/public-stats';

const since = '2026-10-30'; // First recorded website messages.
const now = new Date();
const today = utcDay(now);
const dayMs = 86_400_000;
const { VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_ORG_ID } = process.env;
if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID || !VERCEL_ORG_ID) throw new Error('Missing analytics credentials.');
const roster: { slug: string }[] = JSON.parse(await readFile(new URL('../content/roster.json', import.meta.url), 'utf8'));
const slugs = new Set(roster.map(person => person.slug));
const printOnly = process.argv.includes('--print');
// A compressed response can carry a weak ETag, which Blob rejects on conditional writes.
const previous = printOnly ? null : await get(STATS_BLOB, {
  access: 'private', useCache: false, headers: { 'accept-encoding': 'identity' },
});
if (previous && previous.statusCode !== 200) throw new Error('Could not read the previous snapshot.');
if (previous && !/^"[^"\r\n]+"$/.test(previous.blob.etag)) throw new Error('Previous snapshot is missing a strong ETag; refusing to overwrite it.');
const saved: StatsSnapshot | null = previous ? await new Response(previous.stream).json() : null;
// Re-read the last three days for delayed events. Keep older aggregates past the provider retention window.
const refreshFrom = saved?.version === 2 ? utcDay(new Date(Date.parse(saved.updatedAt.slice(0, 10)) - 2 * dayMs)) : since;
const start = refreshFrom < since ? since : refreshFrom;
const days = new Map<string, StatsDay>((saved?.days ?? []).filter(row => row.date < start).map(row => [row.date, row]));

type Group = { field: 'mentors' | Breakdown; property: string; accepts: (value: string) => boolean };
const persona = (field: Group['field']): Group => ({ field, property: 'persona', accepts: slug => slugs.has(slug) });
const groups = {
  modes: { field: 'modes', property: 'mode', accepts: key => MODES.some(mode => mode.id === key) },
  sizes: { field: 'sizes', property: 'mentors', accepts: key => /^[1-9]$/.test(key) && Number(key) <= MAX_GUEST_MENTORS + 1 },
  pairs: { field: 'pairs', property: 'pair', accepts: key => {
    const [a,b,extra] = key.split('|');
    return extra === undefined && slugs.has(a) && slugs.has(b) && a < b;
  } },
  // Tool names come from the server's own registry; host labels from mcpClientLabel's fixed list.
  tools: { field: 'tools', property: 'tool', accepts: key => /^[a-z][a-z_]{2,48}$/.test(key) },
  hosts: { field: 'hosts', property: 'client', accepts: key => /^[a-z][a-z-]{1,19}$/.test(key) },
} satisfies Record<string, Group>;

async function counts(event: string, from: string, until: string, group?: Group, firstMentor?: string) {
  let filter = `environment eq 'production' and eventName eq '${event}'`;
  if (firstMentor) filter += ` and eventData/first eq '${firstMentor}'`;
  const query = new URLSearchParams({ teamId: VERCEL_ORG_ID!, projectId: VERCEL_PROJECT_ID!, since: from, until, filter, by: 'day', limit: '100' });
  const dimension = 'eventData/' + group?.property;
  if (group) query.append('by', dimension);
  const response = await fetch('https://api.vercel.com/v1/query/web-analytics/events/aggregate?' + query, {
    headers: { Authorization: 'Bearer ' + VERCEL_TOKEN }, signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Analytics query for ${event} returned ${response.status}.`);
  const result = await response.json();
  if (!Array.isArray(result.data)) throw new Error('Unexpected analytics response.');
  if (group && new Set(result.data.map((row: Record<string, unknown>) => row[dimension])).size >= 100) {
    if (group.field !== 'pairs' || firstMentor) throw new Error(`Too many distinct values for ${event}.`);
    // The number of possible pairs grows quadratically. Split a full result before consuming it.
    for (const slug of slugs) await counts(event, from, until, group, slug);
    return;
  }
  for (const row of result.data) {
    if (row.count === null || row.count === 0) continue;
    if (!Number.isSafeInteger(row.count) || row.count < 0) throw new Error('Invalid event count.');
    const date = utcDay(new Date(row.timestamp));
    if (date < from.slice(0, 10) || date > today || row.timestamp >= until) continue;
    const entry: StatsDay = days.get(date) ?? { date, starts: 0, mentors: {} };
    if (group) {
      const key = String(row[dimension]);
      if (!group.accepts(key)) continue;
      (entry[group.field] ??= {})[key] = row.count;
    } else entry.starts += row.count;
    days.set(date, entry);
  }
}

// Bound each provider query even when recovering from a missed run.
for (let cursor = Date.parse(start); cursor <= now.getTime(); cursor += 14 * dayMs) {
  const from = new Date(cursor).toISOString();
  const until = new Date(Math.min(cursor + 14 * dayMs, now.getTime())).toISOString();
  await Promise.all([counts('Free Roast', from, until), counts('Connected Chat Started', from, until),
    counts('Message Sent', from, until, persona('mentors')), counts('Message Sent', from, until, groups.modes),
    counts('Mentor Round', from, until, groups.sizes)]);
  await Promise.all([counts('Mentor Duo', from, until, groups.pairs), counts('Tracked Chat Start', from, until, persona('cohorts')),
    counts('Follow-up Same UTC Day', from, until, persona('sameDay')), counts('Follow-up Next UTC Day', from, until, persona('nextDay'))]);
}
// MCP usage joined the snapshot on Dec 10, 2026. The first run backfills it into the kept
// days (assignment per key, so a re-read never double-counts); later runs follow `start`.
const mcpFrom = saved?.days.some(row => row.tools) ? start : since;
for (let cursor = Date.parse(mcpFrom); cursor <= now.getTime(); cursor += 14 * dayMs) {
  const from = new Date(cursor).toISOString();
  const until = new Date(Math.min(cursor + 14 * dayMs, now.getTime())).toISOString();
  await Promise.all([counts('Integration Tool', from, until, groups.tools), counts('MCP Connect', from, until, groups.hosts)]);
}
const snapshot: StatsSnapshot = { version: 2, since, updatedAt: now.toISOString(), days: [...days.values()].sort((a,b) => a.date.localeCompare(b.date)) };
if (printOnly) console.log(JSON.stringify(snapshot, null, 2));
else {
  await put(STATS_BLOB, JSON.stringify(snapshot), { access: 'private', addRandomSuffix: false,
  allowOverwrite: !!previous, ...(previous ? { ifMatch: previous.blob.etag } : {}), contentType: 'application/json' });
  console.log(`Updated public aggregate usage through ${snapshot.updatedAt}.`);
}
