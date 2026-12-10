export type Counts = Record<string, number>;
// tools: MCP/HTTP tool calls by tool name; hosts: MCP sessions opened, by assistant label.
export type Breakdown = 'modes' | 'sizes' | 'pairs' | 'cohorts' | 'sameDay' | 'nextDay' | 'tools' | 'hosts';
export type StatsDay = { date: string; starts: number; mentors: Counts } & Partial<Record<Breakdown, Counts>>;
export type StatsSnapshot = { version?: number; updatedAt: string; since: string; days: StatsDay[] };
export type Interval = 'Daily' | 'Weekly' | 'Monthly';

export const STATS_BLOB = 'public-stats/v1/website.json';
export const utcDay = (date: Date) => date.toISOString().slice(0, 10);
const dayDate = (key: string) => new Date(key + 'T00:00:00Z');

export function moveDay(key: string, days: number) {
  const date = dayDate(key);
  date.setUTCDate(date.getUTCDate() + days);
  return utcDay(date);
}

export function periodStart(key: string, interval: Interval) {
  if (interval === 'Weekly') return moveDay(key, -((dayDate(key).getUTCDay() + 6) % 7));
  if (interval === 'Monthly') return key.slice(0, 7) + '-01';
  return key;
}

export function shortDate(key: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) {
  return dayDate(key).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}

// The refresh runs just after UTC midnight, so the snapshot's own date holds only minutes of data.
// Every headline figure and chart ends on the last complete UTC day instead.
export const reportDay = (snapshot: StatsSnapshot) => moveDay(snapshot.updatedAt.slice(0, 10), -1);

export function periodTotals(snapshot: StatsSnapshot) {
  const day = reportDay(snapshot);
  return (['Daily', 'Weekly', 'Monthly'] as const).map(interval => {
    const from = periodStart(day, interval);
    return snapshot.days.reduce((sum, row) => sum + (row.date >= from && row.date <= day ? row.starts : 0), 0);
  });
}

export function activityWindow(snapshot: StatsSnapshot, interval: Interval) {
  const end = reportDay(snapshot);
  let from = moveDay(end, -13);
  if (interval === 'Weekly') from = moveDay(periodStart(end, interval), -7 * 11);
  if (interval === 'Monthly') {
    const date = dayDate(periodStart(end, interval));
    date.setUTCMonth(date.getUTCMonth() - 11);
    from = utcDay(date);
  }
  if (from < snapshot.since) from = snapshot.since;
  const byDate = new Map(snapshot.days.map(day => [day.date, day]));
  const mentors = new Map<string, number>();
  const bins: { key: string; from: string; to: string; starts: number }[] = [];
  let messages = 0, starts = 0;
  for (let date = from; date <= end; date = moveDay(date, 1)) {
    const key = periodStart(date, interval);
    if (bins.at(-1)?.key !== key) bins.push({ key, from: date, to: date, starts: 0 });
    const bin = bins[bins.length - 1];
    bin.to = date;
    const row = byDate.get(date);
    if (!row) continue;
    bin.starts += row.starts;
    starts += row.starts;
    for (const [slug, count] of Object.entries(row.mentors)) {
      mentors.set(slug, (mentors.get(slug) ?? 0) + count);
      messages += count;
    }
  }
  return { from, end, bins, starts, messages, mentors };
}

export const MIN_FOLLOWUP_CHATS = 20;

export function mentorTrends(snapshot: StatsSnapshot, slugs: string[]) {
  const today = snapshot.updatedAt.slice(0, 10);
  const days = new Map(snapshot.days.map(day => [day.date, day.mentors]));
  const dates = Array.from({ length: 14 }, (_, i) => moveDay(today, i - 14));
  // The instrumentation launch day and the in-progress UTC day are partial.
  const readyOn = moveDay(snapshot.since, 15);
  const trends = new Map(slugs.map(slug => {
    const values = dates.map(date => date < snapshot.since ? null : days.get(date)?.[slug] ?? 0);
    const recent = values.slice(7);
    const sum = (series: (number | null)[]) => series.reduce<number>((n,v) => n + (v ?? 0), 0);
    const current = sum(recent), previous = sum(values.slice(0,7));
    return [slug, { recent, current, previous, gain: current - previous }] as const;
  }));
  const rising = today < readyOn ? [] : [...trends].filter(([,t]) => t.gain > 0)
    .sort(([a,x],[b,y]) => y.gain - x.gain || a.localeCompare(b));
  return { trends, rising, ready: today >= readyOn, readyOn, from: dates[7], to: dates[13] };
}

function addCounts(total: Counts, counts?: Counts) {
  for (const [key, n] of Object.entries(counts ?? {})) total[key] = (total[key] ?? 0) + n;
}

export function reportDetails(snapshot: StatsSnapshot, from: string, end: string) {
  const modes: Counts = {}, sizes: Counts = {}, pairs: Counts = {}, cohorts: Counts = {}, returns: Counts = {}, tools: Counts = {}, hosts: Counts = {};
  const matureThrough = moveDay(snapshot.updatedAt.slice(0,10), -2);
  let pending = 0;
  for (const day of snapshot.days) {
    if (day.date >= from && day.date <= end) {
      addCounts(modes, day.modes);
      addCounts(sizes, day.sizes);
      addCounts(pairs, day.pairs);
      addCounts(tools, day.tools);
      addCounts(hosts, day.hosts);
      if (day.date <= matureThrough) {
        addCounts(cohorts, day.cohorts);
        addCounts(returns, day.sameDay);
      } else pending += Object.values(day.cohorts ?? {}).reduce((n,v) => n + v, 0);
    }
    const prior = moveDay(day.date, -1);
    if (prior >= from && prior <= end && prior <= matureThrough) addCounts(returns, day.nextDay);
  }
  const samples = Object.entries(cohorts).map(([slug, chats]) => ({ slug, chats, followed: returns[slug] ?? 0 }));
  // If ingestion is incomplete or inconsistent, omit that cohort until a later snapshot reconciles it.
  const valid = samples.filter(s => s.followed <= s.chats);
  const eligible = valid.filter(s => s.chats >= MIN_FOLLOWUP_CHATS)
    .sort((a,b) => b.followed / b.chats - a.followed / a.chats || b.chats - a.chats || a.slug.localeCompare(b.slug));
  return { modes, sizes, pairs, tools, hosts, eligible, matureThrough, pending, samples: valid,
    chats: valid.reduce((n,s) => n + s.chats, 0), followed: valid.reduce((n,s) => n + s.followed, 0) };
}

export function mentorQuestionCounts(sizes: Counts) {
  const solo = sizes['1'] ?? 0;
  const groups = Object.entries(sizes).filter(([size, count]) => Number(size) > 1 && count > 0)
    .sort(([a], [b]) => Number(a) - Number(b));
  const multiple = groups.reduce((sum, [, count]) => sum + count, 0);
  return { total: solo + multiple, solo, multiple, groups };
}
