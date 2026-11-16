import library from '../../../content/research/adapty-paywall-library.json';
import saas from '../../../content/research/saas-pricing-pages.json';
import { REVENUE_ROWS } from './revenue-index';

// Paywalls of top-revenue apps per niche, from Adapty's public paywall library.
// Every summary line is counted from the observed screen elements, never typed by hand.

type Plan = { label: string | null; price: string | null; period: string; preselected: boolean; badge: string | null };
type Observed = { headline: string | null; plans: Plan[]; trialMentioned: boolean; trialDays: number | null; socialProof: boolean; discountShown: boolean; ctaText: string | null };
export type PaywallApp = { id: string; app: string; niche: string; image: string; width: number; height: number; observed: Observed; revenueEstimate?: string; founder?: string; sourcePage: string };
export type PaywallSummary = { label: string; count: number; total: number }[];

export const PAYWALL_LIBRARY = { title: library.title, url: library.url, checkedAt: library.checkedAt, limits: library.limits, method: library.method, publisher: library.publisher };
const SAAS = saas.apps as PaywallApp[];
const APPS = [...(library.apps as PaywallApp[]), ...SAAS];

/** Where a niche's examples come from, for the credit line under the gallery. */
export function paywallSource(niche: string) {
  return niche === 'saas'
    ? { url: '/revenue-index', checkedAt: saas.checkedAt, limits: saas.limits, credit: 'Pricing pages captured by Sauce from each company’s public site. Revenue as reported by the founders in the Sauce Revenue Index.' }
    : { url: library.url, checkedAt: library.checkedAt, limits: library.limits, credit: 'Screenshots from the Adapty Paywall Library.' };
}

function revenueLabel(a: PaywallApp): string {
  if (a.revenueEstimate) return `≈ ${a.revenueEstimate} revenue, Adapty estimate`;
  const row = REVENUE_ROWS.find(r => r.founder.slug === a.founder);
  return row ? `${row.label}, founder-reported (${row.asOf})` : 'No revenue figure in the Sauce index';
}

const PERIOD: Record<string, string> = { week: 'Weekly', month: 'Monthly', year: 'Yearly', lifetime: 'Lifetime', other: 'Other plan', unknown: 'Plan' };

const revenue = (a: PaywallApp) => { const m = (a.revenueEstimate ?? REVENUE_ROWS.find(r => r.founder.slug === a.founder)?.label ?? '').match(/\$([\d.]+)([KMB]?)/); return m ? Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] ?? 1) : 0; };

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

export function paywallGalleryData(niche: string, limit?: number) {
  return paywallsForNiche(niche).slice(0, limit).map(a => ({ id: a.id, app: a.app, image: a.image, width: a.width, height: a.height, revenue: revenueLabel(a), headline: a.observed.headline, cta: a.observed.ctaText, facts: paywallFacts(a), sourcePage: a.sourcePage }));
}
export type PaywallCard = ReturnType<typeof paywallGalleryData>[number];

// Gallery pages: one per niche, with filters drawn from the observed screen elements.
export type GalleryNiche = { id: string; label: string; title: string; templateNiche?: string; benchmark?: string };
export const GALLERY_NICHES: GalleryNiche[] = [
  { id: 'health-fitness', label: 'Health & Fitness', title: 'Health & Fitness App Paywall Examples', templateNiche: 'health-fitness', benchmark: 'health-and-fitness-apps' },
  { id: 'education', label: 'Education', title: 'Education App Paywall Examples', templateNiche: 'education', benchmark: 'education-apps' },
  { id: 'productivity', label: 'Productivity', title: 'Productivity App Paywall Examples', templateNiche: 'productivity', benchmark: 'productivity-apps' },
  { id: 'photo-video', label: 'Photo & Video', title: 'Photo & Video App Paywall Examples', templateNiche: 'photo-video', benchmark: 'photo-and-video-apps' },
  { id: 'lifestyle', label: 'Lifestyle & Dating', title: 'Lifestyle & Dating App Paywall Examples', templateNiche: 'lifestyle', benchmark: 'lifestyle-apps' },
  { id: 'utilities', label: 'Utilities', title: 'Utility App Paywall Examples', templateNiche: 'utilities', benchmark: 'utilities-apps' },
  { id: 'graphics-design', label: 'Graphics & Design', title: 'Graphics & Design App Paywall Examples', templateNiche: 'graphics-design', benchmark: 'graphics-and-design-apps' },
  { id: 'entertainment', label: 'Entertainment', title: 'Entertainment & Streaming App Paywall Examples', templateNiche: 'entertainment', benchmark: 'entertainment-apps' },
  { id: 'finance', label: 'Finance', title: 'Finance App Paywall Examples' },
  { id: 'food-drink', label: 'Food & Drink', title: 'Food & Drink App Paywall Examples' },
  { id: 'books', label: 'Books & Reading', title: 'Books & Reading App Paywall Examples' },
  { id: 'social', label: 'Social', title: 'Social App Paywall Examples' },
  { id: 'music', label: 'Music', title: 'Music App Paywall Examples' },
  { id: 'business', label: 'Business', title: 'Business App Paywall Examples' },
  { id: 'saas', label: 'SaaS pricing pages', title: 'SaaS Pricing Page Examples', templateNiche: 'saas' },
];
export const getGalleryNiche = (id: string) => GALLERY_NICHES.find(n => n.id === id);

export const PAYWALL_FILTERS = [
  { id: 'trial', label: 'Free trial' },
  { id: 'no-trial', label: 'No trial' },
  { id: 'annual-default', label: 'Yearly preselected' },
  { id: 'weekly', label: 'Weekly plan' },
  { id: 'lifetime', label: 'Lifetime or one-time' },
  { id: 'single', label: 'Single plan' },
  { id: 'discount', label: 'Discount badge' },
  { id: 'proof', label: 'Reviews or user count' },
] as const;
export type PaywallFilter = (typeof PAYWALL_FILTERS)[number]['id'];

export function paywallTags(a: PaywallApp): PaywallFilter[] {
  const o = a.observed, tags: PaywallFilter[] = [];
  tags.push(o.trialMentioned ? 'trial' : 'no-trial');
  if (o.plans.some(p => p.preselected && p.period === 'year')) tags.push('annual-default');
  if (o.plans.some(p => p.period === 'week')) tags.push('weekly');
  if (o.plans.some(p => p.period === 'lifetime')) tags.push('lifetime');
  if (o.plans.length === 1) tags.push('single');
  if (o.discountShown) tags.push('discount');
  if (o.socialProof) tags.push('proof');
  return tags;
}

/** Every card of a niche with its filter tags, for the gallery page. */
export function galleryCards(niche: string) {
  const apps = paywallsForNiche(niche);
  const data = paywallGalleryData(niche);
  return data.map(c => ({ ...c, tags: paywallTags(apps.find(a => a.id === c.id)!) }));
}
export type GalleryCard = ReturnType<typeof galleryCards>[number];

/** The headline sentence for a niche page, counted from its screenshots. */
export function gallerySentence(niche: string) {
  const g = getGalleryNiche(niche);
  const s = paywallSummary(niche);
  const n = paywallsForNiche(niche).length;
  const top = s.slice(0, 3).map(x => `${x.count} ${x.label}`).join(', ');
  return niche === 'saas'
    ? `Of ${n} public pricing pages from SaaS founders who report their revenue, ${top}.`
    : `Of the ${n} top-earning ${g?.label ?? niche} apps we collected from Adapty’s paywall library, ${top}.`;
}

export const PAYWALL_COUNT = APPS.length;
