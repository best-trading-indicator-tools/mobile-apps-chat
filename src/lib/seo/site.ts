// Shared identity and structured-data helpers for search engines and AI assistants.
export const ORIGIN = 'https://gimmethesauce.com';
export const SITE_NAME = 'GimmeTheSauce';
export const SITE_SUMMARY = 'AI mentors for app and SaaS builders, grounded in founder interviews, public posts and specialist research, plus free growth calculators and field notes.';
export const X_PROFILE = 'https://x.com/david_attisaas';
// Reuse terms for the public datasets, shown on /methodology and linked as each Dataset's schema.org license.
export const DATA_TERMS = 'Excerpts compiled by GimmeTheSauce with attribution. Benchmark values belong to their publishers; cite the original report. Founder revenue is self-reported and unaudited.';
export const DATASET_LICENSE = ORIGIN + '/methodology#data-license';

export type Crumb = { name: string; path: string };

export const organization = {
  '@type': 'Organization',
  '@id': ORIGIN + '/#organization',
  name: SITE_NAME,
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
