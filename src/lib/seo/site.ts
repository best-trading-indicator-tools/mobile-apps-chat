// Shared identity and structured-data helpers for search engines and AI assistants.
export const ORIGIN = 'https://gimmethesauce.com';
export const SITE_NAME = 'GimmeTheSauce';
export const SITE_SUMMARY = 'AI mentors for app and SaaS builders, grounded in founder interviews, public posts and specialist research, plus free growth calculators and field notes.';
export const X_PROFILE = 'https://x.com/david_attisaas';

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

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[,;:·—-]\s*$/, '') + '…';
}
