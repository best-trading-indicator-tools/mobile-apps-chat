import data from '../../../content/platform-rules.json';

// Platform rules that change subscription revenue, restated from official pages and cited in a
// released field note. A rule appears once its article is published, so the tracker grows with
// the editorial calendar; the article's date is when the rule was last checked.

export type Platform = 'apple' | 'google-play' | 'stripe';
export type PlatformRule = {
  id: string; platform: Platform; area: string; rule: string; value: string; detail: string;
  source: { title: string; url: string }; article: string;
};
export type ReleasedRule = PlatformRule & { checked: string; articleTitle: string };

export const PLATFORMS: Record<Platform, { name: string; short: string; owner: string }> = {
  apple: { name: 'App Store', short: 'Apple', owner: 'Apple' },
  'google-play': { name: 'Google Play', short: 'Google Play', owner: 'Google' },
  stripe: { name: 'Stripe Billing', short: 'Stripe', owner: 'Stripe' },
};

export const PLATFORM_RULES = data.rules as PlatformRule[];

/** Rules whose field note is published, newest check first within each platform. */
export function releasedRules(published: { slug: string; title: string; date: string; updated?: string }[]): ReleasedRule[] {
  const bySlug = new Map(published.map(a => [a.slug, a]));
  const order = Object.keys(PLATFORMS);
  return PLATFORM_RULES.flatMap(rule => {
    const article = bySlug.get(rule.article);
    return article ? [{ ...rule, checked: article.updated || article.date, articleTitle: article.title }] : [];
  }).sort((a, b) => order.indexOf(a.platform) - order.indexOf(b.platform) || b.checked.localeCompare(a.checked));
}

/** Rules a given article backs; used to link a field note to the tracker. */
export function rulesForArticle(slug: string, published: Parameters<typeof releasedRules>[0]) {
  return releasedRules(published).filter(rule => rule.article === slug);
}
