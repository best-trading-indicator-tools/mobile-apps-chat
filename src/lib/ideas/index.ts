import evidence from '../../../content/research/app-ideas-evidence.json';
import darkugc from '../../../content/research/app-ideas-darkugc-2026-11-21.json';
import library from '../../../content/research/adapty-paywall-library.json';
import takeaway from '../../../content/research/mobile-takeaway-daily.json';
import { getFounder, formatMoney, PERSONA_ROSTER, type Founder } from '@/lib/founders';
import { REVENUE_ROWS } from '@/lib/seo/revenue-index';
import { mentorDecisions, type MentorDecision } from '@/lib/seo/founder-profile';
import { buildIdeaPrompt } from './prompt';
import { IDEAS, IDEA_CATEGORIES, type DecisionRef, type IdeaDefinition } from './catalog';

// Builds each idea's receipts from stored, dated data. Every number shown on /ideas, in the
// MCP tool and in the roast hand-off comes from one of the facts built here.

type Review = { id: string; rating: number; date: string; title: string; text: string };
type StoreApp = {
  id: string; name: string; seller: string; genre: string; genreId: string; rating: number | null; ratingCount: number | null;
  released: string | null; updated: string | null; url: string; icon: string | null; topFree: number | null; topGrossing: number | null;
  reviews: { shown: number; byStars: Record<string, number>; low: Review[] };
};
type Observed = { plans: { period: string; preselected: boolean; price: string | null }[]; trialMentioned: boolean; trialDays: number | null };
type AdaptyApp = { id: string; app: string; niche: string; revenueEstimate?: string; downloadsEstimate?: string; image: string; width: number; height: number; sourcePage: string; observed: Observed };
type ViralSpace = { brands: string[]; videos: number; totalViews: string; medianViews: string; videosOver1m: number; creators: number; top: { brand: string; creator: string; platform: string; views: string; posted: string; format: string; url: string } };
type Note = { title: string; url: string; author?: string; publishedAt: string };

const STORE = evidence.apps as unknown as Record<string, StoreApp>;
const ADAPTY = library.apps as unknown as AdaptyApp[];
/** Dave's rule (21 Nov 2026): the creator-video library is never named or linked to visitors, who would leave to
 * try it. Its video page becomes the original TikTok or Instagram post; the stored snapshot keeps the provenance. */
export function originalPost(url: string, creator: string): string {
  const id = /\/video\/(tt|ig)-([\w-]+)$/.exec(url);
  if (!id) return '';
  return id[1] === 'tt' ? `https://www.tiktok.com/@${creator}/video/${id[2]}` : `https://www.instagram.com/reel/${id[2]}/`;
}
const VIRAL = Object.fromEntries(Object.entries(darkugc.spaces as unknown as Record<string, ViralSpace>)
  .map(([key, space]) => [key, { ...space, top: { ...space.top, url: originalPost(space.top.url, space.top.creator) } }])) as Record<string, ViralSpace>;
const NOTES = (takeaway.documents as unknown as Note[]).filter(n => !/revenuecat|superwall/i.test(`${n.author ?? ''} ${n.url} ${n.title}`));
const CHAT = new Set(PERSONA_ROSTER.map(f => f.slug));

export const IDEA_SOURCES = {
  store: { name: 'Apple App Store', url: evidence.url, checkedAt: evidence.checkedAt, method: evidence.method, limits: evidence.limits },
  adapty: { name: 'Adapty Paywall Library', url: library.url, checkedAt: library.checkedAt, limits: library.limits },
  viral: { name: 'Creator-video library', checkedAt: darkugc.checkedAt,
    limits: 'Creator-video counts come from a curated library of small-creator videos for apps, not every post on TikTok or Instagram. Views are counted when each video was last recorded. An app with no tracked videos is not evidence of no content. Views measure attention, not installs or revenue.' },
  news: { name: 'The Mobile Takeaway', url: takeaway.url },
  revenue: { name: 'Sauce Revenue Index', url: '/revenue-index' },
};

/** "$1M/month" → 1000000, "$800K/month" → 800000. */
export function parseEstimate(text: string | undefined): number | null {
  const m = text?.match(/\$([\d.]+)\s*([KMB]?)/i);
  return m ? Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] ?? 1) : null;
}

export type FounderReceipt = { names: string[]; slugs: string[]; app: string; monthly: number; monthlyUpper?: number; label: string; asOf: string; source?: string; scope: 'app' | 'portfolio'; historical: boolean };
export type EstimateReceipt = { id: string; app: string; monthly: number; revenue: string; downloads?: string; image: string; width: number; height: number; sourcePage: string };

function founderReceipts(def: IdeaDefinition): FounderReceipt[] {
  const out: FounderReceipt[] = [];
  for (const slug of def.founders) {
    const row = REVENUE_ROWS.find(r => r.founder.slug === slug);
    if (!row) continue;
    const same = out.find(r => r.source && r.source === row.source && r.monthly === row.monthly);
    if (same) { same.names.push(row.founder.name); same.slugs.push(slug); continue; }
    const portfolio = /portfolio|business revenue|undisclosed/i.test(row.label);
    const named = row.founder.apps.find(a => row.label.includes(a.name.replace(/\s*\(.*\)$/, '')));
    const app = (named ?? row.founder.apps[0])?.name.replace(/\s*\(.*\)$/, '') ?? '';
    out.push({ names: [row.founder.name], slugs: [slug], app: portfolio ? row.founder.apps.slice(0, 3).map(a => a.name.replace(/\s*\(.*\)$/, '')).join(', ') : app,
      monthly: row.monthly, monthlyUpper: row.monthlyUpper, label: row.label, asOf: row.asOf, source: row.source, scope: portfolio ? 'portfolio' : 'app', historical: row.historical });
  }
  return out;
}

function estimateReceipts(def: IdeaDefinition): EstimateReceipt[] {
  return def.adapty.map(id => ADAPTY.find(a => a.id === id)).filter((a): a is AdaptyApp => !!a && !!parseEstimate(a.revenueEstimate))
    .map(a => ({ id: a.id, app: a.app, monthly: parseEstimate(a.revenueEstimate)!, revenue: a.revenueEstimate!, downloads: a.downloadsEstimate?.includes('?') ? undefined : a.downloadsEstimate, image: a.image, width: a.width, height: a.height, sourcePage: a.sourcePage }))
    .sort((a, b) => b.monthly - a.monthly);
}

/** What the top paywalls in this space charge for, counted from Adapty's screenshots. */
function pricing(def: IdeaDefinition) {
  const apps = def.adapty.map(id => ADAPTY.find(a => a.id === id)).filter((a): a is AdaptyApp => !!a);
  if (apps.length < 3) return null;
  const pre = (p: string) => apps.filter(a => a.observed.plans.some(x => x.preselected && x.period === p)).length;
  const weekly = apps.filter(a => a.observed.plans.some(x => x.period === 'week')).length;
  const trial = apps.filter(a => a.observed.trialMentioned).length;
  const yearly = pre('year');
  const lead = yearly > apps.length / 2 ? 'yearly' : pre('week') > apps.length / 2 ? 'weekly' : 'mixed';
  return { total: apps.length, yearlyPreselected: yearly, weeklyOffered: weekly, trial, lead } as const;
}

const THEMES: { id: string; label: string; test: RegExp }[] = [
  { id: 'price', label: 'price, subscription or billing', test: /\b(price[sd]?|pricing|expensive|subscription|subscribed?|charged?|charging|refund|paywall|pay|paid|paying|money|cost|trial|cancel(?:led|ed)?|scam)\b/i },
  { id: 'bugs', label: 'bugs, crashes or sync', test: /\b(crash\w*|bugs?|buggy|glitch\w*|freez\w*|broken|not working|doesn'?t work|won'?t (?:load|open|work)|sync\w*|lag\w*)\b/i },
  { id: 'accuracy', label: 'wrong or inaccurate results', test: /\b(inaccurate|accuracy|accurate|wrong|incorrect|off by)\b/i },
  { id: 'ads', label: 'ads', test: /\b(ads|advert\w*)\b/i },
  { id: 'support', label: 'customer support', test: /\b(customer service|support|no response|never responded|contact)\b/i },
];

function quote(text: string, test: RegExp): string {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) ?? [text];
  const s = (sentences.find(x => test.test(x)) ?? text).trim();
  const words = s.split(' ');
  const clean = (t: string) => t.replace(/[\s.,;:…]+$/, '').replace(/^[\s.,;:…]+/, '');
  if (words.length <= 14) return clean(s);
  const at = Math.max(0, words.findIndex(w => test.test(w)) - 5);
  return (at > 0 ? '…' : '') + clean(words.slice(at, at + 12).join(' ')) + '…';
}

function complaints(apps: StoreApp[]) {
  const low = apps.flatMap(a => a.reviews.low.map(r => ({ ...r, app: a })));
  const shown = apps.reduce((n, a) => n + a.reviews.shown, 0);
  const themes = THEMES.map(t => {
    const hits = low.filter(r => t.test.test(`${r.title} ${r.text}`));
    const example = hits.sort((a, b) => b.date.localeCompare(a.date))[0];
    return { id: t.id, label: t.label, count: hits.length, apps: [...new Set(hits.map(h => h.app.name))].length,
      example: example ? { quote: quote(`${example.title}. ${example.text}`, t.test), app: example.app.name.split(/[:–-]/)[0].trim(), rating: example.rating, date: example.date, url: example.app.url } : null };
  }).filter(t => t.count > 0).sort((a, b) => b.count - a.count);
  return { shown, low: low.length, themes };
}

function decision(ref: DecisionRef | undefined): (MentorDecision & { founder: Founder }) | null {
  if (!ref) return null;
  const d = mentorDecisions(ref.mentor).find(x => x.question.startsWith(ref.question));
  const founder = getFounder(ref.mentor);
  return d && founder ? { ...d, founder } : null;
}

function news(def: IdeaDefinition) {
  if (!def.newsWords) return { count: 0, items: [] as { title: string; url: string; date: string }[] };
  const hits = NOTES.filter(n => def.newsWords!.test(n.title)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { count: hits.length, items: hits.slice(0, 3).map(n => ({ title: n.title.replace(/\s*\([^)]*\d{4}\)\s*$/, ''), url: n.url, date: n.publishedAt })) };
}

export const shortName = (name: string) => name.replace(/^‎/, '').split(/\s[-–:]\s|:\s/)[0].trim();

export type Fact = { id: string; text: string; source: string; url: string };

function buildIdea(def: IdeaDefinition) {
  const founders = founderReceipts(def);
  const estimates = estimateReceipts(def);
  const store = def.apps.map(a => STORE[a.id]).filter((a): a is StoreApp => !!a);
  const charted = store.filter(a => a.topGrossing || a.topFree);
  const viral = def.viral ? VIRAL[def.viral] ?? null : null;
  const voice = complaints(store);
  const price = pricing(def);
  const headlines = news(def);
  const firstMove = decision(def.firstMove);
  // Decision notes end with instructions for the chat persona ("Cite his reply…"); the page shows only the facts.
  const watch = decision(def.watchOut);
  const watchOut = watch ? { ...watch, guidance: watch.guidance.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(x => !/^(Cite|Date|Explain|Use|Say|Mention|Link|Tell|Give|Keep)\b/.test(x)).join(' ') } : null;
  const team = def.team.filter(slug => CHAT.has(slug));
  const ratings = store.reduce((n, a) => n + (a.ratingCount ?? 0), 0);

  // Numbered facts: the only numbers any text about this idea may use.
  const facts: Fact[] = [];
  const add = (text: string, source: string, url: string) => facts.push({ id: `F${facts.length + 1}`, text, source, url });
  for (const r of founders) {
    const amount = formatMoney(r.monthly) + (r.monthlyUpper ? '–' + formatMoney(r.monthlyUpper) : '');
    const label = r.label.includes('$') ? r.label : `${amount}/month · ${r.label}`;
    const monthlyAlready = /\/month|\bMRR\b/i.test(r.label) || !r.label.includes('$');
    add(`${r.names.join(' & ')} reported ${label} (${r.asOf})${monthlyAlready ? '' : `, about ${amount} a month`}${r.scope === 'portfolio' ? ', a total across several products' : ''}${r.historical ? ', a past figure' : ''}.`, 'Sauce Revenue Index', r.source ?? '/revenue-index');
  }
  if (estimates.length) add(`Adapty estimates ${estimates.slice(0, 3).map(e => `${e.app} at ${e.revenue}`).join(', ')} (checked ${library.checkedAt}).`, 'Adapty Paywall Library', estimates[0].sourcePage);
  for (const a of charted.slice(0, 3)) add(`${shortName(a.name)} ranks ${[a.topGrossing && `#${a.topGrossing} Top Grossing`, a.topFree && `#${a.topFree} Top Free`].filter(Boolean).join(' and ')} in ${a.genre}, US App Store, ${evidence.checkedAt}.`, 'Apple App Store charts', a.url);
  if (ratings) add(`The ${store.length} App Store apps measured here have ${ratings.toLocaleString('en-US')} ratings between them (${evidence.checkedAt}).`, 'Apple App Store', store[0].url);
  if (viral && viral.videos) add(`${viral.videos} creator videos were tracked for ${shortName(viral.top.brand)}${viral.brands.length > 1 ? ' and similar apps' : ''} in the 90 days to ${darkugc.checkedAt}, ${viral.totalViews} views in total; the top one reached ${viral.top.views}.`, 'Creator-video library', viral.top.url);
  const topTheme = voice.themes[0];
  if (topTheme && topTheme.count >= 3 && topTheme.apps >= 2) add(`${topTheme.count} of the ${voice.low} one- and two-star reviews shown on these App Store pages mention ${topTheme.label}.`, 'Apple App Store reviews', topTheme.example?.url ?? store[0].url);
  if (price) add(`${price.yearlyPreselected ? `${price.yearlyPreselected} of ${price.total} top paywalls in this space preselect a yearly plan` : `None of the ${price.total} top paywalls in this space preselect a yearly plan`} and ${price.trial} of ${price.total} mention a free trial (Adapty screenshots, ${library.checkedAt}).`, 'Adapty Paywall Library', library.url);

  const proof = founders.length ? 'indie' : 'incumbents';
  const kinds = [founders.length > 0, estimates.length > 0, charted.length > 0, !!(viral && viral.videos), !!(topTheme && topTheme.count >= 3 && topTheme.apps >= 2)].filter(Boolean).length;
  const topMonthly = Math.max(0, ...founders.filter(r => r.scope === 'app').map(r => r.monthly), ...estimates.map(e => e.monthly));
  return {
    ...def,
    categoryLabel: IDEA_CATEGORIES.find(c => c.id === def.category)!.label,
    founders, estimates, store, charted, viral, voice, price, news: headlines, firstMove, watchOut, team, facts,
    proof, strength: kinds >= 4 ? 'strong' : kinds >= 3 ? 'solid' : 'thin',
    topMonthly, ratings,
    bestRank: Math.min(...store.map(a => a.topGrossing ?? Infinity)),
  };
}

export const APP_IDEAS = IDEAS.map(buildIdea);

/**
 * Other ideas to show under an idea: same category first, then the next ideas in list order
 * (walked as a ring), so every idea page is linked from other idea pages and not only from /ideas.
 */
export function moreIdeas(idea: { slug: string; category: string }, max = 3) {
  const at = APP_IDEAS.findIndex(i => i.slug === idea.slug);
  const ring = Array.from({ length: APP_IDEAS.length - 1 }, (_, step) => APP_IDEAS[(at + step + 1) % APP_IDEAS.length]);
  const same = ring.filter(i => i.category === idea.category).slice(0, max - 1);
  return [...new Set([...same, ...ring])].slice(0, max);
}
export type AppIdea = (typeof APP_IDEAS)[number];
export const getIdea = (slug: string) => APP_IDEAS.find(i => i.slug === slug);
export const IDEAS_CHECKED = evidence.checkedAt;

export const PROOF_LABEL = { indie: 'Indie founders report revenue', incumbents: 'Store estimates only' } as const;
export const STRENGTH_LABEL = { strong: 'Strong receipts', solid: 'Solid receipts', thin: 'Thin receipts' } as const;

/** The question that opens the mentor team chat. Stays under the roast box's length limit. */
export function ideaRoastPrompt(idea: AppIdea, angle = '') {
  return buildIdeaPrompt({ title: idea.title, angle: idea.angle, facts: idea.facts.map(f => f.text) }, angle);
}

/** Compact, chat-safe summary for the MCP tool. */
export function ideaSummary(idea: AppIdea) {
  return {
    slug: idea.slug, title: idea.title, angle: idea.angle, category: idea.categoryLabel,
    proof: PROOF_LABEL[idea.proof as keyof typeof PROOF_LABEL], receipts: STRENGTH_LABEL[idea.strength as keyof typeof STRENGTH_LABEL],
    facts: idea.facts.map(f => ({ id: f.id, text: f.text, source: f.source, url: f.url.startsWith('/') ? `https://gimmethesauce.com${f.url}` : f.url })),
    firstMove: idea.firstMove ? { mentor: idea.firstMove.founder.name, guidance: idea.firstMove.guidance, source: idea.firstMove.sourceUrl } : null,
    watchOut: idea.watchOut ? { mentor: idea.watchOut.founder.name, note: idea.watchOut.guidance, source: idea.watchOut.sourceUrl } : null,
    mentors: idea.team,
    url: `https://gimmethesauce.com/ideas/${idea.slug}`,
  };
}

/** The receipt an idea card leads with: a founder's own figure first, else Adapty's largest estimate. */
export function headlineReceipt(idea: AppIdea) {
  const f = [...idea.founders].sort((a, b) => (a.scope === 'app' ? 0 : 1) - (b.scope === 'app' ? 0 : 1) || b.monthly - a.monthly)[0];
  if (f) return { amount: formatMoney(f.monthly) + (f.monthlyUpper ? '–' + formatMoney(f.monthlyUpper) : ''), monthly: f.monthly, kind: 'reported' as const,
    who: `${f.names.join(' & ')}${f.scope === 'app' ? ` · ${f.app}` : ' · several products'}`, when: f.asOf, historical: f.historical };
  const e = idea.estimates[0];
  return e ? { amount: formatMoney(e.monthly), monthly: e.monthly, kind: 'estimate' as const, who: `${e.app} · Adapty estimate`, when: new Date(library.checkedAt + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }), historical: false } : null;
}

export function ideaCard(idea: AppIdea) {
  const best = [...idea.store].filter(a => a.topGrossing).sort((a, b) => a.topGrossing! - b.topGrossing!)[0];
  return {
    slug: idea.slug, title: idea.title, category: idea.category, categoryLabel: idea.categoryLabel, proof: idea.proof, strength: idea.strength,
    icons: idea.store.filter(a => a.icon).slice(0, 4).map(a => ({ src: a.icon!, name: shortName(a.name) })),
    receipt: headlineReceipt(idea),
    rank: best ? { rank: best.topGrossing!, app: shortName(best.name), genre: best.genre } : null,
    views: idea.viral?.videos ? idea.viral.totalViews : null,
    complaint: idea.voice.themes[0] && idea.voice.themes[0].count >= 3 && idea.voice.themes[0].apps >= 2 ? idea.voice.themes[0].label : null,
  };
}
export type IdeaCard = ReturnType<typeof ideaCard>;
