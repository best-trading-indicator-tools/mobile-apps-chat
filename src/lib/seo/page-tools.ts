import 'server-only';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { TRACKS, type TrackId } from '@/lib/growth-iq/tracks';
import type { Playbook } from './playbooks';
import { PLATFORMS, rulesForArticle, type Platform } from './platform-rules';
import { TEMPLATES } from './templates';
import { GALLERY_NICHES } from './paywall-library';
import { trends } from './trends';
import type { Founder } from '@/lib/founders';

// "Tools for this page": the calculators, checkers and references that answer the question a
// field note or mentor page raises. Each card carries a small, legible artifact of what the tool
// actually does (its inputs and result, the rule's number, a quartile bar), never a shrunken
// screenshot. Only released tools are returned, so a queued calculator never leaks early.

export type ToolArt =
  | { type: 'rule'; value: string; platform: Platform; checked: string }
  | { type: 'flow'; inputs: string[]; output: string }
  | { type: 'quartiles' }
  | { type: 'quiz'; questions: number; pass: string }
  | { type: 'bars'; items: { label: string; n: number }[] }
  | { type: 'chips'; items: string[] };
export type ToolCard = { href: string; kind: string; title: string; short: string; art: ToolArt };

const FLOWS: Record<string, [string[], string]> = {
  'views-to-mrr': [['Views', 'Installs', 'Trial → paid'], 'MRR'],
  'ads-to-payback': [['Spend', 'CAC', 'Margin'], 'Payback month'],
  'creator-deal': [['Fee', 'Rev share', 'Customers'], 'Break-even'],
  'subscription-pricing': [['Weekly', 'Monthly', 'Annual'], 'Contribution'],
  'ai-app-profit': [['Price', 'Usage', 'Heavy users'], 'Margin'],
  ltv: [['Price', 'Churn', 'Fees'], 'LTV & payback'],
  'app-store-fees': [['Price', 'Store rate', 'VAT'], 'What you keep'],
  'trial-to-paid': [['Trials', 'Conversion', 'Churn'], 'MRR'],
  'churn-to-lifetime': [['Monthly churn'], 'Lifetime'],
  'influencer-profit': [['Views', 'Fee', 'Rev share'], 'Profit'],
  'creative-testing': [['CPA', 'Conversions', 'Win rate'], 'Tests a week'],
  'roas-calculator': [['Ad spend', 'Revenue', 'Margin'], 'ROAS & break-even'],
  'cpm-calculator': [['Cost', 'Impressions'], 'CPM'],
};

type Key = string; // calculator slug, or one of the extra keys below
const BY_PLAYBOOK: Record<string, Key[]> = {
  paywalls: ['subscription-pricing', 'benchmark-check', 'iq:paywalls', 'paywalls'],
  subscriptions: ['ltv', 'churn-to-lifetime', 'trial-to-paid', 'iq:subscriptions', 'platform-rules'],
  ugc: ['influencer-profit', 'creator-deal', 'views-to-mrr', 'cpm-calculator', 'iq:acquisition'],
  'paid-acquisition': ['ads-to-payback', 'roas-calculator', 'creative-testing', 'benchmark-check', 'cpm-calculator', 'iq:acquisition', 'app-store-fees'],
  onboarding: ['templates', 'views-to-mrr', 'iq:paywalls'],
  'organic-growth': ['views-to-mrr', 'trends', 'influencer-profit'],
  'seo-and-aso': ['platform-rules', 'trends', 'views-to-mrr'],
  bootstrapping: ['ai-app-profit', 'subscription-pricing', 'app-store-fees'],
  'app-review': ['platform-rules', 'templates'],
  'app-acquisitions': ['ltv', 'trends'],
};
const BY_SECTION: Record<string, string[]> = {
  subscriptions: ['subscriptions', 'paywalls'], acquisition: ['paid-acquisition', 'ugc'],
  'app-review': ['app-review'], activation: ['onboarding', 'subscriptions'],
};

function extra(key: Key): ToolCard | undefined {
  switch (key) {
    case 'benchmark-check': return { href: '/benchmarks/check', kind: 'Benchmark checker', title: 'Is your rate good?', short: 'Place your paywall, trial or Meta ads number among published quartiles.', art: { type: 'quartiles' } };
    case 'paywalls': return { href: '/paywalls', kind: 'Examples', title: 'Paywalls by niche', short: 'Real paywalls of top-earning apps, with plan mix and trial setup.', art: { type: 'chips', items: GALLERY_NICHES.slice(0, 4).map(n => n.label) } };
    case 'templates': return { href: '/templates', kind: 'Templates', title: 'Fill-in templates', short: 'Structures for your niche, from sourced mentor decisions.', art: { type: 'chips', items: TEMPLATES.map(t => t.name).slice(0, 4) } };
    case 'platform-rules': return { href: '/platform-rules', kind: 'Rules tracker', title: 'Platform rules', short: 'The App Store, Google Play and Stripe numbers that change revenue.', art: { type: 'chips', items: Object.values(PLATFORMS).map(p => p.name) } };
    case 'trends': {
      const t = trends();
      return { href: '/trends', kind: 'This week', title: 'What app builders are reading', short: `${t.notesThisWeek} news and video notes, grouped by theme.`, art: { type: 'bars', items: t.top.slice(0, 3).map(x => ({ label: x.label, n: x.now })) } };
    }
  }
  if (key.startsWith('iq:')) {
    const t = TRACKS[key.slice(3) as TrackId];
    return { href: '/growth-iq/' + t.id, kind: 'Growth IQ quiz', title: t.name, short: t.blurb, art: { type: 'quiz', questions: 10, pass: Math.round(t.pass * 100) + '%' } };
  }
}

function card(key: Key, released: Map<string, ReturnType<typeof publicGrowthTools>[number]>): ToolCard | undefined {
  const found = extra(key);
  if (found) return found;
  const tool = released.get(key);
  const flow = FLOWS[key];
  return tool && flow ? { href: '/tools/' + tool.slug, kind: 'Calculator', title: tool.name, short: tool.short, art: { type: 'flow', inputs: flow[0], output: flow[1] } } : undefined;
}

function cards(playbooks: string[], first: ToolCard[] = [], limit = 4): ToolCard[] {
  const released = new Map(publicGrowthTools().map(t => [t.slug, t]));
  const out = new Map(first.map(c => [c.href, c]));
  // Interleave playbooks so the first cards cover more than one need.
  const lists = playbooks.map(p => [...(BY_PLAYBOOK[p] ?? [])]);
  const order: Key[] = [];
  while (lists.some(l => l.length)) for (const l of lists) { const k = l.shift(); if (k) order.push(k); }
  for (const key of order) {
    if (out.size >= limit) break;
    const c = card(key, released);
    if (c && !out.has(c.href)) out.set(c.href, c);
  }
  return [...out.values()].slice(0, limit);
}

export function articleTools(article: { slug: string; section: string }, published: Parameters<typeof rulesForArticle>[1]): ToolCard[] {
  const rules = rulesForArticle(article.slug, published).slice(0, 1)
    .map((r): ToolCard => ({ href: '/platform-rules#' + r.id, kind: 'Rule in this note', title: r.rule, short: 'Restated from the official page, with the date it was checked.', art: { type: 'rule', value: r.value, platform: r.platform, checked: r.checked } }));
  return cards(BY_SECTION[article.section] ?? [], rules);
}

export function playbookScore(founder: Founder, playbook: Playbook) {
  return (founder.specialty && playbook.specialties.includes(founder.specialty) ? 5 : 0) + founder.tags.filter(tag => playbook.tags.includes(tag)).length;
}
