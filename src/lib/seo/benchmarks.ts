import tables from '@/data/public-report-tables.json';
import { REPORT_SCOPES } from '@/lib/integrations/report-evidence';

// Public benchmark pages read every number from the dated report tables that the
// mentors already cite. Nothing here is typed by hand, so a page can't drift from its source.

export type Report = keyof typeof tables;
export type TableRef = { report: Report; title: string; slice?: string };
export type ParsedTable = TableRef & { note: string; header: string[]; rows: string[][]; source: string; page?: string };

export const REPORTS: Record<Report, { name: string; short: string; url: string; period: string; mentor: string }> = {
  adapty: { name: 'Adapty, State of Paywalls 2026', short: 'Adapty State of Paywalls 2026', url: 'https://adapty.io/state-of-paywalls/report/', period: 'App Store, October 2025 to September 2026', mentor: 'adapty' },
  'adapty-subscriptions': { name: 'Adapty, State of In-App Subscriptions 2026', short: 'Adapty State of In-App Subscriptions 2026', url: 'https://adapty.io/state-of-in-app-subscriptions-report/', period: '2025 transactions', mentor: 'adapty-subscriptions' },
  'adapty-meta-ads': { name: 'Adapty, State of Meta Ads 2026 (Q3 2026)', short: 'Adapty State of Meta Ads Q3 2026', url: 'https://adapty.io/meta-ads-benchmarks/assets/meta-ads-subscription-apps-q3-2026.pdf', period: 'Q3 2026, July to September', mentor: 'adapty-meta-ads' },
};

export const REPORT_SCOPE = REPORT_SCOPES;

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function getTable(ref: TableRef): ParsedTable {
  const found = tables[ref.report].find(t => t.title === ref.title && (ref.slice === undefined || t.slice === ref.slice));
  if (!found) throw new Error(`Missing benchmark table: ${ref.report} / ${ref.title} / ${ref.slice ?? ''}`);
  const [head, , ...body] = found.rows;
  const page = found.slice.match(/https:\/\/\S+#page=\d+/)?.[0];
  // Meta-ads slices carry the citation and scope; plan slices ("Weekly") are just labels.
  const note = ref.report === 'adapty-meta-ads' ? found.slice.replace(/^Q3 2026 app medians\. Page \d+: \S+\s*/, '') : '';
  const label = ref.report === 'adapty-meta-ads' ? undefined : found.slice || undefined;
  return { ...ref, slice: label, note, header: cells(head), rows: body.map(cells), source: page ?? REPORTS[ref.report].url, page };
}

/** The raw cell, e.g. "2.75 (1.03–6.00; p90 10.36)". */
export function cell(ref: TableRef, row: string, column: string): string {
  const table = getTable(ref);
  const r = table.rows.find(x => x[0] === row);
  const c = table.header.indexOf(column);
  if (!r || c < 0 || r[c] === undefined) throw new Error(`Missing cell ${row} / ${column} in ${ref.title}`);
  return r[c];
}

/** The median part of a cell: "2.75 (1.03–6.00; p90 10.36)" → "2.75". */
export function median(ref: TableRef, row: string, column: string): string {
  return cell(ref, row, column).replace(/\s*\(.*$/, '');
}

/** The middle half of apps, when the cell carries it: "1.03–6.00". */
export function middleHalf(ref: TableRef, row: string, column: string): string | undefined {
  return cell(ref, row, column).match(/\(([^;)]+)/)?.[1];
}

const pct = (v: string) => (v.endsWith('%') ? v : v + '%');
const about = (v: string) => v.replace(/^~/, 'about ');
const num = (v: string) => Number(v.replace(/\s*\(.*$/, '').replace(/[^0-9.]/g, ''));

/** The category with the highest or lowest median in a category × region table. */
function extreme(ref: TableRef, column: string, dir: 'max' | 'min'): { category: string; value: string } {
  const rows = getTable(ref).rows.filter(r => r[0] !== 'All categories');
  const c = getTable(ref).header.indexOf(column);
  const best = rows.reduce((a, b) => (dir === 'max' ? num(b[c]) > num(a[c]) : num(b[c]) < num(a[c])) ? b : a);
  return { category: best[0], value: best[c].replace(/\s*\(.*$/, '') };
}

export const CATEGORIES = ['Education', 'Entertainment', 'Graphics & Design', 'Health & Fitness', 'Lifestyle', 'Photo & Video', 'Productivity', 'Utilities'] as const;
export type Category = (typeof CATEGORIES)[number];
export const categorySlug = (c: string) => c.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-apps';

const r = (ref: TableRef) => ref;
const T = {
  drop: r({ report: 'adapty', title: 'Where users drop (median app, all plans)' }),
  viewPaid: (slice = 'All plans') => r({ report: 'adapty', title: 'A. Paywall view → paid conversion within 30 days, %', slice }),
  trialStart: (slice = 'All plans') => r({ report: 'adapty', title: 'B. Paywall view → trial start, %', slice }),
  trialPaid: (slice = 'All plans') => r({ report: 'adapty', title: 'C. Trial → paid conversion, %', slice }),
  price: (slice: string) => r({ report: 'adapty', title: 'D. Median full subscription price, USD', slice }),
  cancel: r({ report: 'adapty', title: 'E. Trial cancellations (auto-renew turned off), median %', slice: '' }),
  cancelVsPaid: r({ report: 'adapty', title: 'E. Trial cancellations (auto-renew turned off), median %', slice: 'Day-one cancellations vs. trial → paid, by category (all regions)' }),
  trend: r({ report: 'adapty', title: 'F. Median view → paid conversion trend, % (FY runs Oct–Sep)' }),
  revenueShare: r({ report: 'adapty', title: 'G. Share of subscription revenue by plan length, % (Oct 2025–Sep 2026)' }),
  planCount: r({ report: 'adapty', title: 'H. Number of plan lengths on the main paywall, % of paywalls', slice: '' }),
  preselected: r({ report: 'adapty', title: 'I. Pre-selected plan, % of paywalls (Adapty data)' }),
  trialLength: r({ report: 'adapty', title: 'K. Trial length', slice: 'Share of trial starts by trial length, %' }),
  trialLengthPlan: r({ report: 'adapty', title: 'K. Trial length', slice: '3-day vs. 7-day trials by plan, median %' }),
  discountRevenue: r({ report: 'adapty', title: 'L. Discounts', slice: 'Six-month revenue per subscriber after a first-payment discount (full price = $100), same-app comparison' }),
  discountUse: r({ report: 'adapty', title: 'L. Discounts', slice: 'How often apps discount' }),
  ltvCategory: r({ report: 'adapty-subscriptions', title: '12-month LTV by category (all plans combined)' }),
  ltvCountry: r({ report: 'adapty-subscriptions', title: 'LTV by country (median 1-year)' }),
  installLtv: r({ report: 'adapty-subscriptions', title: 'Install LTV (12-month, global median)' }),
  metaOverall: r({ report: 'adapty-meta-ads', title: 'Overall Meta ads benchmarks' }),
  metaMonthly: r({ report: 'adapty-meta-ads', title: 'Monthly auction CPM and link CTR' }),
  metaPlacements: r({ report: 'adapty-meta-ads', title: 'Instagram and Facebook placements' }),
  metaFormat: r({ report: 'adapty-meta-ads', title: 'Video versus image creative' }),
  metaHook: r({ report: 'adapty-meta-ads', title: 'Hook rate, CPM and payer cost' }),
  metaPayback: r({ report: 'adapty-meta-ads', title: 'D7 subscribers and gross payback' }),
  metaCategory: r({ report: 'adapty-meta-ads', title: 'App-category payer costs and ROAS' }),
  metaCountryRoas: r({ report: 'adapty-meta-ads', title: 'Country D7 gross ROAS' }),
  metaCountryCost: r({ report: 'adapty-meta-ads', title: 'Country reach costs' }),
};
export const BENCHMARK_TABLES = T;

export type Stat = { label: string; value: string; detail?: string };
export type Benchmark = {
  slug: string; name: string; title: string; description: string; question: string;
  answer: () => string; stats: () => Stat[]; tables: TableRef[]; reports: Report[];
  playbook: string; tools: string[]; terms: string[]; limits: string; faq: () => { question: string; answer: string }[];
};

const ALL = 'All categories';
const countryLtv = (country: string) => {
  const row = getTable(T.ltvCountry).rows.find(r => r[1] === country);
  if (!row) throw new Error('Missing country LTV ' + country);
  return row[2];
};

export const BENCHMARKS: Benchmark[] = [
  {
    slug: 'paywall-conversion-rate', name: 'Paywall conversion rate',
    title: 'Paywall Conversion Rate Benchmarks 2026: View to Paid by Region and Category',
    description: 'Median 30-day paywall view to paid conversion for subscription apps, by region, category and plan, from Adapty’s State of Paywalls 2026, with the method and its limits.',
    question: 'What is a good paywall conversion rate for a subscription app?',
    answer: () => `The median subscription app converts ${pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'All regions'))} of paywall viewers into payers within 30 days. US apps reach ${pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'US'))}. The middle half of apps sits between ${middleHalf(T.viewPaid(), ALL, 'All')?.replace('–', '% and ')}%. Compare your own 30-day view-to-paid rate, not install-to-paid, which uses a different denominator.`,
    stats: () => [
      { label: 'Median, all regions', value: pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'All regions')), detail: 'Paywall viewers who paid within 30 days' },
      { label: 'United States', value: pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'US')) },
      { label: 'Europe', value: pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'Europe')) },
      { label: 'Top 10% of apps', value: pct(cell(T.viewPaid(), ALL, 'All').match(/p90 ([\d.]+)/)![1]), detail: 'All regions' },
    ],
    tables: [T.viewPaid(), T.trend, T.viewPaid('Weekly'), T.viewPaid('Monthly'), T.viewPaid('Annual')], reports: ['adapty'],
    playbook: 'paywalls', tools: ['subscription-pricing', 'views-to-mrr'], terms: ['trial-to-paid-conversion', 'arpu'],
    limits: 'Medians across qualifying App Store apps, not pooled users. A benchmark is a reference point, not a target: price, audience and traffic source move this number more than layout alone.',
    faq: () => [
      { question: 'How is paywall conversion measured here?', answer: 'The denominator is people who saw the paywall in each app; the numerator is those who paid within 30 days, with or without a trial. Reported values are medians across apps.' },
      { question: 'Why is the US rate higher than other regions?', answer: `The report shows a US median of ${pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'US'))} against ${pct(median(T.drop, 'View → paid (30 days, with or without trial)', 'All regions'))} overall. It does not establish why; price levels, audience and app mix all differ by region.` },
    ],
  },
  {
    slug: 'trial-to-paid-conversion', name: 'Trial to paid conversion',
    title: 'Trial to Paid Conversion Benchmarks 2026 for Subscription Apps',
    description: 'Median free trial to paid conversion for subscription apps by category, region, plan and trial length, from Adapty’s State of Paywalls 2026.',
    question: 'What is a good trial-to-paid conversion rate?',
    answer: () => `The median app converts ${pct(median(T.drop, 'Trial → paid', 'All regions'))} of free trials into paid subscriptions, and ${pct(median(T.drop, 'Trial → paid', 'US'))} in the US. ${extreme(T.trialPaid(), 'All', 'max').category} reaches ${pct(extreme(T.trialPaid(), 'All', 'max').value)} and ${extreme(T.trialPaid(), 'All', 'min').category} ${pct(extreme(T.trialPaid(), 'All', 'min').value)}. Read it together with how many viewers start a trial, since a stricter trial can raise this rate while lowering total payers.`,
    stats: () => [
      { label: 'Median, all regions', value: pct(median(T.drop, 'Trial → paid', 'All regions')) },
      { label: 'United States', value: pct(median(T.drop, 'Trial → paid', 'US')) },
      { label: extreme(T.trialPaid(), 'All', 'max').category, value: pct(extreme(T.trialPaid(), 'All', 'max').value), detail: 'Highest category' },
      { label: extreme(T.trialPaid(), 'All', 'min').category, value: pct(extreme(T.trialPaid(), 'All', 'min').value), detail: 'Lowest category' },
    ],
    tables: [T.trialPaid(), T.trialLengthPlan, T.cancelVsPaid, T.trialPaid('Weekly'), T.trialPaid('Monthly'), T.trialPaid('Annual')], reports: ['adapty'],
    playbook: 'paywalls', tools: ['trial-to-paid', 'subscription-pricing'], terms: ['trial-to-paid-conversion'],
    limits: 'Medians across apps that offer trials. Trial-to-paid alone can mislead: a tighter trial gate can raise it while fewer people pay overall.',
    faq: () => [
      { question: 'Do 3-day or 7-day trials convert better?', answer: `It depends on the plan. For weekly plans the median 1–3-day trial converts ${pct(cell(T.trialLengthPlan, 'Weekly', 'Trial → paid, 1–3-day trial'))} against ${pct(cell(T.trialLengthPlan, 'Weekly', 'Trial → paid, 4–7-day trial'))} for 4–7 days; for monthly plans the longer trial is higher (${pct(cell(T.trialLengthPlan, 'Monthly', 'Trial → paid, 4–7-day trial'))}). These are observational medians, not test results.` },
    ],
  },
  {
    slug: 'trial-start-rate', name: 'Trial start rate',
    title: 'Paywall Trial Start Rate Benchmarks 2026 by Category and Region',
    description: 'How many paywall viewers start a free trial in the median subscription app, by category, region and plan, from Adapty’s State of Paywalls 2026.',
    question: 'What percentage of paywall viewers start a free trial?',
    answer: () => `In apps that offer a trial, the median paywall turns ${pct(median(T.drop, 'View → trial start (apps with trials)', 'All regions'))} of viewers into trial starts, and ${pct(median(T.drop, 'View → trial start (apps with trials)', 'US'))} in the US. ${extreme(T.trialStart(), 'All', 'max').category} is highest at ${pct(extreme(T.trialStart(), 'All', 'max').value)}; ${extreme(T.trialStart(), 'All', 'min').category} is lowest at ${pct(extreme(T.trialStart(), 'All', 'min').value)}.`,
    stats: () => [
      { label: 'Median, all regions', value: pct(median(T.drop, 'View → trial start (apps with trials)', 'All regions')) },
      { label: 'United States', value: pct(median(T.drop, 'View → trial start (apps with trials)', 'US')) },
      { label: extreme(T.trialStart(), 'All', 'max').category, value: pct(extreme(T.trialStart(), 'All', 'max').value), detail: 'Highest category' },
      { label: extreme(T.trialStart(), 'All', 'min').category, value: pct(extreme(T.trialStart(), 'All', 'min').value), detail: 'Lowest category' },
    ],
    tables: [T.trialStart(), T.trialStart('Weekly'), T.trialStart('Monthly'), T.trialStart('Annual')], reports: ['adapty'],
    playbook: 'paywalls', tools: ['trial-to-paid'], terms: ['trial-to-paid-conversion'],
    limits: 'Only apps that offer trials. A higher trial start rate is not better on its own if those trials cancel on day one.',
    faq: () => [],
  },
  {
    slug: 'trial-cancellation-rate', name: 'Trial cancellations',
    title: 'Free Trial Cancellation Benchmarks 2026: How Many Cancel in 24 Hours',
    description: 'The share of subscription app trials that turn off auto-renew within one hour and 24 hours, by region and category, from Adapty’s State of Paywalls 2026.',
    question: 'How many free trial users cancel right away?',
    answer: () => `In the median app, ${pct(cell(T.cancel, 'All regions, all categories', 'Within 1 hour'))} of trials turn off auto-renew within an hour and ${pct(cell(T.cancel, 'All regions, all categories', 'Within 24 hours'))} within 24 hours. Health & Fitness has the fewest day-one cancellations (${pct(cell(T.cancel, 'Health & Fitness, all regions', 'Within 24 hours'))}) and also the highest trial-to-paid rate.`,
    stats: () => [
      { label: 'Cancel within 1 hour', value: pct(cell(T.cancel, 'All regions, all categories', 'Within 1 hour')) },
      { label: 'Cancel within 24 hours', value: pct(cell(T.cancel, 'All regions, all categories', 'Within 24 hours')) },
      { label: 'Europe, 24 hours', value: pct(cell(T.cancel, 'Europe, all categories', 'Within 24 hours')) },
      { label: 'Health & Fitness, 24 hours', value: pct(cell(T.cancel, 'Health & Fitness, all regions', 'Within 24 hours')), detail: 'Lowest category' },
    ],
    tables: [T.cancel, T.cancelVsPaid], reports: ['adapty'],
    playbook: 'paywalls', tools: ['trial-to-paid'], terms: ['trial-to-paid-conversion'],
    limits: 'Turning off auto-renew is not the same as leaving: a user who cancels can keep using the trial. Category comparisons are associations, not causes.',
    faq: () => [],
  },
  {
    slug: 'subscription-prices', name: 'Subscription prices',
    title: 'Subscription App Pricing Benchmarks 2026: Weekly, Monthly, Annual & Lifetime',
    description: 'Median full prices for weekly, monthly, annual and lifetime app subscriptions by category and region, from Adapty’s State of Paywalls 2026.',
    question: 'How much do subscription apps charge?',
    answer: () => `The median full price is ${median(T.price('Weekly'), ALL, 'All')} a week, ${median(T.price('Monthly'), ALL, 'All')} a month and ${median(T.price('Annual'), ALL, 'All')} a year across categories. Lifetime plans sit at ${median(T.price('Lifetime'), ALL, 'All')}. ${extreme(T.price('Monthly'), 'All', 'max').category} charges the most per month (${extreme(T.price('Monthly'), 'All', 'max').value}); ${extreme(T.price('Annual'), 'All', 'min').category} the least per year (${extreme(T.price('Annual'), 'All', 'min').value}).`,
    stats: () => [
      { label: 'Weekly', value: median(T.price('Weekly'), ALL, 'All') },
      { label: 'Monthly', value: median(T.price('Monthly'), ALL, 'All') },
      { label: 'Annual', value: median(T.price('Annual'), ALL, 'All') },
      { label: 'Lifetime', value: median(T.price('Lifetime'), ALL, 'All') },
    ],
    tables: [T.price('Weekly'), T.price('Monthly'), T.price('Annual'), T.price('Lifetime')], reports: ['adapty'],
    playbook: 'paywalls', tools: ['subscription-pricing', 'app-store-fees'], terms: ['arpu', 'annual-plan-discount'],
    limits: 'Full list prices before discounts, converted to USD. A median price says what is common, not what is optimal for your app.',
    faq: () => [],
  },
  {
    slug: 'subscription-plan-mix', name: 'Plan mix',
    title: 'Weekly vs Monthly vs Annual: Subscription Revenue Mix Benchmarks 2026',
    description: 'Which plan lengths earn subscription app revenue, how many plans paywalls show and which plan is pre-selected, by category, from Adapty’s State of Paywalls 2026.',
    question: 'Do weekly or annual plans earn more for subscription apps?',
    answer: () => `Weekly plans earn ${pct(cell(T.revenueShare, 'Overall', 'Weekly'))} of subscription revenue overall, annual ${pct(cell(T.revenueShare, 'Overall', 'Annual'))} and monthly ${pct(cell(T.revenueShare, 'Overall', 'Monthly'))}. Health & Fitness is the exception, with annual at ${pct(cell(T.revenueShare, 'Health & Fitness', 'Annual'))}. Most paywalls show one or two plans, and annual is the most common pre-selected plan (${pct(cell(T.preselected, 'Overall', 'Annual'))}).`,
    stats: () => [
      { label: 'Weekly share of revenue', value: pct(cell(T.revenueShare, 'Overall', 'Weekly')) },
      { label: 'Annual share of revenue', value: pct(cell(T.revenueShare, 'Overall', 'Annual')) },
      { label: 'Paywalls with one plan', value: pct(cell(T.planCount, ALL, '1')) },
      { label: 'Annual pre-selected', value: pct(cell(T.preselected, 'Overall', 'Annual')), detail: 'Share of paywalls' },
    ],
    tables: [T.revenueShare, T.planCount, T.preselected], reports: ['adapty'],
    playbook: 'paywalls', tools: ['subscription-pricing'], terms: ['annual-plan-discount', 'arpu'],
    limits: 'Revenue share reflects which apps sell which plans, not what your app would earn by switching. Layout frequencies do not establish conversion lift.',
    faq: () => [],
  },
  {
    slug: 'trial-length', name: 'Trial length',
    title: 'Free Trial Length Benchmarks 2026: 3-Day vs 7-Day Trials',
    description: 'How long subscription app trials are by category, and how 1–3-day and 4–7-day trials compare on cancellations and conversion by plan, from Adapty.',
    question: 'Should my app offer a 3-day or a 7-day free trial?',
    answer: () => `${pct(cell(T.trialLength, 'Overall', '1–3 days'))} of trial starts are on trials of 1–3 days. Education and Health & Fitness lean longer (${pct(cell(T.trialLength, 'Education', '4–7 days'))} and ${pct(cell(T.trialLength, 'Health & Fitness', '4–7 days'))} on 4–7 days). Longer trials show fewer day-one cancellations on every plan; for monthly and annual plans they also show higher trial-to-paid medians.`,
    stats: () => [
      { label: 'Trials of 1–3 days', value: pct(cell(T.trialLength, 'Overall', '1–3 days')), detail: 'Share of trial starts' },
      { label: 'Trials of 4–7 days', value: pct(cell(T.trialLength, 'Overall', '4–7 days')) },
      { label: 'Annual, 4–7-day trial → paid', value: pct(cell(T.trialLengthPlan, 'Annual', 'Trial → paid, 4–7-day trial')) },
      { label: 'Annual, 1–3-day trial → paid', value: pct(cell(T.trialLengthPlan, 'Annual', 'Trial → paid, 1–3-day trial')) },
    ],
    tables: [T.trialLength, T.trialLengthPlan], reports: ['adapty'],
    playbook: 'paywalls', tools: ['trial-to-paid'], terms: ['trial-to-paid-conversion'],
    limits: 'Observational medians across different apps, not A/B tests. Run your own test before changing trial length.',
    faq: () => [],
  },
  {
    slug: 'subscription-discounts', name: 'Discounts',
    title: 'Do Subscription Discounts Pay Off? First-Payment Discount Benchmarks 2026',
    description: 'Six-month revenue per subscriber after first-payment discounts, renewal impact and how often apps discount, from Adapty’s same-app comparison.',
    question: 'Do introductory discounts increase subscription revenue?',
    answer: () => `In Adapty’s same-app comparison, a subscriber who paid full price earns ${cell(T.discountRevenue, 'Paid full price', '6-month revenue')} over six months against ${cell(T.discountRevenue, 'All discounts', '6-month revenue')} after any first-payment discount. Discounts above 60% fall to ${cell(T.discountRevenue, 'More than 60% off', '6-month revenue')}, with renewal rates ${cell(T.discountRevenue, 'More than 60% off', 'Renewal rate vs. full price, pp').replace('-', '')} points lower. A discount needs enough extra payers to make up the gap.`,
    stats: () => [
      { label: 'Full price, 6 months', value: cell(T.discountRevenue, 'Paid full price', '6-month revenue') },
      { label: 'Any discount', value: cell(T.discountRevenue, 'All discounts', '6-month revenue') },
      { label: 'Up to 30% off', value: cell(T.discountRevenue, 'Up to 30% off', '6-month revenue') },
      { label: 'Apps using discounts', value: pct(cell(T.discountUse, 'Overall', 'Apps using discounts, %')) },
    ],
    tables: [T.discountRevenue, T.discountUse], reports: ['adapty'],
    playbook: 'paywalls', tools: ['subscription-pricing'], terms: ['annual-plan-discount'],
    limits: 'Revenue per subscriber, not total revenue: a discount can still pay off if it brings enough additional subscribers.',
    faq: () => [],
  },
  {
    slug: 'subscription-ltv', name: 'Subscription LTV',
    title: 'Subscription App LTV Benchmarks 2026 by Category and Country',
    description: '12-month subscriber LTV and install LTV by app category, and median one-year LTV by country, from Adapty’s State of In-App Subscriptions 2026.',
    question: 'What is the average lifetime value of a subscription app user?',
    answer: () => `Over 12 months, a subscriber is worth ${about(cell(T.ltvCategory, 'Productivity', 'LTV'))} in Productivity and ${about(cell(T.ltvCategory, 'Entertainment', 'LTV'))} in Entertainment. Per install, the median is ${cell(T.installLtv, 'Health & Fitness', 'Install LTV')} in Health & Fitness and ${cell(T.installLtv, 'Entertainment', 'Install LTV')} in Entertainment. Subscriber LTV and install LTV use different denominators, so compare equal windows.`,
    stats: () => [
      { label: 'Productivity, per subscriber', value: cell(T.ltvCategory, 'Productivity', 'LTV'), detail: '12 months' },
      { label: 'Health & Fitness, per install', value: cell(T.installLtv, 'Health & Fitness', 'Install LTV'), detail: '12 months' },
      { label: 'Switzerland, per subscriber', value: countryLtv('Switzerland'), detail: 'Highest country, 1 year' },
      { label: 'US, per subscriber', value: countryLtv('US'), detail: '1 year' },
    ],
    tables: [T.ltvCategory, T.installLtv, T.ltvCountry], reports: ['adapty-subscriptions'],
    playbook: 'subscriptions', tools: ['ltv', 'churn-to-lifetime'], terms: ['ltv', 'arpu', 'churn-rate'],
    limits: 'Gross revenue as reported, from 2025 transactions. Values marked “~” are approximate in the source. Upfront cash does not establish longer-term LTV.',
    faq: () => [],
  },
  {
    slug: 'meta-ads', name: 'Meta ads for apps',
    title: 'Meta Ads Benchmarks for Subscription Apps 2026: CPM, CTR, CPI & Cost per Payer',
    description: 'Median CPM, link CTR, CPC, hook rate, CPI, cost per trial, cost per paying user and D7 ROAS for subscription apps on Meta, Q3 2026, from Adapty.',
    question: 'What are typical Meta ads costs for a subscription app?',
    answer: () => `In Q3 2026 the median subscription app paid ${cell(T.metaOverall, 'CPM', 'Median')} per thousand impressions, ${cell(T.metaOverall, 'CPI', 'Median')} per install, ${cell(T.metaOverall, 'Cost per trial (D7)', 'Median')} per trial and ${cell(T.metaOverall, 'Cost per paying user (D7)', 'Median')} per paying user, with ${cell(T.metaOverall, 'D7 gross ROAS', 'Median')} seven-day gross ROAS. These are separate medians, not one funnel.`,
    stats: () => [
      { label: 'CPM', value: cell(T.metaOverall, 'CPM', 'Median') },
      { label: 'Cost per install', value: cell(T.metaOverall, 'CPI', 'Median') },
      { label: 'Cost per paying user', value: cell(T.metaOverall, 'Cost per paying user (D7)', 'Median'), detail: 'Day 7' },
      { label: 'Video hook rate', value: cell(T.metaOverall, 'Video hook rate', 'Median') },
    ],
    tables: [T.metaOverall, T.metaFormat, T.metaPlacements, T.metaHook, T.metaMonthly, T.metaCategory], reports: ['adapty-meta-ads'],
    playbook: 'paid-acquisition', tools: ['cpm-calculator', 'roas-calculator', 'ads-to-payback'], terms: ['cpm', 'cost-per-install', 'cac', 'roas'],
    limits: 'App medians with separate distributions: don’t chain them into a synthetic funnel. Meta-reported installs include modelled iOS installs. An above-median cost does not by itself mean an unprofitable account.',
    faq: () => [
      { question: 'Do video or image ads work better on Meta for apps?', answer: `Video ads had a higher median CPM (${cell(T.metaFormat, 'Video', 'CPM')} vs ${cell(T.metaFormat, 'Image', 'CPM')}) and a higher D7 ROAS (${cell(T.metaFormat, 'Video', 'D7 ROAS')} vs ${cell(T.metaFormat, 'Image', 'D7 ROAS')}), while images had the lower cost per payer (${cell(T.metaFormat, 'Image', 'D7 cost per payer')}). These are observational medians, not causal effects.` },
    ],
  },
  {
    slug: 'meta-ads-roas', name: 'Meta ads ROAS and payback',
    title: 'Meta Ads ROAS & Payback Benchmarks for Apps 2026 by Category and Country',
    description: 'Seven-day gross ROAS, payers per $1,000 and cost per paying user on Meta by app category and country, Q3 2026, from Adapty.',
    question: 'What ROAS should a subscription app expect from Meta ads?',
    answer: () => `The median subscription app earned ${cell(T.metaPayback, 'D7 gross ROAS', 'Median')} of its Meta spend back in gross revenue within seven days, with ${cell(T.metaPayback, 'Payers per $1,000', 'Median')} payers per $1,000. Education led categories at ${cell(T.metaCategory, 'Education', 'D7 ROAS')}. By country, the Netherlands reached ${cell(T.metaCountryRoas, 'Netherlands', 'Median D7 ROAS')} and the US ${cell(T.metaCountryRoas, 'United States', 'Median D7 ROAS')}. D7 ROAS is not profit or lifetime value.`,
    stats: () => [
      { label: 'Median D7 gross ROAS', value: cell(T.metaPayback, 'D7 gross ROAS', 'Median') },
      { label: 'Payers per $1,000', value: cell(T.metaPayback, 'Payers per $1,000', 'Median') },
      { label: 'Education', value: cell(T.metaCategory, 'Education', 'D7 ROAS'), detail: 'Best category' },
      { label: 'United States', value: cell(T.metaCountryRoas, 'United States', 'Median D7 ROAS') },
    ],
    tables: [T.metaPayback, T.metaCategory, T.metaCountryRoas], reports: ['adapty-meta-ads'],
    playbook: 'paid-acquisition', tools: ['roas-calculator', 'ads-to-payback'], terms: ['roas', 'payback-period', 'cac'],
    limits: 'Seven-day gross revenue divided by spend, before fees, refunds and taxes. Only 27 countries qualify; the page prints the top 10 and bottom 8.',
    faq: () => [],
  },
];

export function getBenchmark(slug: string) {
  return BENCHMARKS.find(b => b.slug === slug);
}

/** One category's medians across every table that has a row for it. Missing cells stay missing. */
export function categoryProfile(category: Category) {
  const safe = (fn: () => string) => { try { const v = fn(); return v && v !== '—' ? v : undefined; } catch { return undefined; } };
  const metaRow = getTable(T.metaCategory).rows.find(r => r[0] === category);
  return {
    category, slug: categorySlug(category),
    viewToPaid: safe(() => pct(median(T.viewPaid(), category, 'All'))),
    viewToPaidUS: safe(() => pct(median(T.viewPaid(), category, 'US'))),
    trialStart: safe(() => pct(median(T.trialStart(), category, 'All'))),
    trialToPaid: safe(() => pct(median(T.trialPaid(), category, 'All'))),
    cancel24h: safe(() => pct(cell(T.cancelVsPaid, category, 'Canceled within 24h, %'))),
    weekly: safe(() => median(T.price('Weekly'), category, 'All')),
    monthly: safe(() => median(T.price('Monthly'), category, 'All')),
    annual: safe(() => median(T.price('Annual'), category, 'All')),
    lifetime: safe(() => median(T.price('Lifetime'), category, 'All')),
    revenueWeekly: safe(() => pct(cell(T.revenueShare, category, 'Weekly'))),
    revenueMonthly: safe(() => pct(cell(T.revenueShare, category, 'Monthly'))),
    revenueAnnual: safe(() => pct(cell(T.revenueShare, category, 'Annual'))),
    preselectedAnnual: safe(() => pct(cell(T.preselected, category, 'Annual'))),
    shortTrials: safe(() => pct(cell(T.trialLength, category, '1–3 days'))),
    discountedFirstPayments: safe(() => pct(cell(T.discountUse, category, 'First payments sold at a discount, %'))),
    ltv12m: safe(() => cell(T.ltvCategory, category, 'LTV')),
    installLtv: safe(() => cell(T.installLtv, category, 'Install LTV')),
    metaCpm: metaRow?.[1], metaRoas: metaRow?.[2], metaCostPerPayer: metaRow?.[3],
  };
}
export type CategoryProfile = ReturnType<typeof categoryProfile>;

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find(c => categorySlug(c) === slug);
}

/** Flat rows for the downloadable dataset: one line per table cell. */
export function benchmarkDataset() {
  const refs = [...new Map(BENCHMARKS.flatMap(b => b.tables).map(r => [JSON.stringify(r), r])).values()];
  return refs.flatMap(ref => {
    const t = getTable(ref);
    return t.rows.flatMap(row => row.slice(1).map((value, i) => ({
      report: REPORTS[ref.report].short, period: REPORTS[ref.report].period, table: ref.title + (t.slice ? ` · ${t.slice}` : ''),
      segment: row[0], measure: t.header[i + 1], value, source: t.source,
    })));
  });
}
