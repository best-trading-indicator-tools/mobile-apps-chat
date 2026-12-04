// Shared identity and structured-data helpers for search engines and AI assistants.
export const ORIGIN = 'https://gimmethesauce.com';
export const SITE_NAME = 'GimmeTheSauce';
// One description of Sauce, reused word for word by the meta description, JSON-LD, /about, /press,
// llms.txt and robots.txt so search engines and AI assistants read the same sentence everywhere
// (tests/ai-visibility.test.ts). Keep SITE_SUMMARY under 160 characters: it is the meta description.
export const SITE_SUMMARY = 'AI mentors for app and SaaS builders, built from founders’ public interviews and posts, plus free roast tools, calculators, benchmarks and app ideas.';
// The answer to "What is GimmeTheSauce?", shown on the home page, /about and /press.
export const SITE_DEFINITION = 'GimmeTheSauce (gimmethesauce.com) is a free website for people who build mobile apps and SaaS. It has AI mentors built from founders’ public interviews and posts, four roast tools that score your App Store page, paywall, onboarding and video hook against what works in your category, growth calculators, sourced subscription benchmarks, real paywall examples and app ideas with revenue receipts. The mentor chats and roasts run on your own ChatGPT, Claude or Grok plan, or your own API key. The mentors are independent AI personas, not the real people, and GimmeTheSauce is not affiliated with the founders featured.';
export const SITE_ALTERNATE_NAMES = ['Gimme The Sauce', 'Sauce'];
export const SITE_FEATURES = [
  'AI mentors built from founders’ public interviews and posts',
  'App Store Roast: your listing against today’s top-grossing apps in your category',
  'Paywall Roast: your paywall against the paywalls of top-earning apps',
  'Onboarding Roast: your first session against the top 50 apps in your category',
  'Hook Roast: your TikTok or Reels first line against viral app hooks',
  'Growth calculators: views to MRR, ad payback, creator deals, subscription pricing, LTV',
  'Subscription app benchmarks with dated sources',
  'Paywall examples from top-earning apps, by niche',
  'App ideas with revenue receipts',
  'MCP connector and Agent Skill for ChatGPT, Claude and other assistants',
];
export const X_PROFILE = 'https://x.com/david_attisaas';
// Reuse terms for the public datasets, shown on /methodology and linked as each Dataset's schema.org license.
export const DATA_TERMS = 'Excerpts compiled by GimmeTheSauce with attribution. Benchmark values belong to their publishers; cite the original report. Founder revenue is self-reported and unaudited.';
export const DATASET_LICENSE = ORIGIN + '/methodology#data-license';

export type Crumb = { name: string; path: string };

export const organization = {
  '@type': 'Organization',
  '@id': ORIGIN + '/#organization',
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: ORIGIN,
  logo: ORIGIN + '/brand/gimmethesauce-logo.png',
  description: SITE_SUMMARY,
  founder: { '@type': 'Person', name: 'David Attias', sameAs: [X_PROFILE] },
  sameAs: [X_PROFILE],
};

// Google Image metadata: who made an image, the credit line, the copyright and where its terms live.
export const IMAGE_TERMS = ORIGIN + '/trust#images';
export function ownImageRights(date?: string) {
  const year = (date || new Date().toISOString()).slice(0, 4);
  return {
    creator: { '@type': 'Organization', name: SITE_NAME, url: ORIGIN },
    creditText: SITE_NAME,
    copyrightNotice: `© ${year} ${SITE_NAME}`,
    license: IMAGE_TERMS,
    acquireLicensePage: IMAGE_TERMS,
  };
}
export function thirdPartyImageRights(owner: string, sourcePage: string, credit = owner) {
  return {
    creator: { '@type': 'Organization', name: owner },
    creditText: credit,
    copyrightNotice: `© ${owner}`,
    license: IMAGE_TERMS,
    acquireLicensePage: sourcePage,
  };
}

export function breadcrumbs(items: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: ORIGIN + item.path })),
  };
}

export function faqPage(items: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };
}

/** One JSON-LD graph per page, safe to inline in a script tag. */
export function jsonLdGraph(nodes: object[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}

// Google validates some date fields (ProfilePage dateModified) as full ISO 8601 date-times,
// so a calendar date such as 2026-11-16 becomes 2026-11-16T00:00:00Z.
export function isoDateTime(date: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date + 'T00:00:00Z' : date;
}

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[,;:·—-]\s*$/, '') + '…';
}
