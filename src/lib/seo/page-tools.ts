import 'server-only';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { TRACKS, type TrackId } from '@/lib/growth-iq/tracks';
import { PLAYBOOKS, type Playbook } from './playbooks';
import { rulesForArticle } from './platform-rules';
import type { Founder } from '@/lib/founders';

// "Tools for this page": the calculators, checkers and references that answer the question a
// field note or mentor page raises. Only released tools are returned, so a queued calculator
// never leaks before its release day.

export type ToolCard = { href: string; kind: string; title: string; short: string; image?: string };

type Key = string; // calculator slug, or one of the extra keys below
const BY_PLAYBOOK: Record<string, Key[]> = {
  paywalls: ['subscription-pricing', 'benchmark-check', 'iq:paywalls', 'paywalls'],
  subscriptions: ['ltv', 'churn-to-lifetime', 'trial-to-paid', 'iq:subscriptions', 'platform-rules'],
  ugc: ['influencer-profit', 'creator-deal', 'views-to-mrr', 'iq:acquisition'],
  'paid-acquisition': ['ads-to-payback', 'benchmark-check', 'iq:acquisition', 'app-store-fees'],
  onboarding: ['templates', 'views-to-mrr', 'iq:paywalls'],
  'organic-growth': ['views-to-mrr', 'trends', 'influencer-profit'],
  'seo-and-aso': ['platform-rules', 'trends', 'views-to-mrr'],
  bootstrapping: ['ai-app-profit', 'subscription-pricing', 'app-store-fees'],
  'app-review': ['platform-rules', 'templates'],
  'app-acquisitions': ['ltv', 'revenue-index'],
};
const BY_SECTION: Record<string, string[]> = {
  subscriptions: ['subscriptions', 'paywalls'], acquisition: ['paid-acquisition', 'ugc'],
  'app-review': ['app-review'], activation: ['onboarding', 'subscriptions'],
};

const EXTRA: Record<string, ToolCard> = {
  'benchmark-check': { href: '/benchmarks/check', kind: 'Benchmark checker', title: 'Where does your number sit?', short: 'Compare your paywall, trial or Meta ads metric with published quartiles.' },
  paywalls: { href: '/paywalls', kind: 'Examples', title: 'Paywall gallery', short: 'Real paywalls by niche, with plan mix and trial setup.' },
  templates: { href: '/templates', kind: 'Templates', title: 'Fill-in templates', short: 'Paywall, onboarding and ad copy structures for your niche.' },
  'platform-rules': { href: '/platform-rules', kind: 'Rules tracker', title: 'Platform rules', short: 'App Store, Google Play and Stripe rules, each with its official source.' },
  trends: { href: '/trends', kind: 'Trends', title: 'This week in apps', short: 'The themes app builders are reading about, by week.' },
  'revenue-index': { href: '/revenue-index', kind: 'Data', title: 'Revenue Index', short: 'Publicly reported founder revenue, normalized and sourced.' },
};

function card(key: Key, released: Map<string, ReturnType<typeof publicGrowthTools>[number]>): ToolCard | undefined {
  if (key.startsWith('iq:')) {
    const t = TRACKS[key.slice(3) as TrackId];
    return { href: '/growth-iq/' + t.id, kind: 'Growth IQ quiz', title: t.name, short: `Ten questions from benchmark data. ${t.blurb}` };
  }
  if (EXTRA[key]) return EXTRA[key];
  const tool = released.get(key);
  return tool && { href: '/tools/' + tool.slug, kind: 'Calculator', title: tool.name, short: tool.short, image: tool.image };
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
    .map(r => ({ href: '/platform-rules#' + r.id, kind: 'Rule tracked', title: r.rule, short: `${r.value}. Checked against the official page.` }));
  return cards(BY_SECTION[article.section] ?? [], rules);
}

export function playbookScore(founder: Founder, playbook: Playbook) {
  return (founder.specialty && playbook.specialties.includes(founder.specialty) ? 5 : 0) + founder.tags.filter(tag => playbook.tags.includes(tag)).length;
}

export function mentorTools(founder: Founder): ToolCard[] {
  const playbooks = PLAYBOOKS.map(p => ({ p, score: playbookScore(founder, p) })).filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score).slice(0, 2).map(x => x.p.slug);
  return cards(playbooks);
}
