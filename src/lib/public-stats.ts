export type StatsDay = { date: string; starts: number; mentors: Record<string, number> };
export type StatsSnapshot = { updatedAt: string; since: string; days: StatsDay[] };
export type Interval = 'Daily' | 'Weekly' | 'Monthly';

export const STATS_BLOB = 'public-stats/v1/website.json';
export const utcDay = (date: Date) => date.toISOString().slice(0, 10);
const dayDate = (key: string) => new Date(key + 'T00:00:00Z');

function moveDay(key: string, days: number) {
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

export function periodTotals(snapshot: StatsSnapshot) {
  const day = snapshot.updatedAt.slice(0, 10);
  return (['Daily', 'Weekly', 'Monthly'] as const).map(interval => {
    const from = periodStart(day, interval);
    return snapshot.days.reduce((sum, row) => sum + (row.date >= from && row.date <= day ? row.starts : 0), 0);
  });
}

export function activityWindow(snapshot: StatsSnapshot, interval: Interval) {
  const end = snapshot.updatedAt.slice(0, 10);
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
