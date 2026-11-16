import library from '../../../content/research/adapty-paywall-library.json';

// Paywalls of top-revenue apps per niche, from Adapty's public paywall library.
// Every summary line is counted from the observed screen elements, never typed by hand.

type Plan = { label: string | null; price: string | null; period: string; preselected: boolean; badge: string | null };
export type PaywallApp = (typeof library.apps)[number] & { observed: { plans: Plan[] } };
export type PaywallSummary = { label: string; count: number; total: number }[];

export const PAYWALL_LIBRARY = { title: library.title, url: library.url, checkedAt: library.checkedAt, limits: library.limits, method: library.method, publisher: library.publisher };
const APPS = library.apps as PaywallApp[];

const PERIOD: Record<string, string> = { week: 'Weekly', month: 'Monthly', year: 'Yearly', lifetime: 'Lifetime', other: 'Other plan', unknown: 'Plan' };

const revenue = (a: PaywallApp) => { const m = a.revenueEstimate.match(/\$([\d.]+)([KMB]?)/); return m ? Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] ?? 1) : 0; };

/** The niche's paywalls, highest estimated revenue first. */
export function paywallsForNiche(niche: string): PaywallApp[] {
  return APPS.filter(a => a.niche === niche).sort((a, b) => revenue(b) - revenue(a));
}

/** Short facts for one screenshot: what is preselected, how many plans, trial, proof. */
export function paywallFacts(app: PaywallApp): string[] {
  const o = app.observed;
  const pre = o.plans.find(p => p.preselected);
  const facts: string[] = [];
  if (pre) {
    const named = pre.period === 'other' || pre.period === 'unknown';
    const label = named && pre.label ? pre.label.replace(/\s+/g, ' ').slice(0, 18) : PERIOD[pre.period] ?? 'Plan';
    facts.push(`${label.charAt(0).toUpperCase() + label.slice(1).toLowerCase()} preselected`);
  }
  facts.push(o.plans.length === 1 ? 'One plan' : `${o.plans.length} plans`);
  if (o.trialMentioned) facts.push(o.trialDays ? `${o.trialDays}-day trial` : 'Free trial');
  if (o.plans.some(p => p.period === 'lifetime')) facts.push('Lifetime option');
  if (o.discountShown) facts.push('Discount badge');
  if (o.socialProof) facts.push('Reviews or user count');
  return facts;
}

/** Counted patterns across the niche's top paywalls. */
export function paywallSummary(niche: string): PaywallSummary {
  const apps = paywallsForNiche(niche);
  const n = apps.length;
  if (!n) return [];
  const count = (f: (a: PaywallApp) => boolean) => apps.filter(f).length;
  const days = apps.map(a => a.observed.trialDays).filter((d): d is number => typeof d === 'number');
  const common = days.length ? [...new Set(days)].sort((a, b) => days.filter(d => d === b).length - days.filter(d => d === a).length)[0] : undefined;
  return [
    { label: 'pre-select a yearly plan', count: count(a => a.observed.plans.some(p => p.preselected && p.period === 'year')), total: n },
    { label: common ? `mention a free trial (most often ${common} days)` : 'mention a free trial', count: count(a => a.observed.trialMentioned), total: n },
    { label: 'show a single plan', count: count(a => a.observed.plans.length === 1), total: n },
    { label: 'offer a weekly plan', count: count(a => a.observed.plans.some(p => p.period === 'week')), total: n },
    { label: 'offer a lifetime option', count: count(a => a.observed.plans.some(p => p.period === 'lifetime')), total: n },
    { label: 'show reviews or a user count', count: count(a => a.observed.socialProof), total: n },
  ].filter(s => s.count > 0);
}

export function paywallGalleryData(niche: string) {
  return paywallsForNiche(niche).map(a => ({ id: a.id, app: a.app, image: a.image, width: a.width, height: a.height, revenue: a.revenueEstimate, headline: a.observed.headline, cta: a.observed.ctaText, facts: paywallFacts(a), sourcePage: a.sourcePage }));
}
export type PaywallCard = ReturnType<typeof paywallGalleryData>[number];
