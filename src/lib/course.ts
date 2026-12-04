// The Sauce course: one path from an idea to an app that pays, in the order founders meet the decisions.
// Client-safe data. Lessons quote no numbers of their own: figures come from the tools, the
// founders' sourced decisions and Growth IQ, each of which carries its source.
import type { TrackId } from './growth-iq/tracks';

export type CourseLink = { href: string; label: string; note: string };
export type CourseStep = {
  id: string;
  short: string;
  title: string;
  /** What you leave the step with. */
  goal: string;
  why: string;
  moves: string[];
  /** What each move opens: a tool slug (shown only once released) or a Sauce path; null for a move done in your own app. */
  actions: (string | null)[];
  done: string;
  /** Tool slugs in order of use; only released ones are shown. */
  tools: string[];
  links: CourseLink[];
  /** Lesson: founders' sourced decisions whose maker question matches `topic`; this playbook's mentors first. */
  playbook: string;
  topic: RegExp;
  quiz?: TrackId;
  /** Rules David Attias repeats in his recorded live roasts, by id, shown with their session links. */
  house?: { kind: 'app-store' | 'paywall'; ids: string[] };
  /** Roast kinds whose last score this step shows. */
  roasts: string[];
  prompt: string;
};

export const COURSE_STEPS: CourseStep[] = [
  {
    id: 'idea', short: 'Idea', title: 'Pick an idea people already pay for',
    goal: 'One idea with proof that apps in that space already earn, and your angle on it.',
    why: 'Money that already changes hands is the cheapest validation there is. Start where people pay, then find what the leaders get wrong.',
    moves: [
      'Shortlist three ideas with receipts: who earns there and how their apps rank today.',
      'Read what users complain about in the leading apps of each one.',
      'Write your angle in one sentence: who it is for and what you do better.',
    ],
    actions: ['/ideas', '/ideas', null],
    done: 'You can name the idea, two apps that earn in it and the complaint you fix.',
    tools: [], links: [
      { href: '/ideas', label: 'App ideas with receipts', note: 'Who already earns, how they rank, what users hate' },
      { href: '/revenue-index', label: 'Revenue Index', note: 'What founders publicly report' },
      { href: '/apps', label: 'Apps behind the mentors', note: 'How Cal AI, Quittr and Locket grew' },
    ],
    playbook: 'bootstrapping', topic: /\bideas?\b|niche|validat|competitor|what to build|which app|before (i )?build|before spending|\bmarket\b|copy the idea|audience but no/i, roasts: [],
    prompt: 'I’m choosing an app idea. My shortlist: [three ideas]. My angle on the one I prefer: [who it’s for, what I do better than the apps that earn there]. Which would you build, and what would you check before writing code?',
  },
  {
    id: 'price', short: 'Price', title: 'Set your price before the paywall',
    goal: 'A price for each plan that your costs and your market support.',
    why: 'Your price decides what every later step can afford, from ads to creators. Check what you keep after store fees, and what heavy users cost, before you commit to it.',
    moves: [
      'Compare weekly, monthly and annual offers on the same numbers.',
      'If your app runs AI, check what a heavy user costs against the price.',
      'See what you keep after Apple or Google takes its cut.',
    ],
    actions: ['subscription-pricing', 'ai-app-profit', 'app-store-fees'],
    done: 'You have one price per plan and know your margin on each.',
    tools: ['subscription-pricing', 'ai-app-profit', 'app-store-fees'], links: [
      { href: '/benchmarks', label: 'Benchmarks', note: 'Prices, conversion and LTV by category' },
      { href: '/paywalls', label: 'Paywall examples', note: 'What top earners charge' },
    ],
    playbook: 'paywalls', topic: /\bprices?\b|pricing|weekly|annual|monthly|charge|margin|heavy users?/i, house: { kind: 'paywall', ids: ['price'] }, roasts: [],
    prompt: 'I’m setting my price. App: [what it does, who it’s for]. Plans I’m considering: [weekly / monthly / annual prices]. Costs per user: [AI or server costs]. Which plan mix would you start with, and what would make you change it?',
  },
  {
    id: 'app-store', short: 'App Store page', title: 'Make your App Store page sell',
    goal: 'A listing that holds up against the top-grossing apps of your category, in the countries that matter to you.',
    why: 'Every channel you open next lands on this page. Fix it before you pay to send people there.',
    moves: [
      'Roast your listing against today’s top grossing of your category.',
      'Rewrite the title, subtitle and first screenshot from the result.',
      'Localize first in the countries where you already have ratings.',
    ],
    actions: ['app-store-roast', null, null],
    done: 'Your listing is scored and the first screenshot is rewritten.',
    tools: ['app-store-roast'], links: [
      { href: '/playbooks/seo-and-aso', label: 'SEO, GEO & ASO playbook', note: 'Get found on the App Store and in AI answers' },
      { href: '/platform-rules', label: 'Platform rules', note: 'App Store and Play rules, sourced' },
    ],
    playbook: 'seo-and-aso', topic: /app store|\baso\b|store page|store listing|listing|ratings?\b/i, house: { kind: 'app-store', ids: ['readable', 'one-title', 'icon', 'localize'] }, roasts: ['app-store'],
    prompt: 'My App Store page: [link]. Category: [category]. What I changed after the roast: [changes]. What would you rewrite next, and which country would you localize first?',
  },
  {
    id: 'organic', short: 'Organic', title: 'Reach 100 downloads a day, without ads',
    goal: 'At least 100 downloads a day in your target market, before you optimize the onboarding or the paywall.',
    why: 'Below about 100 downloads a day there is not enough data to optimize anything. Views that turn into downloads come first; the hook decides whether anyone watches the rest.',
    moves: [
      'Roast your hooks against the most-viewed app hooks of your category.',
      'Forecast what your content plan could earn in MRR.',
      'Before paying a creator, find the deal that breaks even.',
    ],
    actions: ['hook-roast', 'views-to-mrr', 'creator-deal'],
    done: 'You get about 100 downloads a day or more, from the market you sell in.',
    tools: ['hook-roast', 'views-to-mrr', 'creator-deal', 'influencer-profit'], links: [
      { href: '/playbooks/ugc', label: 'UGC & creators playbook', note: 'Hooks, briefs and creator deals' },
      { href: '/playbooks/organic-growth', label: 'Organic growth playbook', note: 'Founder content and launches' },
    ],
    playbook: 'ugc', topic: /hook|creator|ugc|tiktok|video|content|viral|influencer|launch/i, roasts: ['hook'],
    prompt: 'My app: [what it does, who it’s for]. My three hooks: [hooks]. My content plan: [accounts, posts a week, creators]. Which hook would you post first, and how would you brief a creator?',
  },
  {
    id: 'first-session', short: 'First session', title: 'Win the first session (D1)',
    goal: 'An onboarding that gets a new user to a real result in the first session, and a reason to open the app tomorrow.',
    why: 'The first session decides whether someone opens your app the next day. Every screen before the first result has to earn its place.',
    moves: [
      'Count the screens between install and the first real result. Cut the ones that don’t change that result.',
      'Ask for permissions and sign-up after the first result wherever you can.',
      'End the first session with a reason to return tomorrow: a plan, a streak or a result to check.',
    ],
    actions: ['onboarding-roast', null, null],
    done: 'You know your D1 retention and how many screens stand before the first result.',
    tools: ['onboarding-roast'], links: [
      { href: '/templates', label: 'Templates', note: 'Onboarding and paywall briefs' },
      { href: '/playbooks/onboarding', label: 'Onboarding playbook', note: 'Activation and first value, sourced' },
    ],
    playbook: 'onboarding', topic: /onboarding|activation|first session|first value|sign-?up|day[- ]?1\b|\bD1\b|leave before|drop between|home screen/i, roasts: ['onboarding'],
    prompt: 'Here is my onboarding, screen by screen: [list the screens in order]. The first real result arrives at screen [n]. My D1 retention: [x%]. What would you cut or move first, and what reason to come back tomorrow would you add?',
  },
  {
    id: 'paywall', short: 'Paywall', title: 'Build a paywall that converts',
    goal: 'A paywall laid out like the ones that earn in your category, and one test planned.',
    why: 'The paywall turns attention into revenue. Compare yours with apps that already earn in your category, not with your own taste.',
    moves: [
      'Roast your paywall against the top earners of your category.',
      'Fix the biggest leak first, then test one change at a time.',
      'Work out how many trials a month your MRR goal needs.',
    ],
    actions: ['paywall-roast', null, 'trial-to-paid'],
    done: 'Your paywall is scored, one fix is shipped and one test is planned.',
    tools: ['paywall-roast', 'trial-to-paid'], links: [
      { href: '/paywalls', label: 'Paywall examples', note: 'Real paywalls from top-earning apps' },
      { href: '/templates', label: 'Templates', note: 'Paywall briefs to start from' },
    ],
    playbook: 'paywalls', topic: /paywall|trial|conversion|convert|discount/i, quiz: 'paywalls', house: { kind: 'paywall', ids: ['premium', 'two-plans', 'discount-math'] }, roasts: ['paywall'],
    prompt: 'My paywall: [describe it or paste the roast]. Trial: [length, which plans]. Conversion today: [x% of viewers]. What would you test first, and how long should the test run before I judge it?',
  },
  {
    id: 'retention', short: 'Retention', title: 'Keep them: D7, D30 and renewals',
    goal: 'Where your users drop off, and one test to fix it, before you pay to bring more.',
    why: 'Fix the leak before you pay to fill the bucket. Ads bought for an app that loses its users only buy churn.',
    moves: [
      'Compare your D1, D7 and D30 with apps of your category, using the same definition of retention.',
      'Turn your monthly churn into customer lifetime and revenue per subscriber.',
      'Save one retention test in your workspace and check it a week later.',
    ],
    actions: ['retention-doctor', 'churn-to-lifetime', '/workspace'],
    done: 'You know where users drop off and have one retention test running.',
    tools: ['retention-doctor', 'churn-to-lifetime', 'ltv'], links: [
      { href: '/playbooks/subscriptions', label: 'Subscriptions & retention playbook', note: 'Churn, renewals, refunds and LTV' },
      { href: '/workspace', label: 'Your workspace', note: 'Track your tests and their results' },
    ],
    playbook: 'subscriptions', topic: /retention|churn|renew|refund|\bltv\b|lifetime|cancel|day-30|\bD30\b|repeat use|product-market fit/i, quiz: 'subscriptions', roasts: ['retention'],
    prompt: 'My retention: D1 [x%], D7 [x%], D30 [x%] (definition: [classic or rolling]). Subscription churn: [x% a month]. Where do you think users drop off, and what test would you run first?',
  },
  {
    id: 'paid', short: 'Paid ads', title: 'Scale with paid ads',
    goal: 'Campaigns you scale only once you know when the spend comes back.',
    why: 'Ads multiply what already works. Know what a customer is worth and when a campaign pays back before you raise a budget.',
    moves: [
      'Work out what a paying customer is worth after fees, refunds and churn.',
      'Model when a campaign earns its money back.',
      'Test creatives on a small budget before raising it.',
    ],
    actions: ['ltv', 'ads-to-payback', null],
    done: 'You know your payback month and the customer value it rests on.',
    tools: ['ads-to-payback', 'roas-calculator', 'ltv'], links: [
      { href: '/playbooks/paid-acquisition', label: 'Paid acquisition playbook', note: 'Meta Ads, Apple Ads and ROAS' },
      { href: '/benchmarks', label: 'Benchmarks', note: 'Meta CPM and conversion by category' },
    ],
    playbook: 'paid-acquisition', topic: /\bads?\b|roas|\bcac\b|\bcpi\b|attribution|campaign|payback|meta|search ads|scale/i, quiz: 'acquisition', roasts: [],
    prompt: 'I want to scale with paid ads. Customer value: [LTV after fees and refunds]. Current CPI or CAC: [numbers]. Channel: [Meta, Apple Ads, TikTok]. When would you raise the budget, and what would you test first?',
  },

];

export const COURSE_IDS = COURSE_STEPS.map(s => s.id);
export const courseStep = (id: string) => COURSE_STEPS.find(s => s.id === id);
export const COURSE_PROGRESS_KEY = 'sauce.course.v1';
