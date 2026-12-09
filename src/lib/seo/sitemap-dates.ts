import baseline from '../../../content/research/mentor-quality-baseline.json';
import changelog from '../../../content/changelog.json';
import { TOOL_RELEASES } from '@/lib/tool-calendar';
import type { Founder } from '@/lib/founders';
import { lastChecked } from './founder-profile';

// `<lastmod>` for every sitemap URL. Data pages take their date from the data they show: an article's
// updated date, a mentor's last checked source, a mentor's reviewed decisions, a report's check date.
// Pages whose text is written in code take the date of their last material content change, kept here
// as constants (the last commit that changed the page's content when this list was written). Change the
// date when you change what a page says; never move it forward for a deploy, a refactor or a layout tweak.

/** Last material content change of hand-written pages, by path. */
export const PAGE_UPDATED: Record<string, string> = {
  '/': '2026-11-27',
  '/about': '2026-11-20',
  '/advertise': '2026-11-16',
  '/benchmarks/check': '2026-11-16',
  '/connect': '2026-11-22',
  '/course/certificate': '2026-11-28', // added with the course certificate (30d93266)
  '/connect/tools': '2026-11-16',
  '/directory': '2026-11-16',
  '/directory/privacy': '2026-11-16',
  '/directory/support': '2026-11-16',
  '/directory/terms': '2026-11-16',
  '/methodology': '2026-11-17',
  '/newsletter': '2026-11-22',
  '/no-views': '2026-11-28',
  '/platform-rules': '2026-11-18',
  '/press': '2026-11-16',
  '/security': '2026-11-20',
  '/start': '2026-11-01',
  '/tools': '2026-11-05',
  '/tools/ads-to-payback': '2026-11-16',
  '/tools/ai-app-profit': '2026-11-16',
  '/tools/app-store-fees': '2026-11-19',
  '/tools/app-store-roast': '2026-11-21',
  '/tools/churn-to-lifetime': '2026-11-23',
  '/tools/cpm-calculator': '2026-12-04',
  '/tools/creative-testing': '2026-11-25',
  '/tools/creator-deal': '2026-11-16',
  '/tools/hook-roast': '2026-11-21',
  '/tools/influencer-profit': '2026-11-16',
  '/tools/ltv': '2026-11-17',
  '/tools/onboarding-roast': '2026-11-21',
  '/tools/paywall-roast': '2026-11-21',
  '/tools/retention-doctor': '2026-11-21',
  '/tools/roas-calculator': '2026-12-04',
  '/tools/subscription-pricing': '2026-11-18',
  '/tools/trial-to-paid': '2026-11-21',
  '/tools/views-to-mrr': '2026-11-16',
  '/trust': '2026-11-19',
  '/viral-features': '2026-12-09',
  '/viral-formats': '2026-11-28',
  '/voice': '2026-11-16',
};

/** Index pages whose date the sitemap derives from the data they list (see src/app/sitemap.ts). */
export const DATA_INDEX_PATHS = ['/blog', '/glossary', '/playbooks', '/apps', '/benchmarks', '/questions', '/templates', '/debates', '/course', '/ideas', '/trends', '/newsletter', '/paywalls', '/growth-iq', '/vs', '/changelog', '/revenue-index', '/stats'] as const;
export type DataIndexPath = (typeof DATA_INDEX_PATHS)[number];

/** Last material content change of sections whose pages are generated from code-defined data. */
export const SECTION_UPDATED = {
  glossary: '2026-12-06', // content/glossary.json; retention rate added on Dec 6 and net revenue retention on Dec 5 (B12); every term got a search-led title and a grammatical heading on Dec 4 (seoTitle, heading); 8 terms added on Nov 29 (App Review, impressions, cohort, introductory offer, TestFlight, Google Play testing tracks, past due, Search Console), 15 on Nov 30 (UTM, Show HN, proration, coupon, webhook, idempotency key, magic link, email link scanning, Sign in with Google/Apple, account deletion, notification permission, rating prompt, keyword field, in-app events)
  apps: '2026-11-28', // every app profile gained links to related app profiles on Nov 28; its sources and decisions carry their own dates
  playbooks: '2026-11-16', // src/lib/seo/playbooks.ts definitions; their decisions carry their own review date
  benchmarks: '2026-11-16', // src/lib/seo/benchmarks.ts and the Adapty report tables
  templates: '2026-11-25',
  debates: '2026-11-16',
  connect: '2026-11-22',
  paywalls: '2026-11-16',
  growthIq: '2026-11-16',
};

/** Last material change of each course step's chapters (src/lib/course-chapters/<step>.ts). */
export const COURSE_UPDATED: Record<string, string> = {
  idea: '2026-11-24',
  price: '2026-11-24',
  'app-store': '2026-11-25',
  organic: '2026-11-27',
  'first-session': '2026-11-26',
  paywall: '2026-11-26',
  retention: '2026-11-24',
  paid: '2026-11-26',
};
/** The step goals, moves and links every step page shows (src/lib/course.ts). */
export const COURSE_STEPS_UPDATED = '2026-11-21';
/** The /course overview page itself. */
export const COURSE_OVERVIEW_UPDATED = '2026-11-27';

export const latest = (dates: (string | undefined | null)[]): string | undefined =>
  dates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d)).map(d => d.slice(0, 10)).sort().at(-1);

const REVIEWED = new Map((baseline.entries as { slug: string; reviewedAt?: string }[]).map(e => [e.slug, e.reviewedAt]));

/** When a mentor's sourced decisions (questions, playbooks, debates) were last reviewed. */
export function decisionsReviewed(slug: string): string | undefined {
  return latest([REVIEWED.get(slug) ?? baseline.reviewedAt]);
}

/** A mentor page: its last checked source, or the review of its decisions. */
export function mentorUpdated(founder: Founder): string | undefined {
  return latest([lastChecked(founder), decisionsReviewed(founder.slug)]);
}

/** A tool page changes on its release day and whenever its own page changes. */
export function toolUpdated(slug: string): string | undefined {
  return latest([PAGE_UPDATED['/tools/' + slug], TOOL_RELEASES[slug]]);
}

/** The changelog: its newest entry, including calculators released by `today`. */
export function changelogUpdated(today: string): string | undefined {
  return latest([...(changelog as { date: string }[]).map(e => e.date), ...Object.values(TOOL_RELEASES)].filter(d => d <= today));
}
