import feed from '../../../content/research/mobile-takeaway-daily.json';

// What the app industry talked about this week, counted from the daily Mobile Takeaway notes
// that the weekday ingestion adds to the knowledge base. Windows end at the newest issue, so the
// page is deterministic for a given data file and moves forward with every ingestion.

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

export function trends() {
  const end = ISSUES.reduce((max, i) => i.date > max ? i.date : max, '');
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
  const from = new Date(endMs - 6 * DAY).toISOString().slice(0, 10);
  return { from, to: end, notesThisWeek: week.length, notesTotal: NOTES.length, issuesTotal: ISSUES.length, top, rising, issues, watch,
    source: { name: feed.publisher, url: feed.url, archive: feed.archive } };
}
