import feed from '../../../content/research/mobile-takeaway-daily.json';

// What the app industry talked about, counted from the daily Mobile Takeaway notes that the
// weekday ingestion adds to the knowledge base. /trends shows the 7 days ending at the newest
// issue; each complete Monday–Sunday week also gets its own archive page (/trends/2026-w46),
// compared with the four weeks before it. Everything is deterministic for a given data file.

type Note = { id: string; title: string; url: string; type: string; publishedAt: string; topics: string[] };
type Issue = { date: string; url: string; subject: string; notes: number };

export const THEMES: { id: string; label: string; topics: string[]; playbook?: string }[] = [
  { id: 'ai', label: 'AI', topics: ['AI'] },
  { id: 'apple', label: 'Apple & iOS', topics: ['Apple and iOS'], playbook: 'app-review' },
  { id: 'android', label: 'Google & Android', topics: ['Google and Android'] },
  { id: 'revenue', label: 'App revenue', topics: ['app revenue'] },
  { id: 'growth', label: 'Growth & distribution', topics: ['growth and distribution'], playbook: 'organic-growth' },
  { id: 'indie', label: 'Indie founders', topics: ['founders and indie developers'], playbook: 'bootstrapping' },
  { id: 'monetization', label: 'Monetization', topics: ['monetization news', 'monetization'], playbook: 'paywalls' },
  { id: 'exits', label: 'Acquisitions & exits', topics: ['acquisitions and exits'], playbook: 'app-acquisitions' },
  { id: 'subscriptions', label: 'Subscriptions', topics: ['subscriptions'], playbook: 'subscriptions' },
  { id: 'meta', label: 'Meta ads', topics: ['Meta ads'], playbook: 'paid-acquisition' },
  { id: 'paywalls', label: 'Paywalls', topics: ['paywall'], playbook: 'paywalls' },
  { id: 'charts', label: 'Downloads & charts', topics: ['downloads and charts'], playbook: 'seo-and-aso' },
  { id: 'pricing', label: 'Pricing', topics: ['pricing'], playbook: 'paywalls' },
  { id: 'ugc', label: 'UGC & creators', topics: ['UGC and creators', 'viral content'], playbook: 'ugc' },
  { id: 'games', label: 'Mobile games', topics: ['mobile games'] },
  { id: 'attribution', label: 'Privacy & attribution', topics: ['privacy and attribution'], playbook: 'paid-acquisition' },
  { id: 'retention', label: 'Retention', topics: ['retention'], playbook: 'subscriptions' },
  { id: 'trials', label: 'Free trials', topics: ['free trial'], playbook: 'paywalls' },
  { id: 'fundraising', label: 'Fundraising', topics: ['fundraising'] },
  { id: 'onboarding', label: 'Onboarding', topics: ['onboarding'], playbook: 'onboarding' },
  { id: 'experiments', label: 'Experiments', topics: ['experiments'], playbook: 'paywalls' },
];

const NOTES = feed.documents as Note[];
const ISSUES = feed.issues as Issue[];
const DAY = 86_400_000;
const day = (d: string) => Date.parse(d + 'T00:00:00Z');
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const NEWEST = ISSUES.reduce((max, i) => i.date > max ? i.date : max, '');
const OLDEST = NOTES.reduce((min, n) => !min || n.publishedAt < min ? n.publishedAt : min, '');

/** The 7 days ending on `end` (inclusive), compared with the 28 days before them. */
export function trends(end = NEWEST) {
  const endMs = day(end);
  const inWindow = (d: string, fromDays: number, toDays: number) => { const t = day(d); return t > endMs - fromDays * DAY && t <= endMs - toDays * DAY; };
  const week = NOTES.filter(n => inWindow(n.publishedAt, 7, 0));
  const before = NOTES.filter(n => inWindow(n.publishedAt, 35, 7)); // the four weeks before
  const themes = THEMES.map(t => {
    const has = (n: Note) => n.topics.some(x => t.topics.includes(x));
    const now = week.filter(has).length;
    const avg = before.filter(has).length / 4;
    return { ...t, now, avg: Math.round(avg * 10) / 10, change: now - avg };
  }).filter(t => t.now > 0 || t.avg > 0);
  const rising = [...themes].filter(t => t.now >= 2 && t.change > 0).sort((a, b) => b.change - a.change || b.now - a.now).slice(0, 5);
  const top = [...themes].sort((a, b) => b.now - a.now || b.avg - a.avg).slice(0, 10);
  const issues = ISSUES.filter(i => inWindow(i.date, 7, 0)).sort((a, b) => b.date.localeCompare(a.date))
    .map(i => ({ ...i, headlines: i.subject.split(' · ').map(s => s.trim()).filter(Boolean) }));
  const watch = week.filter(n => n.type === 'youtube' || n.type === 'podcast').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 6)
    .map(n => ({ title: n.title.replace(/\s*\((?:YouTube video|podcast)[^)]*\)\s*$/i, ''), url: n.url, date: n.publishedAt }));
  const from = iso(endMs - 6 * DAY);
  return { from, to: end, notesThisWeek: week.length, notesTotal: NOTES.length, issuesTotal: ISSUES.length, top, rising, issues, watch,
    source: { name: feed.publisher, url: feed.url, archive: feed.archive } };
}
export type Trends = ReturnType<typeof trends>;

/** ISO 8601 week of a date: the year and week that contain its Thursday. */
function isoWeek(ms: number) {
  const thursday = ms + (3 - ((new Date(ms).getUTCDay() + 6) % 7)) * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const week = Math.floor((thursday - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;
  return { year, week };
}
const mondayOf = (ms: number) => ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY;

export type TrendWeek = { slug: string; label: string; from: string; to: string };

/**
 * Complete Monday–Sunday weeks with a full four-week comparison behind them, oldest first.
 * The week that contains the newest issue is still running, so it stays on /trends only.
 */
export function trendWeeks(): TrendWeek[] {
  const weeks: TrendWeek[] = [];
  const firstComparable = mondayOf(day(OLDEST)) + 5 * 7 * DAY; // four full weeks after the partial first week
  const current = mondayOf(day(NEWEST));
  for (let monday = firstComparable; monday < current; monday += 7 * DAY) {
    const { year, week } = isoWeek(monday);
    weeks.push({ slug: `${year}-w${String(week).padStart(2, '0')}`, label: `Week ${week}, ${year}`, from: iso(monday), to: iso(monday + 6 * DAY) });
  }
  return weeks;
}

export function getTrendWeek(slug: string) {
  const weeks = trendWeeks();
  const i = weeks.findIndex(w => w.slug === slug);
  if (i < 0) return undefined;
  return { week: weeks[i], previous: weeks[i - 1], next: weeks[i + 1], data: trends(weeks[i].to) };
}
