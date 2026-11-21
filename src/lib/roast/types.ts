// Shared by the free App Store and Paywall roasts (server pipelines and their pages).
export type RoastKind = 'app-store' | 'paywall' | 'hook' | 'onboarding';
export type RoastSourceRef = { id: string; title: string; url: string; who: string; date?: string };
/** One criterion measured against the reference set. `score` is 0–10; `info` rows are not scored.
 * Numeric rows are ahead/even/behind; yes/no patterns match, split or differ from the top apps. */
export type RoastComparison = { id: string; label: string; you: string; peers: string; verdict: 'ahead' | 'even' | 'behind' | 'match' | 'split' | 'differs' | 'info'; score?: number };
export type RoastSection = { id: string; title: string; score: number; roast: string; fix: string; sources: string[] };
export type RoastSlot = { slot: number; headline: string; verdict: 'keep' | 'tweak' | 'replace'; reason: string };
/** A real hook with measured views (Hook Roast). `ref` ties a rewrite to the hook whose pattern it borrows. */
export type HookCard = { hook: string; brand: string; views: number; platform: string; postedAt: string; url: string; type: string; evidence: 'measured' | 'practitioner-claim' | 'newsletter-reported'; who?: string; image?: string };
export type HookReport = { text: string; source: 'typed' | 'base' | 'caption'; type: string; words: number; closest: HookCard[]; rewrites: { text: string; pattern: string; ref?: HookCard }[]; claims: HookCard[]; month: { count: number; label: string }; twin?: HookTwin };
/** One account, one app, one format: its best and worst opening line, and how much the same line varies when reposted. */
export type HookTwin = { creator: string; brand: string; platform: string; format: string; category: string; sameCategory: boolean;
  best: { hook: string; posts: number; views: number; url: string; image?: string }; worst: { hook: string; posts: number; views: number; url: string; image?: string }; gap: number;
  repost: { hook: string; posts: number; min: number; max: number; spread: number } | null; summary: { accounts: number; posts: number; medianGap: number; medianSpread: number | null; withReposts: number; biggerThanReposts: number } };
export type RoastPeer = { name: string; image: string; width: number; height: number; caption: string; facts: string[]; href?: string; closest?: boolean };
export type RoastResult = {
  kind: RoastKind;
  id: string;
  score: number;
  scoreParts: { evidence: number; review: number };
  verdict: string;
  leak: { issue: string; why: string; fix: string };
  sections: RoastSection[];
  comparisons: RoastComparison[];
  slots: RoastSlot[];
  peers: RoastPeer[];
  peerSet: { label: string; count: number; credit: string; url: string; checkedAt: string };
  actions: { fixNow: string; testNext: string; ignore: string };
  sources: RoastSourceRef[];
  mentors: string[];
  subject: { name: string; detail: string; icon?: string; url?: string };
  /** The roasted screens in order (App Store screenshots; paywall steps stay in the browser). */
  shots: string[];
  chatBrief: string;
  checkedAt: string;
  /** Hook Roast only. */
  hook?: HookReport;
} & RoastExtras;
export type RoastError = { error: string; status: number; code?: 'free-limit' };

/** One market in the localization strip (App Store storefront, or a paywall locale read from screenshots). */
export type RoastLocale = {
  country: string; flag: string; name: string; lang: string; currency?: string;
  /** Store description (or paywall copy) language vs the market's language. */
  listing: 'home' | 'native' | 'translated' | 'untranslated' | 'unavailable' | 'unknown'; listingLang?: string;
  /** The app binary supports the market's language (Apple's language list). */
  appSpeaks?: boolean;
  shots: 'home' | 'same' | 'translated' | 'own' | 'none' | 'unknown'; shotLang?: string;
  rating?: number; ratings?: number;
  /** The US price other rows are compared with. */
  baseline?: string;
  price?: { local: string; usd: number; bigMacs: number; parity?: number; verdict?: 'cheaper' | 'parity' | 'pricier'; netflix?: number; vsUs?: number; plan?: string; item?: string; usPrice?: string; usBigMacs?: number;
    median?: { region: string; value: number; label: string; gap: number } };
};
export type RoastLocalization = { kind: 'store' | 'paywall'; title: string; rows: RoastLocale[]; summary: string[]; anchor?: string; checkedAt: string;
  /** Non-English storefronts still to localize, most existing ratings first. */
  priority?: { country: string; name: string; flag: string; ratings: number; missing: 'description' | 'screenshots' | 'both' }[];
  credits: { label: string; url: string }[]; evidence?: { text: string; who: string; url?: string }[] };
/** An Apple App Review Guideline the visible listing or paywall may break. */
export type RoastGuideline = { id: string; title: string; evidence: string; fix: string; url: string; source: 'rule' | 'review' };
/** Optional extras (added Nov 2026). Older clients ignore them. */
/** What users say: stars counted by code, complaint themes named by AI with a verbatim quote each. */
export type RoastReviews = {
  /** Ratings by stars, 5★ first. */
  stars?: number[]; total: number; low?: { count: number; share: number }; peerLow?: number;
  /** The most recent written reviews, when Apple's feed answers. */
  recent?: { total: number; low: number; from: string; to: string };
  sample: number;
  complaints: { theme: string; quote: string; stars: number; date: string; fix: string }[];
  praise?: { quote: string; stars: number; date: string }; caption?: string;
  checkedAt: string;
};
export type RoastExtras = { localization?: RoastLocalization; storePrices?: RoastLocalization; guidelines?: RoastGuideline[]; reviews?: RoastReviews };
