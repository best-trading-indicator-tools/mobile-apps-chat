import { FOUNDERS } from '@/data/founders.generated';
import type { Founder } from '@/lib/founders';
import { mentorDecisions, type MentorDecision } from './founder-profile';

export type Playbook = {
  slug: string;
  name: string;
  title: string;
  description: string;
  intro: string;
  tags: string[];
  specialties: NonNullable<Founder['specialty']>[];
  keywords: RegExp;
  sections: string[];
  tools: string[];
  terms: string[];
};

export const PLAYBOOKS: Playbook[] = [
  {
    slug: 'paywalls', name: 'Paywalls & pricing',
    title: 'Paywall Playbook: Pricing, Trials & A/B Tests From App Founders',
    description: 'How subscription app founders and paywall benchmarks approach price, trial length, plan layout and paywall tests, with every claim linked to its source.',
    intro: 'A paywall decision is a pricing decision, a packaging decision and a measurement decision at once. This playbook collects what founders and published paywall benchmarks say about each one, with the source and its limits next to every point.',
    tags: ['Paywalls', 'Pricing', 'SaaS pricing'], specialties: ['paywalls'],
    keywords: /paywall|pricing|price|trial|discount|annual|weekly plan/i,
    sections: ['subscriptions'], tools: ['subscription-pricing', 'ai-app-profit'], terms: ['trial-to-paid-conversion', 'arpu', 'annual-plan-discount'],
  },
  {
    slug: 'subscriptions', name: 'Subscriptions & retention',
    title: 'Subscription App Playbook: Retention, Churn, LTV & Refunds',
    description: 'What founders and subscription benchmarks say about churn, renewal, refunds and lifetime value, and how to read your own subscription numbers.',
    intro: 'Subscription revenue depends on how many people renew, not only on how many start. This playbook groups the sourced advice on retention, renewals, refunds and lifetime value, so you can check your numbers against more than one point of view.',
    tags: ['Subscriptions', 'Retention', 'Refunds'], specialties: ['subscriptions'],
    keywords: /retention|churn|renew|refund|ltv|lifetime|subscription/i,
    sections: ['subscriptions', 'activation'], tools: ['views-to-mrr', 'subscription-pricing'], terms: ['mrr', 'churn-rate', 'ltv', 'grace-period'],
  },
  {
    slug: 'ugc', name: 'UGC & creators',
    title: 'UGC Playbook: Creators, Hooks, Briefs & Creator Deals for Apps',
    description: 'How app founders find creators, write hooks and briefs, pay creators and measure installs from UGC and influencer campaigns, with linked sources.',
    intro: 'UGC works when a creator’s audience matches your user and the hook earns the first seconds. This playbook gathers how founders find creators, brief them, structure deals and judge results, with each point tied to a public source.',
    tags: ['UGC', 'Creator partnerships', 'Creator deals', 'Influencers', 'Hooks & scripts'], specialties: ['ugc'],
    keywords: /ugc|creator|influencer|hook|script|clipper|slideshow/i,
    sections: ['acquisition'], tools: ['influencer-profit', 'creator-deal', 'views-to-mrr'], terms: ['cpm', 'cost-per-install'],
  },
  {
    slug: 'paid-acquisition', name: 'Paid acquisition',
    title: 'Paid Acquisition Playbook for Apps: Meta Ads, Apple Ads & ROAS',
    description: 'Sourced advice on Meta Ads, Apple Ads, creative testing, attribution and payback for subscription apps, from founders and published ad benchmarks.',
    intro: 'Paid acquisition only scales when you know what a customer is worth and when the spend comes back. This playbook brings together founder experience and published ad benchmarks on creative testing, attribution and payback.',
    tags: ['Paid acquisition', 'Paid ads', 'ROAS', 'Attribution', 'Creative testing', 'Apple Search Ads', 'Apple Ads'], specialties: ['meta-ads', 'mobile-ua'],
    keywords: /ads?\b|roas|cac|cpi|attribution|creative|campaign|payback/i,
    sections: ['acquisition'], tools: ['ads-to-payback', 'views-to-mrr'], terms: ['cac', 'roas', 'payback-period', 'cost-per-install'],
  },
  {
    slug: 'onboarding', name: 'Onboarding & activation',
    title: 'App Onboarding Playbook: Activation, First Value & Product Demos',
    description: 'How founders design onboarding, reach first value faster and demo a product, with sourced examples and the limits of each example.',
    intro: 'Most users decide in the first session whether an app is worth keeping. This playbook collects sourced advice on onboarding flows, the first useful moment and product demos, with the evidence behind each point.',
    tags: ['Onboarding', 'Product design', 'Product demos'], specialties: [],
    keywords: /onboarding|activation|first value|signup|sign-up|demo|design/i,
    sections: ['activation'], tools: [], terms: ['activation-rate', 'retention-curve'],
  },
  {
    slug: 'organic-growth', name: 'Organic growth & content',
    title: 'Organic Growth Playbook: Build in Public, X, YouTube & Launches',
    description: 'How founders grow without ad spend: founder content, building in public, X and YouTube growth and launch videos, with linked sources.',
    intro: 'Organic growth compounds when people keep seeing useful work from you. This playbook gathers what founders say about founder content, building in public, X, YouTube and launch videos, each with its source.',
    tags: ['Organic growth', 'Distribution', 'Build in public', 'Founder content', 'Personal brand', 'YouTube'], specialties: ['x-growth', 'youtube', 'launch'],
    keywords: /organic|content|post|audience|follower|launch|youtube|build in public|viral/i,
    sections: ['acquisition'], tools: ['views-to-mrr'], terms: ['virality-coefficient'],
  },
  {
    slug: 'seo-and-aso', name: 'SEO, GEO & ASO',
    title: 'SEO, GEO & ASO Playbook: Get Found on Google, AI Answers & the App Store',
    description: 'Sourced advice on SEO, AI answer visibility (GEO/AEO), free tools as distribution and App Store optimization for app and SaaS makers.',
    intro: 'Search sends people who already have the problem you solve. This playbook covers classic SEO, visibility in AI answers, free tools as a growth channel and App Store optimization, with the source behind each point.',
    tags: ['ASO', 'Free tools'], specialties: ['search'],
    keywords: /seo|search|google|aso|app store|keyword|ranking|cited|chatgpt/i,
    sections: ['acquisition'], tools: [], terms: ['app-store-conversion-rate', 'custom-product-page'],
  },
  {
    slug: 'bootstrapping', name: 'Bootstrapping & shipping',
    title: 'Bootstrapping Playbook: Ship Fast, Stay Small & Reach Revenue',
    description: 'How bootstrapped founders pick ideas, ship MVPs, keep teams small and get to revenue, with sourced examples from indie and small-team founders.',
    intro: 'Bootstrapping trades funding for speed and focus. This playbook gathers how founders pick an idea, ship a first version, stay small and reach revenue, with sources and limits for every example.',
    tags: ['Bootstrapping', 'Small teams', 'MVP', 'Shipping', 'SaaS', 'AI products'], specialties: [],
    keywords: /bootstrap|mvp|ship|idea|validate|small team|solo|revenue/i,
    sections: ['acquisition', 'activation'], tools: ['ai-app-profit'], terms: ['mrr', 'arr'],
  },
  {
    slug: 'app-review', name: 'App Review & releases',
    title: 'App Review Playbook: Avoid App Store Rejections & Release Safely',
    description: 'Guidelines, rejection risks, demo accounts, phased releases and Google Play testing tracks for app makers, with links to the official rules.',
    intro: 'A rejection or a bad release can cost a week of growth. This playbook links the official App Store and Google Play rules to the practical checks that prevent rejections and risky rollouts.',
    tags: [], specialties: ['app-review'],
    keywords: /review|guideline|rejection|testflight|release|rollout|play console|closed test/i,
    sections: ['app-review'], tools: [], terms: ['phased-release', 'staged-rollout'],
  },
  {
    slug: 'app-acquisitions', name: 'Buying & selling apps',
    title: 'Buying & Selling Apps Playbook: Valuation, Due Diligence & Exits',
    description: 'What founders who bought, sold or exited apps say about valuation, due diligence and the sale process, with linked sources.',
    intro: 'Selling or buying an app is mostly a question of trustworthy numbers. This playbook collects founder experience on valuation, due diligence and exits, each point next to its source.',
    tags: ['App acquisitions', 'Due diligence', 'Portfolio operations'], specialties: [],
    keywords: /acqui|sell|sold|exit|valuation|diligence|buyer/i,
    sections: [], tools: [], terms: ['arr', 'mrr'],
  },
];

export function getPlaybook(slug: string): Playbook | undefined {
  return PLAYBOOKS.find(playbook => playbook.slug === slug);
}

export function playbookMentors(playbook: Playbook): Founder[] {
  const tags = new Set(playbook.tags);
  return FOUNDERS
    .map(founder => ({ founder, score: (founder.specialty && playbook.specialties.includes(founder.specialty) ? 5 : 0) + founder.tags.filter(tag => tags.has(tag)).length }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || (b.founder.mrr?.monthly ?? 0) - (a.founder.mrr?.monthly ?? 0))
    .map(item => item.founder);
}

/** Sourced decisions from this playbook's mentors that match its subject. */
export function playbookDecisions(playbook: Playbook, max = 12): (MentorDecision & { founder: Founder })[] {
  const out: (MentorDecision & { founder: Founder })[] = [];
  const perMentor = new Map<string, number>();
  const mentors = playbookMentors(playbook);
  const cap = mentors.length < 3 ? 6 : 2; // A narrow playbook may lean on its one specialist.
  for (const founder of mentors) {
    for (const decision of mentorDecisions(founder.slug)) {
      if (!playbook.keywords.test(decision.question + ' ' + decision.guidance)) continue;
      const used = perMentor.get(founder.slug) ?? 0;
      if (used >= cap) break;
      perMentor.set(founder.slug, used + 1);
      out.push({ ...decision, founder });
      if (out.length >= max) return out;
    }
  }
  return out;
}

/** Playbooks whose page shows this mentor: in its "Mentors to ask" list (top 10) or among its decisions. */
export function playbooksListing(founder: Founder): Playbook[] {
  return PLAYBOOKS.filter(playbook => playbookMentors(playbook).slice(0, 10).some(f => f.slug === founder.slug)
    || playbookDecisions(playbook).some(d => d.founder.slug === founder.slug));
}

export function playbooksForFounder(founder: Founder): Playbook[] {
  return PLAYBOOKS.filter(playbook => playbookMentors(playbook).some(f => f.slug === founder.slug));
}
