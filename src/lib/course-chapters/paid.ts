import type { Chapter, LessonSource } from '../course-lessons';

// Step "paid": Scale with paid ads. Six chapters, from deciding whether you are ready to pay for users
// to scaling budgets across networks. Every number is checked against the sources its paragraph cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });

export const chapters: Chapter[] = [
  {
    id: 'ready-to-pay',
    title: 'Are you ready to pay for users?',
    summary: 'The funnel, the unit economics and the learning budget to check before your first ad dollar.',
    minutes: 7,
    intro: 'Paid ads multiply what already works. If your app converts and keeps its users, ads buy growth; if it doesn’t, they buy churn faster. This chapter is the check you run before the first dollar: is the product ready, what is a paying customer worth, and how much money do you need just to learn [kwakyi].',
    sections: [
      {
        h: 'Fix the funnel before you buy traffic',
        p: [
          'Gabe Kwakyi’s warning is blunt: pushing marketing money into a weak product kills it faster, while a product with good conversion, retention and ratings scales once the right creatives are found. Jack Shukman’s team at The Way worked on the product first and only started growth work after three or four months of strong feedback, engagement and retention [kwakyi].',
          'When downloads and usage grow but almost nobody pays, Adam Lyttle locates the weak step in the existing funnel before buying more traffic [lyttle]. Alex Slater goes the same way when ads get attention but nobody subscribes: check product quality, price and trust before you blame the marketing [slater].',
          'Scaling can also change who you buy. When a paywall that used to work loses conversion as ad spending grows, Jake Mor first checks whether scaling changed the audience before treating the old winner as permanent [mor]. So write down your install-to-paid rate and early retention before you start, to see what paid traffic changes.',
        ],
      },
      {
        h: 'What a paying customer is worth',
        p: [
          'Guillem Ros checks lifetime value, margin and payback against acquisition cost before expanding ads; Hevy’s low price is why its paid tests stayed cautious [guillem]. Vitaly from Adapty knows no one who started paid performance before meaningful revenue or investment: in his simple model, breaking even means spending roughly one year of LTV, about $40–60, per customer upfront [payback].',
          'Max Crakanthorp traces the chain from cost per click through paid conversion rate to cost per acquisition, then compares it with what a customer contributes over a consistent payback window [cpa]. His promotion example shows why margin matters: at $100 of revenue and $50 of variable cost, break-even ROAS is 2, and a 30% discount raises it to 3.5 if those costs stay fixed [roas].',
          'Compare like with like. Subscriber LTV and install LTV use different denominators, so align the population, observation window and plan mix before you set either against acquisition cost [ltv]. Jake Mor adds that LTV is an average hiding a wide spread of customers [payback].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-ad-economics.webp' },
      },
      {
        h: 'Budget to learn, not to win',
        p: [
          'Ad platforms learn from conversions, and that learning costs money. On November 14, 2026 Thomas Petit put it plainly: if you cannot commit to 100+ conversions at a high CAC just for the machine to learn, and judge the result over the following weeks, better not even start [budget].',
          'The post he endorsed, by Matt Swulinski, expects a first paid CAC of $500 to $1K and about two months to go from really bad to worth scaling, so the whole test budget is walled off first. Those budgets describe a funded consumer brand, not an indie app, and Thomas endorses the logic rather than every figure [budget].',
          'Thomas’s older view, from 2023, set the bar by spend: below roughly $10-20K a month, algorithm-driven platforms such as Meta, Google and TikTok were in his words doomed to fail, and smaller players should use channels they can run at close scale, such as influencers [petit-2023]. His 2026 post moves the test from a monthly amount to conversion volume, so read the older figure as history [budget].',
          'George Lampropoulos sets a lower entry point from his own apps: a $3K-$5K starting budget and a 10%-15% install-to-paid target, after Meta ads grew two of his apps from about $25K to over $90K in monthly revenue, a self-reported result. He calls these thresholds his experience, not universal rules, so weigh them against the conversion-volume test above [george].',
        ],
      },
      {
        h: 'Keep cash for the payback window',
        p: [
          'Anada Lakra leads with annual plans partly for measurement: the cash arrives right after the 7-day trial, so first-year LTV to CAC per channel is known at once and can be reinvested, while a monthly subscriber may stay one month or 24 [payback]. Cash collected is still not profit: separate when money arrives from refunds, costs and acquisition payback [cash].',
          'Thomas Petit advises gambling only money you can afford to lose, because returns may not come back quickly; one of his clients funded only initiatives promising at least a two-week return [petit-2023]. David Vargas describes the opposite failure: tourists who launch Meta, TikTok and Apple Ads at $100–200 a day and drop most of them after five days [vargas].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/payers.webp' },
      },
    ],
    takeaway: 'Fix the weakest step of your funnel first, know what one paying customer is worth after costs, and start only when you can fund enough conversions for the platform to learn.',
    sources: {
      kwakyi: note('growth-gems-product-before-paid-and-channel-fit'),
      lyttle: d('adam-lyttle', 'Downloads and usage are growing'),
      slater: d('alex-slater', 'Our ads get attention'),
      mor: d('jake-mor', 'Our paywall used to work'),
      guillem: d('guillem-ros', 'Our subscription is inexpensive'),
      payback: note('growth-gems-payback-ltv-and-when-to-pay-for-users'),
      cpa: d('max-crakanthorp', 'How do CPC, paid conversion rate'),
      roas: d('max-crakanthorp', 'What happens to break-even ROAS'),
      ltv: d('adapty-subscriptions', 'Can I compare subscriber LTV'),
      cash: d('adapty-subscriptions', 'Our annual plan collects cash'),
      budget: note('thomas-petit-x-starting-paid-budget'),
      'petit-2023': doc('thomas-petit', 'thomas-sub-club-paid-ua-2023'),
      george: doc('george-lampropoulos', '479f5c8064aeff7b'),
      vargas: note('subscription-playbook-paid-channel-fix-pause-kill'),
    },
    quiz: [
      { q: 'Downloads grow but almost nobody pays. What do Adam Lyttle and Alex Slater check before buying more traffic?', options: ['Which ad network is cheapest', 'The weak step in the funnel: product, price and trust', 'Whether a bigger creator would help', 'The CPM of each placement'], answer: 1, why: 'Adam Lyttle locates the weak step in the existing funnel before increasing acquisition [lyttle], and Alex Slater checks product quality, price and trust before buying more traffic [slater].' },
      { q: 'At $100 of revenue and $50 of variable cost, break-even ROAS is 2. What does a 30% discount do to it if costs stay fixed?', options: ['Lowers it to 1.4', 'Leaves it at 2', 'Raises it to 3.5', 'Raises it to 2.6'], answer: 2, why: 'In Max Crakanthorp’s example, a 30% price discount raises break-even ROAS from 2 to 3.5 when variable costs stay fixed [roas].' },
      { q: 'What does Thomas Petit (November 2026) say you should be able to fund before starting conversion-optimized ads?', options: ['100+ conversions at a high CAC, judged over the following weeks', 'One week at a small daily budget', 'A single winning creative', 'Nothing: start small and scale later'], answer: 0, why: 'If you cannot commit to 100+ conversions at a high CAC just for the machine to learn, better not even start [budget].' },
      { q: 'Why do some founders lead with annual plans when they start paid ads?', options: ['Annual plans are never refunded', 'Ad platforms charge less for annual subscribers', 'Annual cash equals profit', 'Cash arrives after the trial, so first-year LTV to CAC per channel is known at once'], answer: 3, why: 'Anada Lakra leads with annual plans partly for measurement: cash arrives right after the 7-day trial, so first-year LTV to CAC per channel is known at once [payback]. That cash is still not profit [cash].' },
      { q: 'Your paywall converted well, then conversion fell as you scaled ads. What does Jake Mor check first?', options: ['Whether Apple changed its fees', 'Whether scaling changed the audience', 'Whether the paywall colors are wrong', 'Whether to double the budget'], answer: 1, why: 'He checks whether scaling acquisition changed the audience before treating an old paywall winner as permanent [mor].' },
    ],
  },

  {
    id: 'trustworthy-numbers',
    title: 'Tracking and attribution you can trust',
    summary: 'Get purchases to the ad platforms, know how far each report drifts, and judge ads on real payers.',
    minutes: 7,
    intro: 'Every ad platform grades its own homework. Before you let a dashboard decide where the money goes, make sure the purchase reaches the platform, know how far each report usually drifts from your real sales, and keep a number that no platform controls [hannah].',
    sections: [
      {
        h: 'Make the purchase reach the ad platform',
        p: [
          'Robby Frank reconciles purchases, attribution and duplicate events before using an ads dashboard to scale, then looks at results creative by creative rather than at the campaign average [robby]. George Lampropoulos verifies that a real purchase reaches the ad system before he lets a campaign optimize for purchases [george].',
          'When trials look strong in the ad account but paid revenue is weak, Max Crakanthorp audits duplicate events, conversion values and campaign goals before raising spend, then traces trials to paid subscribers [tracking]. The App Mafia course separates the signals used to optimize delivery from the records used to reconcile spend and revenue: delayed, aggregated reporting makes recent results provisional [appmafia].',
        ],
      },
      {
        h: 'Every platform tells its own story',
        p: [
          'When two ad platforms claim the same customers, Tibo reconciles the claimed conversions with actual paying customers, attribution windows and channel overlap; he describes repairing his tracking and checking whether the business could fund further experiments [tibo]. If platforms together claim more conversions than you actually acquired, they cannot all be literal [hannah].',
          'Hannah Parvaz sees the gap everywhere since ATT: a CAC of $42 in one system and $67 in another, or, in examples she cites from David Vargas, 90 trials in the subscription backend against 33 in Meta. She does not try to make them match. She defines the normal disagreement instead: if Meta usually shows 35% fewer trials, investigate when it becomes 70% [hannah].',
          'Gessica Bicego triangulates Meta reports, a mobile measurement partner and blended business results, and shows a 20–40% Meta-versus-MMP gap from her own accounts, which she does not present as an industry benchmark. She rejects any single source as the complete truth [gessica].',
        ],
        fig: { visual: '/research/gessica-meta-2026/attribution-triangulation.webp' },
      },
      {
        h: 'Rank ads on payers, not installs',
        p: [
          'Ad dashboards stop at clicks, installs and cost; what matters happens later, in the app. Airbridge illustrates it with invented example data: a discount ad at $0.70 per install brings 6 subscribers while a founder story ad at $2.10 per install brings 38, at about the same spend. Per subscriber that is roughly $356 against $56: the most expensive install was the cheapest subscriber [airbridge].',
          'The example is a vendor’s sales pitch, but the habit holds: rank ads and campaigns by cost per trial and cost per paying subscriber on matured cohorts, and keep spend per ad comparable before you judge [airbridge]. Hannah Parvaz anchors on the blended number: $200K of spend that brings 4K new payers is a $50 CAC, whatever each platform claims [hannah].',
        ],
        fig: { visual: '/research/airbridge-ad-truth/dashboard-vs-in-app-example.webp' },
      },
      {
        h: 'Attributed is not incremental',
        p: [
          'In Adapty’s report, Meta-attributed installs include a 7-day click and a 1-day view window. In its Q3 2026 data, view-through is a median 1.7% of Meta-attributed installs, highest on Instagram Feed at 3.2%, and attributed views are not measured incremental installs [view].',
          'On Apple Ads, Thomas Petit counts tap-through installs only: if installs and cost per install suddenly improve with no change on your side, check first whether view-through installs are now included [read]. Branded campaigns are the classic trap: Max Crakanthorp warns that branded ROAS is not incremental growth, so separate brand demand from prospecting [brand].',
          'To know whether ads add customers, you need a comparison. Below roughly $5K a day, Gessica Bicego suggests a new-country advertising test that assesses incremental uplift and works backward to a profitable Meta-reported CPA [gessica]. Zach Yadegari judges incremental customers using several attribution signals rather than one [zach].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/attribution.webp' },
      },
    ],
    takeaway: 'Check that purchases reach each platform, learn how far its reports usually drift, and judge ads on paying customers and blended CAC rather than on what a dashboard claims.',
    sources: {
      robby: d('robby-frank', 'My Stripe sales'),
      george: doc('george-lampropoulos', '479f5c8064aeff7b'),
      tracking: d('max-crakanthorp', 'My SaaS Google Ads trial conversion'),
      appmafia: note('appmafia-4-3-6-attribution'),
      tibo: d('tibo-maker', 'Two ad platforms'),
      hannah: note('subscription-playbook-measurement-decisions'),
      gessica: note('gessica-meta-2026-measurement'),
      airbridge: note('airbridge-ad-truth-dashboard-vs-in-app'),
      view: note('adapty-meta-q3-attribution'),
      read: d('thomas-petit', 'My Apple Ads installs and cost'),
      brand: d('max-crakanthorp', 'My Google Ads branded ROAS'),
      zach: d('zach-yadegari', 'Our fitness influencers keep'),
    },
    quiz: [
      { q: 'Meta usually shows 35% fewer trials than your subscription backend. When does Hannah Parvaz say to investigate?', options: ['Immediately: the numbers must match', 'Never: Meta is always right', 'When the gap becomes 70%', 'Only when CPM rises'], answer: 2, why: 'Define the normal disagreement: if Meta usually shows 35% fewer trials, investigate when it becomes 70% [hannah].' },
      { q: 'In Airbridge’s illustrative example, which ad had the cheapest subscribers?', options: ['The discount ad with the cheapest installs', 'The feature demo', 'The founder story ad at $2.10 per install', 'All cost the same per subscriber'], answer: 2, why: 'At about the same spend, the $2.10-per-install founder story ad brought 38 subscribers, roughly $56 each, against about $356 for the discount ad [airbridge].' },
      { q: 'Your Apple Ads installs suddenly look cheaper with no change on your side. What does Thomas Petit check first?', options: ['Whether view-through installs are now counted', 'Whether Apple lowered its prices', 'Whether a keyword went viral', 'Whether your organic rank improved'], answer: 0, why: 'Count tap-through installs only and check whether view-through installs are now included before believing the improvement [read].' },
      { q: 'You spent $200K and acquired 4K new payers, while each platform claims more. What is your blended CAC?', options: ['A $20 CAC', 'An $80 CAC', 'A $500 CAC', 'A $50 CAC'], answer: 3, why: 'Hannah Parvaz’s anchor: $200K of spend for 4K new payers is a $50 CAC, whatever the platforms claim [hannah].' },
      { q: 'Two ad platforms both claim the same customers. What does Tibo do?', options: ['Keep the platform with the higher ROAS', 'Reconcile the claims with actual paying customers, attribution windows and overlap', 'Pause both platforms for good', 'Add a third platform to break the tie'], answer: 1, why: 'He reconciles claimed conversions with actual paying customers, attribution windows and channel overlap [tibo].' },
    ],
  },

  {
    id: 'meta-ads',
    title: 'Meta ads for subscription apps',
    summary: 'Benchmarks, the optimization event, signal volume, account structure and countries, from 2026 data.',
    minutes: 9,
    intro: 'For most subscription apps, Meta is the first paid channel and the one with the most published data. This chapter reads Adapty’s State of Meta Ads 2026 benchmarks, then covers the choices that matter most: the event you optimize for, how much signal you feed the algorithm, how you structure the account for your budget, and where you advertise [base].',
    sections: [
      {
        h: 'What normal looks like on Meta',
        p: [
          'Across Adapty-connected subscription apps in Q3 2026, the median Meta campaign paid $8.87 per thousand impressions, got a 1.51% link click-through rate, and paid $1.84 per install, $25.42 per trial and $64.93 per paying user within 7 days, for a D7 gross ROAS of 39% [base].',
          'Read each line as its own distribution, not as one funnel, and remember that an above-median cost does not by itself mean an unprofitable account. Gross ROAS is revenue before fees, refunds and costs, so it is not profit either [base].',
          'Category changes everything. Health & Fitness had the cheapest median payers at $24.33 and Education the highest D7 ROAS at 87%, while Photo & Video paid $79.68 per payer for a D7 ROAS of 19% [cat]. Compare yourself with your own category before you compare with the overall median.',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/baseline.webp' },
      },
      {
        h: 'Optimize for payers, not cheap trials',
        p: [
          'The event you optimize for changes who Meta buys you. In the same report, Start Trial campaigns had the cheapest trials at $20.28 but paid $57.32 per paying user, while Subscribe campaigns paid $29.75 per trial and $42.77 per payer, with a 75% D7 ROAS against 45% [events].',
          'That comparison is observational: switching the event in your account is not guaranteed to produce the same gap. Compare mature payer costs and D7 ROAS as well as trial costs, then test the event with validated event mapping and enough observed volume [switch].',
          'Marcus Burke shows the same trap at ad level: Ad A at $37 per trial with 36% trial-to-paid costs about $102 per payer, while Ad B at $54 per trial and 61% trial-to-paid costs about $88. The cheaper trial was the dearer customer [marcus].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/events.webp' },
      },
      {
        h: 'Feed the algorithm enough signal',
        p: [
          'Thomas Petit never runs a campaign that cannot reach about 10 optimization events a day; one stuck at two or three a day gets more budget, a different event, or is dropped. Compute daily events from your budget and conversion rate before choosing how deep to optimize [signal].',
          'When trials are plentiful but noisy, Marcus Burke optimizes for trials still active after a cutoff. For one client 15% of cancellations happened within 10 minutes and 30% by hour 10, so those became the cutoffs. He also warns that paywall changes can shrink the signal: when the product team pushed users into the yearly trial, campaigns optimizing for weekly or monthly purchases lost data [signal].',
          'Custom signals come later. Gessica Bicego places sophisticated signal engineering after product-market fit and established spend, starting with trials or qualified trials [gsignal]. On November 6, 2026 Thomas Petit credited her for correcting him: without the basics and a strong creative pipeline, sophisticated signals will most likely make things worse [tsignal].',
          'If trials and direct purchases share one event, maximizing conversions counts them equally and can favor cheap, low-quality trials. Gessica’s proposed fix is a value signal that combines actual purchase proceeds with the expected proceeds of each trial, which needs calibration before you trust it [optimization].',
        ],
        fig: { visual: '/research/gessica-meta-2026/mixed-event-value-signal.webp' },
      },
      {
        h: 'Structure the account for your budget',
        p: [
          'Gessica Bicego frames Meta in three monthly-spend stages: below $50K, $50K–$300K and $300K+. In the first, find one working campaign direction, consolidate delivery and keep operations lean; separate creative types and add campaign types only as spend grows. She presents these as patterns, not rules [ladder].',
          'For the apps she works with, redirect campaigns take roughly 80% of spend and are her usual starting point, while SKAN has not worked for her recently [types]. Thomas Petit names three paid journeys with different measurement, app campaigns, web flows and redirect, and says redirect adoption is quietly soaring in 2026 [journeys].',
          'Practitioners disagree on how much to split. Desmond Ho, who broke even on about $5K of January spend, runs one testing campaign and one scaling campaign for winners; Marcus Burke keeps a web-event campaign beside app campaigns as a hedge, while Thomas Petit warned in the same session against mixing signal sources [structure]. Once a campaign works, Gessica prefers few edits and changes of roughly plus or minus 20% [manage].',
        ],
        fig: { visual: '/research/gessica-meta-2026/monthly-spend-ladder.webp' },
      },
      {
        h: 'Where to advertise: countries and placements',
        p: [
          'Country medians spread widely. In Q3 2026 the Netherlands returned a median 133% D7 gross ROAS and Norway 130%, while the United States ranked 26th of 27 qualifying countries at 33% [country]. Above 100% only means seven-day gross revenue beat media spend; fees, refunds, taxes and operating costs still apply [country].',
          'Adapty sorts countries into quadrants: efficient (cheap reach, high return) such as Portugal, Ireland and Spain; premium such as the Netherlands and France; cheap but slow such as Brazil; expensive and slow such as the United States and the United Kingdom [quadrants]. Use them to pick a bounded localized test, then judge net cohort economics before scaling [nl].',
          'Placements need the same care. Instagram Reels has the lowest link click-through rate, 0.76%, but also the lowest cost per install, $1.32 [placements]. A low CTR alone is no reason to cut a placement: check cost per install and downstream payer outcomes on like-for-like cohorts first [reels].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/quadrants.webp' },
      },
    ],
    takeaway: 'Benchmark against your own category, optimize for the deepest event you can feed about ten times a day, keep the account as simple as your budget, and test countries before moving money.',
    sources: {
      base: note('adapty-meta-q3-baseline'),
      cat: note('adapty-meta-q3-categories'),
      events: note('adapty-meta-q3-events'),
      switch: d('adapty-meta-ads', 'Our Start Trial campaign'),
      marcus: note('marcus-meta-workflows-2026-breakdown-reporting'),
      signal: note('growth-gems-meta-signal-volume-and-qualified-trials'),
      gsignal: note('gessica-meta-2026-signal-engineering'),
      tsignal: note('thomas-petit-x-signal-engineering-fit'),
      optimization: note('gessica-meta-2026-optimization'),
      ladder: note('gessica-meta-2026-spend-ladder'),
      types: note('gessica-meta-2026-campaign-types'),
      journeys: note('thomas-petit-x-app-journey-matrix'),
      structure: note('growth-gems-meta-campaign-structure-and-diversification'),
      manage: note('gessica-meta-2026-campaign-management'),
      country: note('adapty-meta-q3-country-roas'),
      quadrants: note('adapty-meta-q3-quadrants'),
      nl: d('adapty-meta-ads', 'Does 133% D7 ROAS'),
      placements: note('adapty-meta-q3-placements'),
      reels: d('adapty-meta-ads', 'Instagram Reels has low CTR'),
    },
    quiz: [
      { q: 'In Adapty’s Q3 2026 data, which optimization event had the cheapest paying users?', options: ['Start Trial', 'Purchase', 'Subscribe', 'Install'], answer: 2, why: 'Subscribe campaigns paid $42.77 per paying user, against $57.32 for Start Trial and $82.23 for Purchase [events].' },
      { q: 'Marcus Burke’s Ad A costs $37 per trial and Ad B $54. Which is cheaper per paying customer?', options: ['Ad A, because its trials are cheaper', 'Ad B, because far more of its trials pay', 'Both cost the same', 'You cannot tell without the CPM'], answer: 1, why: 'Ad B’s 61% trial-to-paid gives about $88 per payer, against about $102 for Ad A at 36% [marcus].' },
      { q: 'How many optimization events a day does Thomas Petit want a campaign to reach?', options: ['About 1', 'About 10', 'About 100', 'It does not matter'], answer: 1, why: 'He never runs a campaign that cannot reach about 10 events a day, and changes the budget or event of one stuck at two or three [signal].' },
      { q: 'When does Gessica Bicego say sophisticated signal engineering makes sense?', options: ['On the first day of a new account', 'Only when CPMs fall', 'After product-market fit and established acquisition spend', 'Never'], answer: 2, why: 'She places it after product-market fit and established spend, starting with trials or qualified trials [gsignal]; without the basics it will most likely make things worse [tsignal].' },
      { q: 'The Netherlands shows a 133% median D7 gross ROAS. What should you take from it?', options: ['Your expansion there will be profitable', 'Move your whole budget there', 'It is a candidate for a bounded localized test, not proof of profit', 'Nothing at all'], answer: 2, why: 'Use country benchmarks to prioritize a bounded test; country medians are not forecasts, and gross revenue above media spend does not include all costs [nl].' },
      { q: 'Instagram Reels has the lowest link CTR of Meta’s placements. Should you remove it?', options: ['Yes, a low CTR means low-quality users', 'Not on CTR alone: it also has the lowest cost per install, so check payer outcomes', 'Yes, Facebook Feed is always better', 'Only if your CPM is high'], answer: 1, why: 'Reels had a 0.76% link CTR but the lowest CPI, $1.32 [placements]; check downstream payer outcomes before cutting it [reels].' },
    ],
  },

  {
    id: 'creative-testing',
    title: 'Creative production and testing at volume',
    summary: 'Why a few ads carry every account, how to budget tests, and which metrics tell you what works.',
    minutes: 9,
    intro: 'Paid acquisition is largely a creative-testing game: Darius Mora sums it up as volume and speed, because whoever finds the winner first wins. Most ads you make will fail, a few will carry the account, and your job is to find the next winner before the current one fades [hitrate].',
    sections: [
      {
        h: 'A few ads carry the account',
        p: [
          'In Adapty’s Q3 2026 Meta data, only 5.5% of ads met the spend-based winner definition (at least $500 of spend and 10 times the account’s median ad spend), yet they took 81% of the quarter’s spend. In the median account, the top 10% of ads held 68% of spend [conc].',
          'Other datasets agree. The AppsFlyer Creative Optimization Report 2026, shared by Thomas Petit, found that 2% of creatives capture 61% of spend [volume]. Alex Vech scaled Boost App Social on Meta from $100 to $10K a day and estimates that about $800K of his $1.5M to $1.8M total spend was wasted, with roughly one video in 85 carrying the budget [vech].',
          'A winner here is defined by delivery, not profit, so don’t pour money into a few ads by hand. Treat the concentration as a reason to keep a portfolio of distinct creative hypotheses running while you measure real payer economics [win].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/concentration.webp' },
      },
      {
        h: 'Budget the testing, not just the media',
        p: [
          'Gessica Bicego sizes the creative plan from test spend and CPA. Her illustration: a $40 CPA, $480 per concept per day for three days, and 20% of spend set aside for testing, which at $50K a month funds about 7 concepts a month, or 2 a week [test].',
          'Manson Chen suggests about 10–20% of the marketing budget for creative testing and warns against stopping after a winner, because ads fatigue as spend grows. Pok Pok multiplied its creative output tenfold; results stayed flat for a while, then compounded, with Meta trials up over 200% and cost per trial down 70%, as the team reports it [hitrate].',
          'For a starting point by budget, Matej Lancaric’s table, shared by Thomas Petit, suggests about 3 new creatives and 1 new concept a week at $500 a day, and 20+ creatives with 4-5 concepts a week at $10K+ a day. It comes from gaming on AppLovin, so adjust it for Meta and for apps [volume].',
          'Bigger is not automatically better. The largest gaming spenders make thousands of variants a quarter, but AppsFlyer reports rising volume alongside AI use, not that more variants caused better returns: size testing to your budget, test fewer distinct concepts and judge them on payer cost [afvolume]. Gessica’s own example account had monthly success rates from 11.76% to 30% [capacity].',
        ],
        fig: { visual: '/research/gessica-meta-2026/creative-testing-budget.webp' },
      },
      {
        h: 'Test concepts, not tiny variations',
        p: [
          'George Lampropoulos starts with four genuinely different concepts and three to five variations of each: lessons, rankings, reveals or skits that earn the product demonstration [george]. Sometimes the plainest version wins: he reports a simple screen recording of a useful feature as one of his stronger ads [demo].',
          'Felix Boudreau maps ads on two axes, the angle (for Pok Pok: a calm travel tool, a non-addictive tool, an educational tool) and the format (UGC, Notes app, text wall), then fills the untested cells. BetterMe tests AI-generated visual hooks in front of one proven body video, a modular way to test many hooks [grid].',
          'Hector Serrano of Wispr Flow says Meta groups ads that are more than about 60% similar, so lookalikes fatigue faster; he leaves vetted creators free to experiment and found that some of the ugliest long screen recordings performed best. That is his account, not Meta documentation, and Julia Pintar treats loose briefs as a risk for creators without product context [hector].',
          'AI makes production cheap, but output volume alone is not evidence of profitable acquisition. Patrick Stuart-Constant ties production volume to first-party results, human creative judgment and product economics [patrick].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-creative-pyramid.webp' },
      },
      {
        h: 'Read the right metrics',
        p: [
          'Attention metrics are diagnostics, not results. In Adapty’s data, apps in the lowest hook-rate third (about 18%) paid $67 per D7 payer, the middle third (28%) $45 and the top third (34%) $58: a better hook did not steadily buy cheaper payers [hooks]. When hook rate improves but payers get dearer, follow attention through to payer cost, checking auction cost, audience mix and conversion [hookd].',
          'Format tells the same story. Video ads had the higher D7 ROAS, 43% against 31% for images, but images had cheaper payers, $45.02 against $61.15 [formats]. Manson Chen’s rules of thumb for Meta video are a hook rate above 30%, a hold rate around 10% and a link CTR above 1%, all to be read before cost per payer [grid].',
          'When an ad gets cheap impressions but few clicks, Connor Burd keeps the hook that earns attention and tests a clearer transition to the app and its call to action, then compares link CTR and cost per acquired payer [burd]. Before calling an ad fatigued, match the window: Adapty’s median frequency of 1.72 is measured across a quarter, not a week, and is no universal cutoff [freq].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/hooks.webp' },
      },
      {
        h: 'Find angles cheaply and keep the promise',
        p: [
          'For an app going from zero to its first $5K of ad spend, Thomas Petit suggests posting on TikTok first, where a fresh account can publish many weak videos and still surface a good one, then putting money behind the winning hook on Meta [lab]. Zach Yadegari found the move is not automatic: subtle organic influencer integrations failed to translate into paid ads, so he commissioned material made for paid acquisition [zach].',
          'Marcus Burke mines six research pools (Reddit, app-store reviews, social comments, competitor reviews, support tickets and book reviews) for triggers, pains, objections and emotional language, and turns recurring combinations into creative briefs [research]. Ernesto Lopez connects the loop: creator experiments find hooks, paid campaigns test conversion, and strong messages feed back into onboarding [ernesto].',
          'Whatever wins, the app must keep its promise. In one Marcus Burke example, a creative angle comparing the app with ChatGPT grew to 53% of trials while the onboarding never addressed that comparison [fit]. In the same apps, Meta users completed onboarding more often than organic users, by a median gap of 10.7 points, so carry the ad’s promise onto the first screen and the paywall [onboarding].',
        ],
        fig: { visual: '/research/marcus-meta-workflows/ad-onboarding-coherence.jpg' },
      },
    ],
    takeaway: 'Plan for most ads to fail, budget testing as a standing line, test distinct concepts, and judge every creative on cost per paying user, not on hook rate or cheap clicks.',
    sources: {
      hitrate: note('growth-gems-creative-testing-volume-and-hit-rate'),
      conc: note('adapty-meta-q3-concentration'),
      volume: note('thomas-petit-x-creative-volume-by-budget'),
      vech: doc('alex-vech', '92b6b34524238241'),
      win: d('adapty-meta-ads', 'If 5.5% of ads win'),
      test: note('gessica-meta-2026-creative-testing'),
      afvolume: d('appsflyer', 'Top gaming advertisers make'),
      capacity: note('gessica-meta-2026-creative-capacity'),
      george: doc('george-lampropoulos', '479f5c8064aeff7b'),
      demo: doc('george-lampropoulos', 'e0a663e0cb40e3c4'),
      grid: note('growth-gems-ad-creative-formats-and-benchmarks'),
      hector: note('hector-serrano-open-briefs-creative-diversity'),
      patrick: d('patrick-stuart-constant', 'We can generate unlimited creatives'),
      hooks: note('adapty-meta-q3-hooks'),
      hookd: d('adapty-meta-ads', 'Our hook rate improved'),
      formats: note('adapty-meta-q3-formats'),
      burd: d('connor-burd', 'My Meta ad gets cheap impressions'),
      freq: note('adapty-meta-q3-frequency'),
      lab: note('growth-gems-organic-tiktok-as-angle-lab-before-paid'),
      zach: d('zach-yadegari', 'Can I run a subtle organic'),
      research: note('marcus-meta-workflows-2026-audience-research'),
      ernesto: d('ernesto-lopez', 'Should organic creators, influencers'),
      fit: note('marcus-meta-workflows-2026-onboarding-fit'),
      onboarding: d('adapty-onboarding', 'Do users from Meta ads'),
    },
    quiz: [
      { q: 'In Adapty’s Q3 2026 Meta data, what share of spend went to the 5.5% of ads that met the winner definition?', options: ['5.5% of spend', '25% of spend', '81% of spend', '50% of spend'], answer: 2, why: 'Those 5.5% of ads took 81% of Q3 spend, and the winner definition is about delivery, not profit [conc].' },
      { q: 'Your hook rate improved but paying users got more expensive. What do you do?', options: ['Keep optimizing for hook rate', 'Follow attention through to payer cost: auction cost, audience mix and conversion', 'Switch every ad to images', 'Raise the budget'], answer: 1, why: 'Follow attention through to payer cost and revenue instead of optimizing hook rate alone [hookd]; in Adapty’s data the top hook-rate third paid $58 per payer, more than the middle third’s $45 [hooks].' },
      { q: 'Which is true of video versus image ads in Adapty’s Q3 2026 data?', options: ['Video won on every metric', 'Images had higher D7 ROAS and cheaper payers', 'Images had cheaper payers, video the higher D7 ROAS', 'They performed the same'], answer: 2, why: 'Images paid $45.02 per payer for a 31% D7 ROAS; video paid $61.15 for 43% [formats].' },
      { q: 'How does George Lampropoulos structure a first creative test?', options: ['One concept with twenty small variations', 'Four genuinely different concepts with a few variations each', 'Only polished studio videos', 'Whatever the agency proposes'], answer: 1, why: 'He starts with four genuinely different concepts and three to five variations each [george].' },
      { q: 'Why does Thomas Petit suggest posting on TikTok before a first Meta test?', options: ['TikTok ads are always cheaper', 'Meta refuses new advertisers', 'A fresh account can publish many weak videos and still surface a hook worth funding', 'TikTok reports revenue better'], answer: 2, why: 'A fresh TikTok account can publish many weak videos and still surface a good one; then put money behind that hook on Meta [lab].' },
      { q: 'One ad angle brings 53% of trials but the onboarding never mentions it. What does Marcus Burke propose?', options: ['Pause that angle', 'Address that promise before the paywall and check winning promises against the onboarding', 'Launch more angles to dilute it', 'Raise the price'], answer: 1, why: 'The angle comparing the app with ChatGPT grew to 53% of trials; he proposes addressing that objection before the paywall [fit].' },
    ],
  },

  {
    id: 'apple-ads',
    title: 'Apple Ads: paying for search intent',
    summary: 'Setup, campaign structure, breakeven bids, placements and scaling, from Thomas Petit’s playbook.',
    minutes: 8,
    intro: 'Apple Ads sell the top of App Store search results to people already looking for an app like yours. AppsFlyer’s 2026 index ranks it first among ad networks for iOS non-gaming apps, which AppsFlyer attributes to search intent [pi]. Most of this chapter comes from Thomas Petit and from an unofficial 2026 playbook, not written or endorsed by him, that synthesizes his public Apple Ads work since 2016 [before].',
    sections: [
      {
        h: 'Before the first dollar',
        p: [
          'Before any spend, Thomas Petit confirms three things: attribution works (the app sends Apple’s AdServices token, and trials or revenue are visible per keyword), the unit economics hold by country after Apple’s fee and VAT, and the store page converts. He uses Advanced, never Basic, because Basic hides the search terms [start].',
          'The playbook built from his work adds an illustrative floor: under about $1 of value per US install, paid acquisition will not work yet for a subscription app, so fix monetization first. That figure is the playbook author’s example, not a measured benchmark [before].',
          'Don’t assume search drives most downloads, either. Apple removed its claim that 65% of App Store downloads happen right after a search, and Sensor Tower estimates for 31 large US Apple Ads advertisers put organic search at 26.5% and Apple Ads at 24.3% of installs, with large differences by category [sources].',
        ],
        fig: { visual: '/research/thomas-petit-x/ios-install-sources.webp' },
      },
      {
        h: 'One structure, four campaigns',
        p: [
          'The structure drawn from Thomas’s work: per country, Brand, Competitor and Generic campaigns on Exact match, plus one low-bid Discovery campaign with Broad and Search Match. Every Exact keyword is added as an Exact negative in Discovery, brand first, so Discovery only finds new terms [structure].',
          'Report brand and non-brand as separate channels. Most brand installs would have happened anyway, so blending them flatters your results [brand]. On November 11 Thomas called that split table stakes after 20 years of evidence on search ads [sources].',
          'Still bid on your own name, at a low bid in its own ad group, so a competitor’s ad does not sit above your organic result [brand]. When your ad and your organic listing appear together, Apple shows screenshots 1-3 in the ad and 4-6 in the organic listing, so make screenshots 4-6 work on their own [branddoc].',
        ],
      },
      {
        h: 'Bid to breakeven',
        p: [
          'Compute breakeven per trial start from matured cohorts, after Apple’s fee and VAT, multiply it by the keyword’s trial starts per tap, and compare the result with the keyword’s actual average cost per tap, not with your bid. Young cohorts understate value, so keep a margin while data is young [bids].',
          'When you already win the top slot, you may be paying more than you need to. At 80% or more first-slot impression share, test a bid about 20% lower for a week. These are operating rules of thumb, not audited benchmarks [bids].',
          'Apple’s sales advice often pushes Maximize Conversions. It is Search Match with an average target CPA that optimizes installs and cannot see trials or revenue, so Thomas tests it only as a discovery source in its own campaign, with brand and Exact keywords as negatives [maxconv]. In December 2025 he called it a new useless option, an opinion at launch rather than a measured comparison [useless].',
        ],
      },
      {
        h: 'Placements and reading results',
        p: [
          'Thomas ranks placements for performance: search results on generic and competitor terms first, the product-page ad at the bottom of a listing next (very low volume but high-quality users), and the Today tab last, an icon-only brand play bought by giants. Apple’s second search slot, in position three, brings fewer but stickier users he calls explorers [tiers].',
          'Skip the Today tab and the Search tab unless a large app can fund a real test with meaningful spend, on/off periods and brand-search lift, never judged on last click. His 2021 Search tab test, which he found dreadful, was a small early sample on CPM pricing; placements are now cost per tap [today].',
          'When you read results, count tap-through installs only. Since 2024 view-through installs are included in Apple’s totals and since 2026 they are its default view, yet many of them would have happened anyway, especially on brand [readdoc].',
        ],
      },
      {
        h: 'Scale search without losing money',
        p: [
          'Search volume is finite, but few apps reach that ceiling; the usual limit is your own return target. Thomas scales in order: remove self-imposed limits, raise share of voice on short-tail terms still under breakeven, add long-tail and second-language keywords, add countries where organic users already pay, raise bids inside breakeven, then improve relevance with intent-matched custom product pages [scale].',
          'Measure what the ads add. The playbook’s test pauses brand and non-brand campaigns separately for a week and compares total App Store search installs and trial starts with the week before. Apple Ads does not lift organic keyword rank in any useful way; ranking is an ASO and ratings problem [incr].',
          'The App Mafia course frames the same split: a branded campaign defends visibility while a generic campaign reaches new searchers, and neither should be assumed profitable from downloads alone. Keep the two groups distinguishable and evaluate payer value by group [appmafia].',
        ],
      },
    ],
    takeaway: 'Wire attribution and know your breakeven before you bid, keep brand apart from non-brand, stay on search results, and count tap-through installs only.',
    sources: {
      pi: note('appsflyer-pi-2026-ios-non-gaming'),
      before: doc('thomas-petit', 'thomas-asa-before-spend'),
      start: d('thomas-petit', 'I\'m about to start Apple Search Ads'),
      sources: note('thomas-petit-x-ios-install-sources'),
      structure: d('thomas-petit', 'How should I structure my Apple Ads'),
      brand: d('thomas-petit', 'Should I bid on my own app name'),
      branddoc: doc('thomas-petit', 'thomas-asa-brand-defense-screenshots'),
      bids: d('thomas-petit', 'How do I calculate my breakeven bid'),
      maxconv: d('thomas-petit', 'Apple\'s rep told me'),
      useless: doc('thomas-petit', 'thomas-x-max-conversions-useless'),
      tiers: note('growth-gems-apple-ads-placement-tiers-2026'),
      today: d('thomas-petit', 'Should my indie app test Apple Ads'),
      readdoc: doc('thomas-petit', 'thomas-asa-reading-results'),
      scale: d('thomas-petit', 'My Apple Ads spend has plateaued'),
      incr: doc('thomas-petit', 'thomas-asa-incrementality-scaling'),
      appmafia: note('appmafia-4-3-7-apple-search-ads'),
    },
    quiz: [
      { q: 'Which Apple Ads option does Thomas Petit never use?', options: ['Advanced', 'Exact match', 'Basic, because it hides the search terms', 'A Discovery campaign'], answer: 2, why: 'He uses Advanced, never Basic, because Basic hides search terms [start].' },
      { q: 'Where do Broad and Search Match belong in his structure?', options: ['Only in a low-bid Discovery campaign', 'In the Brand campaign', 'In every campaign', 'Nowhere: they are always off'], answer: 0, why: 'Brand, Competitor and Generic run on Exact match, plus one low-bid Discovery campaign with Broad and Search Match, with every Exact keyword as a negative there [structure].' },
      { q: 'You hold 80% first-slot impression share on a profitable keyword. What does the rule of thumb suggest?', options: ['Double the bid', 'Pause the keyword', 'Switch it to Maximize Conversions', 'Test a bid about 20% lower for a week'], answer: 3, why: 'At 80% or more first-slot impression share, test a bid about 20% lower for a week [bids].' },
      { q: 'Why report brand and non-brand Apple Ads separately?', options: ['Most brand installs would have happened anyway', 'Apple requires it', 'Brand keywords are never worth bidding on', 'Non-brand installs cannot be attributed'], answer: 0, why: 'Brand installs are mostly not incremental, so never blend them into non-brand results [brand].' },
      { q: 'What does Maximize Conversions optimize for?', options: ['Paying subscribers', 'Installs, without seeing trials or revenue', 'Revenue per tap', 'Organic keyword rank'], answer: 1, why: 'It is Search Match with an average target CPA that optimizes installs and cannot see trials or revenue [maxconv].' },
      { q: 'Where should a performance budget on Apple Ads go first?', options: ['The Today tab', 'Search results on generic and competitor terms', 'The Search tab', 'Product-page ads only'], answer: 1, why: 'His tier list ranks search results on generic and competitor terms highest and the Today tab lowest [tiers].' },
    ],
  },

  {
    id: 'scale-and-diversify',
    title: 'Scaling budgets and adding networks',
    summary: 'Raise spend in steps, hedge against one platform, pick the next network and decide when to cut one.',
    minutes: 8,
    intro: 'Once one channel pays back, the questions change: how fast to raise the budget, how much to depend on one platform, and which network to add next. Scaling exposes everything a small test hid, from creative fatigue to a single account ban [vech].',
    sections: [
      {
        h: 'Raise spend in steps',
        p: [
          'Max Crakanthorp scales in stages: validated economics and tracking first, a short KPI scorecard, a few prioritized changes, and more spend only when results meet the business target and budget is the real constraint [maxscale]. Gessica Bicego discourages needless edits to working campaigns and prefers budget changes of roughly plus or minus 20%, about twice a week on small accounts [manage].',
          'To scale winners, Manson Chen moves them into an evergreen campaign with cost or bid caps and a very high daily budget, so the cost goal limits spend rather than the budget; lowest-cost bidding holds costs less well as budgets rise [structure].',
          'More spend needs more creative. Gessica plans the creative pipeline before raising spend, because a bigger budget needs enough capacity to replace fading winners [capacity]. And watch who you are buying now: when conversion falls as spend grows, Jake Mor checks whether the audience changed [mor].',
        ],
        fig: { visual: '/research/gessica-meta-2026/creative-capacity-spend.webp' },
      },
      {
        h: 'Don’t build on one ad account',
        p: [
          'Alex Vech grew Boost App Social almost entirely on Meta, then went through six to eight Meta bans and sold the app for seven figures, partly to escape that platform risk [vech]. His advice is to budget for failed creative experiments and concentration risk alongside your current winners [vechd].',
          'Marcus Burke keeps at least one campaign optimizing web events beside his app campaigns, so budget can shift when Meta breaks one product, as when placement targeting failed and prices spiked for 10–15 of his client apps. Thomas Petit warned against mixing signal sources, so treat this as a hedge rather than a default [structure].',
          'George Lampropoulos made the same point from the founder side in October 2026: he pulled back marketing spend to build systems and infrastructure, because the goal is a business, not a one-legged system that makes money through ads [georgescale].',
        ],
      },
      {
        h: 'Choose the next network',
        p: [
          'AppsFlyer’s 2026 Performance Index ranks Apple Ads first for iOS non-gaming apps, then Meta Ads, Google Ads and TikTok for Business [pi]. On Android non-gaming, Google Ads leads, followed by Meta Ads and TikTok for Business [pia].',
          'A rank is not a return. The 2026 power rank combines install volume with the change in advertisers’ spend; it does not measure ROAS, retention or profit for any app [rank]. Use it to shortlist, then test one higher-ranked alternative with a fixed budget, a payer-cost metric and a refund or retention guardrail [next].',
        ],
        fig: { visual: '/research/appsflyer-performance-index-2026/ios-non-gaming.webp' },
      },
      {
        h: 'TikTok and Google',
        p: [
          'On TikTok, a TikTok France representative says Spark Ads, which sponsor an organic video, beat all of TikTok’s benchmarks, and Matej Lancaric starts with a very broad audience and lowest-cost optimization. Mimo only made TikTok work in 2024, after many tries, using fresh creatives distinct from its Meta ones [tg]. Anada Lakra found TikTok the weakest channel for intent and loyalty [payback].',
          'Platforms also break. David Vargas saw TikTok CPIs of $27.50 against $3–5 on Meta after TikTok merged two campaign types, with TikTok reporting 80–100% fewer installs than App Store Connect. Those figures come from his client accounts over limited windows [vargas].',
          'Google App Campaigns give no keyword choice, and brand searches can inflate their results. Lucas Moscon, whose company sells the tracking links this needs, describes enhanced app campaigns: web campaigns that redirect to the store, unlocking keyword-level Search and YouTube Shorts placements, starting with brand defense and aiming for about 10 primary conversions per campaign per day [eac]. On Google iOS campaigns, Ashley Black adds that without substantial video you limit reach [tg].',
        ],
      },
      {
        h: 'Fix, pause or kill a channel',
        p: [
          'Before blaming a channel, David Vargas runs seven checks: conversion within category benchmarks, enough optimization events (about 10 a day or 50 a week), 8–10 live creatives, channel minimums (Moloco needs about $500 a day, and $50 a day cannot test 35 Apple Ads keywords), measurement, the audience actually delivered, and the setup [vargas].',
          'Then decide: fix what is yours, pause a channel after an external break, and kill it for a structural cost gap, zero incrementality or a CAC above any plausible LTV, with a dated retest for anything you paused [vargas].',
          'Don’t judge a channel on CPM. Northbeam data shared by Thomas Petit showed Meta CPMs about 28% above their 2025 average while first-time CAC fell about 33% and blended ROAS rose about 34%, and Thomas calls CPM a red flag whenever quoted without context. Those accounts are mostly e-commerce, not apps [cpm].',
          'Keep ads on brand while you scale. Thomas Petit warns against tarnishing the brand to buy cheap users who don’t retain, and Pok Pok built a brand department after fast Meta growth brought it the wrong users [brandperf].',
        ],
        fig: { visual: '/research/thomas-petit-x/meta-cac-roas-2026.webp' },
      },
    ],
    takeaway: 'Scale in measured steps with creative ready, hedge against a single platform, add one network at a time judged on payer cost, and cut channels with a written diagnosis rather than a CPM.',
    sources: {
      vech: doc('alex-vech', '92b6b34524238241'),
      maxscale: d('max-crakanthorp', 'When should I scale Google Ads'),
      manage: note('gessica-meta-2026-campaign-management'),
      structure: note('growth-gems-meta-campaign-structure-and-diversification'),
      capacity: note('gessica-meta-2026-creative-capacity'),
      mor: d('jake-mor', 'Our paywall used to work'),
      vechd: d('alex-vech', 'Ads work but depend'),
      georgescale: doc('george-lampropoulos', 'fb6e71fb7a25cc1b'),
      pi: note('appsflyer-pi-2026-ios-non-gaming'),
      pia: note('appsflyer-pi-2026-android-non-gaming'),
      rank: d('appsflyer', 'AppLovin ranks'),
      next: d('appsflyer', 'Our iOS non-gaming subscription app'),
      tg: note('growth-gems-tiktok-and-google-app-ads'),
      payback: note('growth-gems-payback-ltv-and-when-to-pay-for-users'),
      vargas: note('subscription-playbook-paid-channel-fix-pause-kill'),
      eac: note('subscription-playbook-google-enhanced-app-campaigns'),
      cpm: note('thomas-petit-x-meta-cpm-vs-cac-2026'),
      brandperf: note('growth-gems-brand-and-performance-together'),
    },
    quiz: [
      { q: 'What does an AppsFlyer Performance Index rank measure?', options: ['ROAS for your app', 'Install volume combined with the change in advertisers’ spend', 'Profit per network', 'Retention of paid users'], answer: 1, why: 'The 2026 power rank combines install volume with quarter-over-quarter ad-spend change; it does not measure ROAS, retention or profit [rank].' },
      { q: 'Your iOS subscription app runs only on Meta and you want a second network. How do you test it?', options: ['Move half the budget to the top-ranked network', 'Test one higher-ranked alternative with a fixed budget, a payer-cost metric and a refund or retention guardrail', 'Launch every network at once', 'Wait until Meta stops working'], answer: 1, why: 'Test one higher-ranked alternative such as Apple Ads, Google Ads or TikTok with a fixed budget, a payer-cost metric and a guardrail [next].' },
      { q: 'Meta CPMs rose while first-time CAC fell in Northbeam’s data. What does that teach you?', options: ['A CPM change alone is not a verdict on a channel', 'Rising CPM always means losses', 'CAC is meaningless', 'Always buy the cheapest CPM'], answer: 0, why: 'Indexed to their 2025 averages, CPM was up about 28% while first-time CAC fell about 33% and ROAS rose about 34% [cpm].' },
      { q: 'Before blaming a channel, how much optimization-event volume does David Vargas want?', options: ['One event a week', 'About 10 a day or 50 a week', 'A thousand a day', 'None: budget is all that matters'], answer: 1, why: 'Among his seven checks: about 10 optimization events a day or 50 a week [vargas].' },
      { q: 'How does Manson Chen scale winning Meta ads?', options: ['Raise the budget on lowest-cost bidding', 'Duplicate them into new ad accounts', 'Move them to an evergreen campaign with cost or bid caps and a high daily budget', 'Turn off every other ad'], answer: 2, why: 'He moves winners into an evergreen campaign with bid or cost caps and a very high daily budget, so the cost goal limits spend [structure].' },
      { q: 'What risk did Alex Vech’s growth on Meta alone expose?', options: ['Platform concentration: repeated Meta bans', 'Running too many networks', 'CPMs that were too low', 'Trials that were too long'], answer: 0, why: 'After six to eight Meta bans he sold, partly to escape platform risk [vech]; budget for concentration risk alongside your winners [vechd].' },
    ],
  },
];
