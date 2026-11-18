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

/**
 * Where each rule hits in an app's life: shipping a build, then billing a subscriber.
 * The diagram on /platform-rules shows only stops whose rule is released.
 */
export const LIFECYCLE: { id: string; title: string; stops: { rule: string; stage: string; big: string }[] }[] = [
  { id: 'ship', title: 'Ship a build', stops: [
    { rule: 'play-closed-test', stage: 'Closed test', big: '12 testers × 14 days' },
    { rule: 'apple-testflight-review', stage: 'Beta review', big: 'First build reviewed' },
    { rule: 'apple-screenshot-majority', stage: 'Screenshots in review', big: 'Over half show the app' },
    { rule: 'apple-phased-release', stage: 'Roll out', big: 'Pause ≠ rollback' },
  ] },
  { id: 'bill', title: 'Bill a subscriber', stops: [
    { rule: 'apple-intro-offer-limit', stage: 'Intro offer', big: '1 per group' },
    { rule: 'stripe-trial-reminder', stage: 'Trial ending reminders', big: '7 and 3 days before' },
    { rule: 'apple-grace-period', stage: 'Renewal fails: grace', big: '3, 16 or 28 days' },
    { rule: 'apple-billing-retry', stage: 'Billing retry', big: 'Up to 60 days' },
    { rule: 'stripe-after-last-retry', stage: 'Last retry', big: 'Unpaid or cancel' },
  ] },
];
