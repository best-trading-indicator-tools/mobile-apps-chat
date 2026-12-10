import type { Chapter, LessonSource } from '../course-lessons';

// Step "price": set your price before the paywall. Six chapters, from reading your category's prices to
// testing a new one. Every number in a paragraph, a right answer or a `why` is carried by a source that
// the same text cites (tests/course-chapters.test.ts).

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });
const paywallRule = (id: string): LessonSource => ({ kind: 'house', house: 'paywall', id });
const bench: LessonSource = { kind: 'data', id: 'paywall-bench' };

// Sources shared by several chapters.
const S = {
  bench,
  'house-price': paywallRule('price'),
  'slater-tests': doc('alex-slater', 'slater-blueprint-pricing-tests'),
  'web-checkout': doc('alex-slater', 'slater-blueprint-web-checkout'),
  bongoo: note('bon-goo-pricing-trial-lessons-2026-11-19'),
  increases: note('growth-gems-price-increases-and-market-audits'),
  payback: note('growth-gems-payback-ltv-and-when-to-pay-for-users'),
  intl: note('growth-gems-international-pricing-and-localization'),
  tolan: note('subscription-playbook-conference-tolan-onboarding-2026'),
  daphne: note('subscription-playbook-usage-churn-diagnosis'),
  'josh-minutes': doc('josh-mohrer', 'a61419c593369418'),
  'hevy-2023': doc('guillem-ros', 'd4488736b0420ab6'),
  hallam: doc('rob-hallam', 'f12f0e92d4d624bd'),
  'vahe-survey': d('vahe-baghdasaryan', 'A pricing survey says'),
} satisfies Record<string, LessonSource>;

export const chapters: Chapter[] = [
  {
    id: 'category-benchmarks', title: 'What your category charges, and how to read it', minutes: 7,
    summary: 'The real weekly, monthly and annual prices in Health & Fitness, what a benchmark can and cannot tell you, and why copying a leader is not a plan.',
    intro: 'Price is the number every other decision depends on: it decides what a user is worth, and so what you can spend to get one. Before you invent a number, look at what people in your category already pay, then decide how far your app, as it is today, can stand from that middle.',
    sections: [
      {
        h: 'Start from the prices your users already see',
        p: [
          'Your most useful first reference is the price on paywalls your future users already scroll past. In the 2026 iOS benchmark for Health & Fitness, the median US annual price is $35.99, the middle half of apps charge between $24.99 and $49.99 a year, and the 90th percentile sits at $79.99 [bench]. Anything far above that range has to explain itself.',
          'Shorter plans follow the same logic. The median weekly price is $5.99 and the median monthly price is $9.99, with most monthly prices between $4.99 and $12.99 [bench]. Four weekly payments already cost more than one month: Tammy Taw of Google Play describes weekly plans as the offer for lower-intent users who have not bought after several paywall views, not a bargain for your most motivated ones [weekly].',
          'A second benchmark slices the same prices by how much the app earns: the median US annual price goes from $34.99 for apps under $500 a month to $59.99 at $100K–$1M, the median monthly price in the $100K–$500K band rises from $9.99 to $12.49, and weekly plans top out around $7–8. Bigger apps charge more, not less — and its author recommends a price test every 6–9 months rather than a single reprice [ml-prices].',
        ],
        fig: { chart: 'price-medians' },
      },
      {
        h: 'Price for where your app is today',
        p: [
          'A benchmark mixes apps of every age, many with thousands of ratings, steady traffic and years of tuning. David Attias’s rule for a new, small app, repeated in 17 of the 20 live roasts he recorded: 80 to 100 dollars a year, or 8 a week, is too much; 40 to 60 a year fits; and 2 dollars a month is too little to live on [house-price]. It is his judgment from reviewing young apps, not a measured result.',
          'Sviat Hnizdovskyi names $49.99, $59.99 and $89.99 as yearly “sweet spots” he has seen, and presents them as examples, not a study [sviat]. His lowest point is where the benchmark’s middle half ends [bench]. So the useful question is not “what is the right price” but “which two or three prices are worth testing first”.',
        ],
      },
      {
        h: 'Do not copy a leader’s price list',
        p: [
          'Copying the top app’s paywall feels safe. In one roast, David recognized a pricing and discount sequence borrowed from QUITTR and warned that the bigger app has more knowledge of its users and more traffic, so copying its offers does not copy the conditions that make them work [borrowed]. Lino Leighton makes the same point: use a competitor’s structure to form hypotheses, then test the offer on your own audience [lino].',
          'Experts differ on where to start. Vitaly of Adapty says that for a brand-new app he would launch with prices matched to competitors and talk to many customers [vitaly]. Alex Slater is stricter: he tests prices instead of copying them, because price and plan changes can move revenue by 20 to 100%, against about 5 to 10% for copy, colours and images [slater-tests]. Both end in the same place: your own test decides.',
        ],
      },
      {
        h: 'What a benchmark cannot tell you',
        p: [
          'A benchmark is a median across many apps, not a forecast for yours. Adapty’s own guidance on its subscription report is to align the population, the time window and the plan mix before comparing anything, and to keep report figures apart from calculations on your own cohorts [adapty-ltv].',
          'Revenue screenshots hide even more. Rob Hallam says his business reached about $250k in revenue over 21 months, yet his own share after costs and the split between founders was just under $100k before tax [hallam]. When you compare your price with someone else’s, compare what they keep, not what they show.',
        ],
      },
    ],
    takeaway: 'Use your category’s real prices as the starting range, adjust for how young your app is, and let your own test, not a leader’s price list, set the final number.',
    sources: {
      bench: S.bench, weekly: note('growth-gems-default-plan-by-highest-arpu'), 'house-price': S['house-price'],
      'ml-prices': note('monetization-ladder-2026-prices'),
      sviat: note('growth-gems-early-paywall-tests-big-swings-first'),
      borrowed: doc('david-attias', 'roast-2026-03-24-benefits-and-borrowed-pricing'),
      lino: d('lino-leighton', 'Should I copy a successful competitor'),
      vitaly: note('growth-gems-start-with-hard-paywall-and-trial'), 'slater-tests': S['slater-tests'],
      'adapty-ltv': d('adapty-subscriptions', 'Can I compare subscriber LTV'), hallam: S.hallam,
    },
    quiz: [
      { q: 'In the 2026 Health & Fitness benchmark, what is the median US annual price?', options: ['$35.99', '$59.99', '$79.99', '$24.99'], answer: 0, why: 'The median US annual price on Health & Fitness iOS paywalls is $35.99; the middle half of apps sits between $24.99 and $49.99 [bench].' },
      { q: 'Your app is new and has few ratings. Which yearly price range does David Attias’s live-roast rule consider a fit?', options: ['$80 to $100 a year', '$40 to $60 a year', '$2 a month', '$8 a week'], answer: 1, why: 'In 17 of his 20 roasts: 40 to 60 dollars a year fits a new app, 80 to 100 is too much and 2 dollars a month too little [house-price].' },
      { q: 'Why does David warn against copying a bigger app’s pricing sequence?', options: ['Apple rejects identical prices', 'The bigger app has more traffic and knows its users better, so its offers rest on conditions you do not have', 'Copied prices always convert worse', 'Users notice and leave bad reviews'], answer: 1, why: 'He warned that the larger app has more user knowledge and traffic, so copying its offer sequence does not reproduce those conditions [borrowed].' },
      { q: 'According to Alex Slater, which kind of change usually moves revenue the most?', options: ['Paywall colours', 'Button copy', 'Prices and plans', 'Images'], answer: 2, why: 'He reports that price and plan changes can move revenue 20 to 100%, against about 5 to 10% for copy, colours and images [slater-tests].' },
      { q: 'A founder posts an impressive revenue screenshot. What should you compare your own numbers with?', options: ['The revenue they show', 'What they keep after costs, splits and tax', 'Their download count', 'Their App Store rank'], answer: 1, why: 'Rob Hallam kept just under $100k of about $250k in revenue once costs and the split between founders were taken out [hallam].' },
    ],
  },

  {
    id: 'plan-mix', title: 'Weekly, monthly or annual: choosing your plans', minutes: 8,
    summary: 'What each plan length is for, what actually sells after onboarding, and how anchors make the plan you want look like the obvious choice.',
    intro: 'Choosing plan lengths is a pricing decision in disguise. The same app earns very differently depending on whether most people pay weekly, monthly or once a year, and the plan your paywall pushes changes who buys.',
    sections: [
      {
        h: 'What actually sells',
        p: [
          'In Adapty’s 2026 onboarding report, weekly plans dominate: 62% of apps sell mostly weekly plans to people who went through their onboarding, only 17% sell mostly annual, and the median app’s sales are 71% weekly [onb-mix]. Region matters too: the US has the largest annual share, 19% of the median app’s sales, while APAC is 84% weekly [onb-mix].',
          'Health & Fitness is the exception: 35% of its apps sell mostly annual plans and 29% mostly weekly [onb-mix], and on its paywalls the annual plan is the one preselected 63.5% of the time [bench]. In fitness, annual is the norm your users already know; in most other categories, weekly is.',
        ],
      },
      {
        h: 'Why founders push the annual plan',
        p: [
          'Annual plans bring cash early, and answers early. Anada Lakra leads with annual partly for measurement: the money arrives right after a 7-day trial, so he knows first-year value per channel at once, while a monthly subscriber might stay one month or 24 [payback]. Daniel Layfield calls moving people to annual perhaps the best tactic for apps used for a limited time, such as learning to code: one card charge instead of twelve means fewer payment failures, and some people renew [annual-short].',
          'But cash up front is not a business. Bon Goo reports that about a third of his yearly subscribers turned off renewal soon after buying, and that his revenue and his recurring revenue told different stories [bongoo]. Adapty’s rule is the same: separate when the money arrives from what you keep after refunds, costs and acquisition [subs].',
          'Josh Mohrer’s Wave shows how the two can coexist: its subscribers split roughly evenly across weekly, monthly and annual plans, but annual dominates revenue, and most daily revenue comes from renewals [wave].',
        ],
      },
      {
        h: 'When weekly earns more',
        p: [
          'Annual is not always the best default. Nick Godwin says that for apps with high volume but low conversion or retention, the plan that earns the most per user is rarely annual. In one such app, defaulting to a $5.99 weekly plan instead of a $24.99 annual plan with a 3-day trial cut the annual share from 14.7% to 11.0%, yet raised revenue per user at day 60 by 4.3% [weekly].',
          'Tammy Taw of Google Play adds that weekly plans suit people who have not bought after several paywall views, and that in the US a weekly plan costs about 2.5 times the monthly price per month [weekly]. David Attias leans the other way for new apps: two plans at most, the yearly one on the left and preselected, a point he makes in 10 of his 20 sessions [house-plans]. The disagreement is about context, so choose your default on revenue per paywall viewer, not habit.',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-weekly-default.webp' },
      },
      {
        h: 'Anchors, decoys and the plan nobody buys',
        p: [
          'Some plans exist to make another look cheap. Bon Goo’s weekly plan made only 3% of his revenue; its job was to make the yearly plan look like a deal [bongoo]. Alex Slater anchored QUITTR’s yearly plan against a 90-day goal: at $14.99 a month, three months cost about $45, so a yearly plan at about $44.99 felt like the safer buy. He adds that any timeline you show must be honest for what your product can deliver [anchor].',
          'Kirill Potekhin of Adapty finds that plans priced in the middle do not improve conversion and hurt revenue, while higher prices go with higher lifetime value; Andy Carvell suggests a premium anchor, such as a lifetime plan Headspace once offered at about $400, which also makes the other plans look cheaper [plan-mix]. Lifetime plans cut both ways: Jake Mor warns they attract users who would have stayed anyway [payback], Josh Mohrer avoids them [josh-minutes], and Babbel’s Julie Hansen says Babbel sells a lot of them for a dip-in, dip-out learning job [babbel].',
          'Whatever you choose, show what each plan includes. David’s current advice, refined on November 4, is a comparison table before the paywall that explains why yearly is better for the user, with clear billed prices and only genuine savings [plans-table].',
        ],
      },
    ],
    takeaway: 'Pick plan lengths for how your users use the app, default to the plan that earns the most per paywall viewer, and use anchors honestly.',
    sources: {
      'onb-mix': doc('adapty-onboarding', 'adapty-onboarding-plan-mix'), bench: S.bench, payback: S.payback,
      'annual-short': note('growth-gems-annual-plans-for-short-use-cases'), bongoo: S.bongoo,
      subs: d('adapty-subscriptions', 'Our annual plan collects cash'), wave: doc('josh-mohrer', '1ec734af21e926e2'),
      weekly: note('growth-gems-default-plan-by-highest-arpu'), 'house-plans': paywallRule('two-plans'),
      anchor: doc('alex-slater', 'slater-blueprint-plan-price-anchor'), 'plan-mix': note('growth-gems-plan-mix-and-premium-options'),
      'josh-minutes': S['josh-minutes'], babbel: note('subscription-playbook-conference-babbel-burner-2026'),
      'plans-table': d('david-attias', 'Before the paywall, how should I explain annual'),
    },
    quiz: [
      { q: 'In Adapty’s 2026 onboarding report, what share of the median app’s sales after onboarding are weekly plans?', options: ['About 71% of its sales', 'About 17% of its sales', 'About 35% of its sales', 'About 19% of its sales'], answer: 0, why: 'The median app’s mix is 71% weekly, and 62% of apps sell mostly weekly plans [onb-mix].' },
      { q: 'Which category is the exception, with more apps selling mostly annual plans than mostly weekly?', options: ['Health & Fitness', 'Productivity', 'Photo & Video', 'Entertainment'], answer: 0, why: 'In Health & Fitness, 35% of apps sell mostly annual plans and 29% mostly weekly [onb-mix].' },
      { q: 'Why does Anada Lakra lead with annual plans?', options: ['Apple takes a smaller cut on annual plans', 'Cash arrives right after the trial, so first-year value per channel is known at once', 'Annual subscribers never cancel', 'Annual plans need no paywall'], answer: 1, why: 'The money arrives right after the trial, so he can compare first-year value with acquisition cost per channel straight away [payback].' },
      { q: 'In Nick Godwin’s high-volume, low-conversion example, what happened when the paywall defaulted to the weekly plan?', options: ['The annual share fell, but revenue per user at day 60 rose 4.3%', 'Revenue per user fell 4.3%', 'The annual share rose', 'Nothing measurable changed'], answer: 0, why: 'The annual share fell from 14.7% to 11.0%, yet revenue per user at day 60 rose 4.3% [weekly].' },
      { q: 'Bon Goo’s weekly plan brought in only a small share of his revenue. What was it for?', options: ['Making the yearly plan look cheap', 'Catching heavy users', 'Replacing the free trial', 'Selling in Asia'], answer: 0, why: 'It brought 3% of revenue; its job was to make the yearly plan look cheap [bongoo].' },
    ],
  },

  {
    id: 'new-vs-established', title: 'Pricing a new app versus an established one', minutes: 8,
    summary: 'Why a young app cannot charge like a leader, why many founders still price high and test down, the case for starting cheap, and how established apps raise prices.',
    intro: 'The same app can deserve different prices at different ages. Early on you have few ratings, little proof and an offer people do not know yet; later you have reviews, retention data and a product that has earned its price. Price for the stage you are in, and know which camp you are choosing when experts disagree.',
    sections: [
      {
        h: 'A new app has to earn its price',
        p: [
          'David Attias’s most repeated paywall note, in 17 of his 20 recorded roasts, is to price for where the app is: 80 to 100 dollars a year is too much for a new app, while 40 to 60 fits [house-price]. In an October roast he questioned a €60 annual price for an organizing app because its advantage over Google Photos was not visible on the store page and parts of the experience failed [prove].',
          'The fix he asks for is not always a lower price. It is making your advantage over the familiar alternative visible in the screenshots, the title and the preview, instead of needing a spoken explanation, before you defend a premium [prove]. Oliver Brocato’s experience at Tabs points the same way: a more premium presentation went with a higher price, though his account cannot separate the effect of the price from the rest [premium].',
        ],
      },
      {
        h: 'Price high, then test down',
        p: [
          'Many founders start above the middle on purpose. Jack Friks launched a new app at $39.99 a year or $6.99 a month and, to people who called it expensive, answered that overpricing beats underpricing: you can test prices down, and a higher anchor leaves room for win-back offers of around 50% [friks]. A 2020 Mobile Dev Memo episode built on Thomas Petit’s tests went further, arguing that the highest tested price usually wins because the few people who pay are not very price-sensitive; read it as a strong generalization from selected tests [increases].',
          'Adapty’s data leans the same way. On one slide of monthly-subscription lifetime value by price tier, high-priced plans led in every region, for example US $28.3, $47.3 and $56.2 from the low to the high tier [ltv]. Refunds barely move with price: 2.92% for low-priced plans, 3.24% for mid-range and 2.94% for high-priced, a small gap on a slide with no sample or period [refunds].',
          'Be careful with the discount half of that plan. Alex Slater reports that an abandoned-checkout discount paywall drove most of QUITTR’s revenue, by his own estimate [checkout]. David’s position since August 2026 is the opposite: do not stack a second, cheaper paywall right after the first is dismissed, even though his earlier sessions praised it [no-second]. His newer view is the advice he gives today; Alex’s remains a self-reported case.',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-ltv-by-price.webp' },
      },
      {
        h: 'The case for starting cheap',
        p: [
          'Not everyone agrees with pricing high. Guillem Ros launched Hevy Pro at $3 a month or $24 a year, deliberately cheaper than rivals as the new entrant, and let the earlier free users keep Pro to avoid complexity and anger [hevy-2021]. He later explained that he traded aggressive price experiments for trust and an easy recommendation between friends: the cheap price became part of how Hevy spread [hevy-referral].',
          'The cost showed up elsewhere. At those prices, lifetime value did not support profitable Meta or TikTok ads, so Hevy relied on store rankings and influencers rather than paid ads [hevy-2023]. Saurav, a B2B founder, saw growth speed up right after cutting his price from $179 to $99 a month, but other changes happened at the same time, so it is his reading, not proof [saurav]. Starting cheap can work when your growth does not depend on paid ads.',
        ],
      },
      {
        h: 'Raising prices once you have proof',
        p: [
          'An established app has evidence a new one lacks. Tibo raised Tweet Hunter from $9 to $49 over roughly a year while improving the product, and churn fell; he advises keeping existing customers on their old price and comparing cohorts by price, and admits that price, product and customers changed together [tibo]. Runna found its US prices of $17.99 a month and $109.99 a year low compared with the UK, benchmarked competitors in its vertical, and moved to $19.99 and $119.99 [increases].',
          'If your annual price has not moved in a while, Daniel Layfield suggests raising the monthly plan first to widen the annual discount, instead of cutting the annual price [increases]. Nicole reports a 20% price rise that came with better conversion and revenue per download, and asks herself why: one observation is a hypothesis to test, not a rule [nicole]. Vahe Baghdasaryan’s condition for any premium tier is that it matches real added value and support [vahe-mature].',
        ],
      },
    ],
    takeaway: 'Price a new app for the proof it has, choose deliberately between starting high and testing down or starting cheap for word of mouth, and raise prices only alongside real added value.',
    sources: {
      'house-price': S['house-price'], prove: doc('david-attias', 'roast-2026-10-19-differentiation-and-price'),
      premium: d('oliver-brocato', 'Will charging more make'), friks: doc('jack-friks', '3d83df1a1c6eeb3a'), increases: S.increases,
      ltv: visual('/research/growth-gems-talks/adapty-ltv-by-price.webp'), refunds: visual('/research/growth-gems-talks/adapty-refund-by-price.webp'),
      checkout: d('alex-slater', 'Is an abandoned checkout discount paywall'), 'no-second': paywallRule('no-second-paywall'),
      'hevy-2021': doc('guillem-ros', 'c18b16116a8c35c7'), 'hevy-referral': doc('guillem-ros', 'ef87da7367ed2497'), 'hevy-2023': S['hevy-2023'],
      saurav: note('saurav-salesrobot-bootstrapped-saas-channels-2026-11-19'), tibo: doc('tibo-maker', '961a80db43db3b93'),
      nicole: doc('nicole', 'c340b397ffae6b02'), 'vahe-mature': doc('vahe-baghdasaryan', 'mature-app-growth'),
    },
    quiz: [
      { q: 'What does David ask an app to do before it defends a premium annual price?', options: ['Add a free version', 'Make its advantage over the familiar alternative visible in its screenshots, title and preview', 'Drop to a monthly plan only', 'Add a third plan'], answer: 1, why: 'He questioned a premium annual price while the advantage over alternatives such as Google Photos was unclear, and asked for it to be visible in the screenshots, title and preview [prove].' },
      { q: 'Why did Jack Friks prefer overpricing to underpricing his new app?', options: ['Apple ranks expensive apps higher', 'He could test prices down, and a higher anchor leaves room for discount offers', 'Cheap apps get rejected in review', 'His running costs were very high'], answer: 1, why: 'He launched at $39.99 a year and argued that a higher anchor leaves room for win-back offers of around 50% while still making money [friks].' },
      { q: 'What is David Attias’s current position on a second, cheaper paywall shown right after the first is dismissed?', options: ['Always add one', 'Do not stack it: that is his position since August 2026, though earlier sessions praised it', 'Only on Android', 'Only together with a trial'], answer: 1, why: 'Since August 2026 he advises against stacking a second, cheaper paywall; his earlier sessions praised the discounted second offer [no-second].' },
      { q: 'What did Hevy’s low price cost it, according to Guillem Ros?', options: ['Its App Store featuring', 'Profitable paid ads: lifetime value did not cover Meta or TikTok ads', 'Its users’ trust', 'Its Android launch'], answer: 1, why: 'At Hevy’s prices, lifetime value did not support profitable Meta or TikTok ads [hevy-2023].' },
      { q: 'Tibo raised Tweet Hunter’s price and churn fell. Why can’t you conclude that the price rise caused it?', options: ['Price, product quality and the customer mix changed at the same time', 'Churn was never measured', 'The rise was too small to matter', 'Only old customers paid the new price'], answer: 0, why: 'It was not a controlled experiment: price, product quality, customers and timing changed together [tibo].' },
    ],
  },

  {
    id: 'what-you-keep', title: 'What you keep: store fees, AI costs and margin', minutes: 8,
    summary: 'Store commissions, web checkout, AI and server costs, heavy users, and the margin that is left to pay for growth.',
    intro: 'The price on your paywall is not the money you keep. The store takes a cut, taxes and payment fees take more, and if your app runs on AI models every active user costs you something. Work out what is left before you decide what you can spend to win a user.',
    sections: [
      {
        h: 'The store’s cut',
        p: [
          'Alex Slater puts Apple’s standard commission at 30% and advises joining Apple’s Small Business Program immediately: below $1M in yearly proceeds, the commission drops to 15% [web-checkout]. Thomas Petit computes his break-even ad bids from matured cohorts after Apple’s fee and VAT, so taxes come off before you judge any channel [petit].',
          'Since October 2026, apps on EU storefronts may also offer an alternative checkout or a web link-out next to Apple’s in-app purchase. The commissions, standard or reduced, are 26% or 15% for Apple’s purchase, 20% or 10% for an alternative in-app provider, and 15% or 10% for a web link-out; a payment provider then adds roughly 5% on a €9.99 subscription [eu].',
        ],
      },
      {
        h: 'Is web checkout worth it?',
        p: [
          'Run the numbers before you switch. In a worked example on a hundred thousand euros of EU sales, with 5% provider fees and 5% fewer purchases, Apple’s standard rate keeps €74k while a web link-out keeps €76k, and Apple’s purchase wins three of the four comparisons [eu]. Small apps on the 15% rate probably should not bother unless they need pricing Apple does not support [eu].',
          'Outside the EU the trade-off can look different. Alex Slater reports a Reset test that sent buyers to pay through Stripe, at about 3% in fees, instead of Apple: it converted less but earned almost double the revenue per user [web-checkout]. Whether you may point users to an outside payment depends on the storefront and on Apple’s current rules, which differ by region and have changed [web-checkout].',
          'The largest head-to-head sample lands between the two: across a large paywall-platform dataset, web checkout earns 19% more revenue per paywall viewer and wins 67% of tests despite about 15% fewer purchases — and in Apple’s Small Business Program it is probably not worth it [ml-web].',
        ],
      },
      {
        h: 'AI and server costs grow with your users',
        p: [
          'A classic app costs almost nothing per extra user; an AI app does not. Tolan’s co-founder Ajay Mehta found from its first model bill that every conversation cost money, so growth hurt margins; its tiers, from Lite up to a $200 a month Unlimited plan, now follow the cost to serve [tolan]. Josh Mohrer first sold Wave by blocks of minutes because API costs were high, then switched to subscriptions once it was clear people did not want to count minutes [josh-minutes].',
          'Phil Carter says AI costs make several tiers a necessity: a basic plan with non-AI features and a taste of AI, and a pro plan with full usage. Sylvain Gauchet adds a case where an ad with an aggressive intro offer brought cheap buyers who used so many tokens that the team removed the offer, built nine pricing tiers and tightened AI limits [ai-tiers].',
          'Fixed costs can stay tiny while model costs do not. Pieter Levels reports running all his sites and apps for about $300 a month, but about $8k once his $7k monthly GPU bill is added [levels]. Rob Hallam’s business spent $2k on AI tokens in a single month [hallam].',
        ],
        fig: { visual: '/research/founder-visuals/pieter-operating-costs.webp' },
      },
      {
        h: 'Heavy users and usage limits',
        p: [
          'Averages hide the users who cost the most. Tolan launches expensive new capabilities on its top tiers first and moves them down as costs fall; the lesson Sauce draws from its case is to estimate the cost to serve each tenth of your subscribers, from the lightest to the heaviest, before you add an unlimited tier [tolan]. In plan form: cap AI usage per plan, measure token cost per user by acquisition source, and check that no ad’s promise attracts heavy free usage [ai-tiers].',
          'For a free entry point, Marc Lou prefers limited credits, a time-limited trial or a standalone free tool over a permanent free plan, because a solo founder has to weigh the support it creates against how many free users ever convert [marc-free]. Josh Mohrer offers only a small free allowance, and still argues against skimping on model quality to save money [josh-models].',
        ],
      },
      {
        h: 'Margin decides what growth you can buy',
        p: [
          'Margin is what pays for ads, creators and tools. Max Crakanthorp’s example: at $100 of revenue and $50 of variable cost, you break even when ads return twice what they cost; a 30% discount raises that to 3.5 times if your costs stay the same [max-promo]. Every discount you run eats into the same margin.',
          'Ernesto Lopez reminds that higher revenue per user does not automatically mean higher profit once acquisition and running costs are counted [ernesto]. Guillem Ros learned it with Hevy: at its low prices, lifetime value did not cover paid ads, so the app had to grow without them [hevy-2023].',
          'The same arithmetic tells you how much a price rise can cost you. Nathan Perdriau, who runs paid ads for ecommerce brands, divides the price change by the price change plus your contribution margin: on his 47.5% margin, a 10% rise breaks even even if volume drops by nearly 20%, while a 20% discount needs a 73% volume lift just to stand still. He tests a new price in one country for at least 4 weeks rather than in a split test. For a subscription, run the sum on what is left after the store’s cut, and watch renewals too, which his formula ignores [perdriau-price].',
        ],
      },
    ],
    takeaway: 'Subtract the store’s cut, taxes, payment fees and, for AI apps, the cost to serve your heaviest users: the margin that is left decides both your price and the growth you can afford.',
    sources: {
      'perdriau-price': note('nathan-perdriau-price-and-returns-break-even-volume-2026-12-09'),
      'web-checkout': S['web-checkout'], petit: d('thomas-petit', 'How do I calculate my breakeven bid'),
      'ml-web': note('monetization-ladder-2026-web-checkout'),
      eu: note('subscription-playbook-eu-alternative-payments-2026'), tolan: S.tolan, 'josh-minutes': S['josh-minutes'],
      'ai-tiers': note('growth-gems-ai-app-pricing-tiers-and-costs'), levels: doc('pieter-levels', '0d7fe626cdd1541a'), hallam: S.hallam,
      'marc-free': doc('marc-louvion', '791b7243904f0e25'), 'josh-models': doc('josh-mohrer', '1632865fd4ff2edc'),
      'max-promo': d('max-crakanthorp', 'What happens to break-even ROAS'), ernesto: doc('ernesto-lopez', '4250d2bfdb80308a'), 'hevy-2023': S['hevy-2023'],
    },
    quiz: [
      { q: 'Below what level of yearly proceeds does Apple’s Small Business Program cut the commission to 15%?', options: ['$1M in yearly proceeds', '$100k in yearly proceeds', '$10M in yearly proceeds', '$5M in yearly proceeds'], answer: 0, why: 'Alex Slater: join it immediately; the commission is 15% instead of 30% below $1M in yearly proceeds [web-checkout].' },
      { q: 'In the EU worked example, why do small apps probably not need web checkout?', options: ['Once provider fees and lost purchases are counted, Apple’s purchase wins three of the four comparisons', 'Web checkout is banned in the EU', 'Users refuse to pay on the web', 'Apple charges more on web purchases than in the app'], answer: 0, why: 'With 5% provider fees and 5% fewer purchases, Apple’s purchase wins three of four comparisons, and apps on the 15% rate probably should not bother [eu].' },
      { q: 'What did Tolan learn from its first model bill?', options: ['Every conversation cost money, so growth hurt margins', 'AI costs were negligible', 'Ads were its biggest cost', 'Free users never used the AI'], answer: 0, why: 'Ajay Mehta found that every conversation cost money, so growth hurt margins, and Tolan’s tiers now follow the cost to serve [tolan].' },
      { q: 'Before adding an unlimited tier to an AI app, what should you estimate first?', options: ['The cost to serve each tenth of your subscribers, from lightest to heaviest', 'Your competitor’s price', 'Your App Store rating', 'Your number of features'], answer: 0, why: 'The lesson drawn from Tolan’s case is to estimate the cost to serve per subscriber decile before adding an unlimited tier [tolan].' },
      { q: 'At $100 of revenue and $50 of variable cost, what does a 30% discount do to the return on ad spend you need to break even?', options: ['It rises to 3.5', 'It stays at 2', 'It falls to 1.5', 'It rises to 5'], answer: 0, why: 'Break-even ROAS goes from 2 to 3.5 when a 30% discount is applied and costs stay fixed [max-promo].' },
    ],
  },

  {
    id: 'country-pricing', title: 'Prices by country', minutes: 7,
    summary: 'Why one price does not fit every country, how fast-growing apps group markets into tiers, and how to check where your users really pay.',
    intro: 'The same price does not mean the same thing everywhere [hirsch]. The countries where you get downloads, the countries where people pay and the countries where ads pay back are often not the same list, so your price has to follow your buyers, not your install chart.',
    sections: [
      {
        h: 'One price does not fit every country',
        p: [
          'Max Hirsch puts it bluntly: you leave money on the table if you do not localize prices, because $20 in the US is not $20 in Argentina [hirsch]. David Attias’s live-roast rule says the same in 6 of his 20 sessions: show prices in the user’s currency, adapt them to local buying power and translate the paywall for your main markets [house-local].',
          'The price is not the only thing to localize. David once paid $320 for a Ukrainian creator’s video that reached 1.2M views but brought few sales, and concluded he had misunderstood the audience; he proposed lifetime offers for adults and a short trial for younger viewers, without a follow-up result [ukraine]. Test how people actually buy in a country before you buy reach there.',
        ],
      },
      {
        h: 'Group countries into tiers',
        p: [
          'Fast-growing apps do not tune every country one by one. Nick Godwin describes three tiers: the US, sometimes Canada and the UK, at the highest price; a second tier where conversion and lifetime value step down; and everyone else at the lowest acceptable price [intl].',
          'How precisely you set them depends on your scale. Matt Long of Duolingo describes a spectrum from copying global brands’ prices, through user talks, experiments and purchasing-power adjustments, to economists’ demand curves that only pay off at large scale; curator Sylvain Gauchet prefers a price index built from a basket of comparable apps [intl]. Jake Mor adds that New York and California often bring 40 to 50% of US revenue, though charging differently inside one country may be limited by store rules or law [intl].',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-tiered-markets.webp' },
      },
      {
        h: 'Localize the paywall before the rest',
        p: [
          'Kirill Potekhin of Adapty reports that localized paywalls convert 27% better on average than non-localized ones, so he would translate the paywall first [intl]. It is a vendor average from a company that sells localization, and the slide shows no method, markets or period [l10n].',
          'Smaller markets can surprise you. Vitaly cites an app that localized for Brazilian Portuguese and found Brazil to be its top country for lifetime value [intl]. Bon Goo found that most of his money came from one country, and his lesson was to localize for it [bongoo]. Runna went the other way: it found its US prices low next to the UK and raised them [increases].',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-localization.webp' },
      },
      {
        h: 'Check where users really pay back',
        p: [
          'Cheap installs are not cheap customers. AppsFlyer finds emerging-market Android installs the cheapest in its data, but those markets also show some of the steepest drops in the first week and the lowest share of payers; judge a market by revenue per install for your genre, then test it with a capped budget [appsflyer].',
          'Rich markets are not automatically the best either. In Adapty’s Meta ads report for Q3 2026, only 27 countries qualified for the seven-day return ranking, and the US ranked 26th and Australia 27th; these are medians across apps, before fees, refunds and taxes [country-roas]. Vahe Baghdasaryan separates country from activation, plan mix and retention before he reads any pricing result [vahe-survey].',
        ],
      },
    ],
    takeaway: 'Show prices in local currency, group countries into a few price tiers, localize the paywall first, and judge each market by what its users pay, not by what its installs cost.',
    sources: {
      hirsch: doc('max-hirsch', '7da9a0e8d90b02db'), 'house-local': paywallRule('local-currency'),
      ukraine: doc('david-attias', 'x-archive-1950459346141213061'), intl: S.intl,
      l10n: visual('/research/growth-gems-talks/adapty-localization.webp'), bongoo: S.bongoo, increases: S.increases,
      appsflyer: d('appsflyer', 'Android installs in India are super cheap'),
      'country-roas': visual('/research/adapty-meta-q3-2026/country-roas.webp'), 'vahe-survey': S['vahe-survey'],
    },
    quiz: [
      { q: 'How does Nick Godwin suggest pricing many countries?', options: ['Group them into three tiers by steps in conversion and lifetime value', 'Tune each country by hand', 'Use the US price everywhere', 'Use the lowest price everywhere'], answer: 0, why: 'Tier one at the highest price, tier two at the next step-change in conversion and lifetime value, the rest at the lowest acceptable price [intl].' },
      { q: 'Adapty reports a conversion gain for localized paywalls. How should you read it?', options: ['+27% on average, a vendor figure with no method shown', 'A guaranteed gain for every app', 'An audited, independent study', 'Proof that you must translate the whole app first'], answer: 0, why: 'Localized paywalls converted 27% better on average in Adapty’s data; the slide gives no method, markets or period, and the vendor sells the feature [l10n].' },
      { q: 'Emerging-market Android installs are very cheap. How should you judge such a market?', options: ['By revenue per install and retention for your genre, testing it with a capped budget', 'By install cost alone', 'By download volume', 'By the number of reviews'], answer: 0, why: 'Cheap markets also show steep early drops and few payers, so judge them by revenue per install and test with a capped budget [appsflyer].' },
      { q: 'In Adapty’s Q3 2026 Meta report, where did the US rank among the qualifying countries for seven-day return on ad spend?', options: ['26th of the 27 countries', '1st of the 27 countries', '5th of the 27 countries', '10th of the 27 countries'], answer: 0, why: 'Only 27 countries qualified, and the US ranked 26th and Australia 27th [country-roas].' },
      { q: 'What did David conclude from a creator video that reached a large audience but sold little?', options: ['He had misunderstood the audience: localize the offer, not just the language', 'Creators never work', 'Views always equal sales', 'The price must go up'], answer: 0, why: 'He attributed the few sales to misunderstanding the audience and proposed different offers for adults and younger viewers [ukraine].' },
    ],
  },

  {
    id: 'testing-price', title: 'Testing price without fooling yourself', minutes: 8,
    summary: 'Make sure price is the real problem, test one change on revenue per user, give the test time, and watch refunds and renewals before you call a winner.',
    intro: 'A price test is easy to start and easy to misread. A higher conversion rate can hide lower revenue, a short window can hide cancellations, and two changes made at once can hide which one worked. Decide what you will measure before you change anything.',
    sections: [
      {
        h: 'Make sure price is the problem',
        p: [
          'When few people pay, founders blame the price first. Connor Burd checks something else: how many installs actually reach the paywall. When a founder told him only 40% of installs saw it, his advice was to count unique installs on each onboarding screen, fix the biggest loss before the paywall and only then judge the price [burd].',
          'Survey answers are not sales either. Vahe Baghdasaryan uses willingness-to-pay surveys only to design a live price experiment [vahe-survey]. And when cancelling users cite price, Daphne Tideman checks whether they were heavy users, a real price problem, or light users, a usage problem wearing a price mask; in one SaaS study, price was the real driver in only 11.7% of the cases where people named it [daphne].',
        ],
      },
      {
        h: 'Measure revenue per user, not conversion',
        p: [
          'Alex Slater decides price tests on revenue per download, not conversion rate. He duplicates one paywall, changes only the product, for example $29.99, $39.99 or $69.99 a year, splits traffic evenly and waits weeks so that one viral day from an unusual audience cannot pick the winner [slater-tests]. On Reset, a variant with a trial converted about 37% against 8.7% without one, yet the no-trial version earned roughly 20 times the proceeds [slater-tests].',
          'Name the denominator and the window. Gabriel A. warns that revenue per payer can rise while the number of payers and total revenue fall, and that a short window can miss later retention, so he compares results at day 7, day 60 and over 12 months [gabriel-denom].',
        ],
        fig: { visual: '/research/podcast-visuals/patrick-ltv-experiment-checks.webp' },
      },
      {
        h: 'Change one thing at a time',
        p: [
          'Many famous price wins changed two things at once. Bon Goo’s $49.99 yearly plan with a 7-day trial made 6 times more than a $24.99 plan with no trial, but price and trial moved together, so the result cannot say which one mattered [bongoo]. Gabriel A.’s Android test, a paid seven-day intro instead of a three-day free trial, raised revenue per user 39% and lifetime value at day 30 by 55%, with price and duration again changed together [gabriel-intro].',
          'Vahe reports a comparison pooled across ten large health and fitness apps: keeping the annual plan with its free trial but offering a $1.99 first-month intro offer instead of a plain monthly plan raised revenue per user from $2.23 to $2.89 and conversion to paying from 10.2% to 12.7% at day 90 [vahe-intro]. It is still his own pooled result, without full sample or uncertainty details [vahe-intro].',
          'David Attias’s current framework turns this into a plan: start from usage frequency, plan mix, renewals, refunds, revenue per install and variable costs, propose distinct offers, calculate the break-even conversion, then test one change first with retention and refund guardrails [experiment].',
        ],
      },
      {
        h: 'Watch refunds, renewals and your audience',
        p: [
          'A win can fade after the test. Anada Lakra describes aggressive paywall offers that lost their apparent advantage once followed through refunds and real product use, and BoldVoice restoring a limited first-day experience [anada]. Daphne Tideman saw a cohort that signed up at 50% off end with £50 lower lifetime value and higher churn than full-price sign-ups [daphne].',
          'Your audience also changes under you. Jake Mor’s warning is that scaling ad spend can bring a different audience, so an old paywall winner may stop winning; retest with conversion and revenue measured together [mor-retest]. Gabriel A. pushes a lifetime-plan win to face a higher yearly price before calling it final: compare a new offer with your strongest current offer over the same cohorts and horizon, not with your weakest [challenger].',
        ],
      },
    ],
    takeaway: 'Check paywall reach first, test one change at a time on revenue per user over a long enough window, and only call a winner once refunds and renewals agree.',
    sources: {
      burd: d('connor-burd', 'Only 40% of installs'), 'vahe-survey': S['vahe-survey'], daphne: S.daphne,
      'slater-tests': S['slater-tests'], 'gabriel-denom': note('gabriel-app-revenue-denominator'), bongoo: S.bongoo,
      'gabriel-intro': note('gabriel-app-paid-intro'), 'vahe-intro': note('vahe-intro-offer-comparison-visual'),
      experiment: d('david-attias', 'How should I test weekly, monthly and annual pricing'),
      anada: d('anada-lakra', 'A harder paywall increased trial starts'), 'mor-retest': d('jake-mor', 'Our paywall used to work'),
      challenger: note('gabriel-app-pricing-challenger'),
    },
    quiz: [
      { q: 'Only a minority of installs reach your hard paywall and few people pay. What does Connor Burd check before judging the price?', options: ['The unique installs reaching each onboarding screen, to fix the biggest loss first', 'Competitor prices', 'The paywall colours', 'Your ad click-through rate'], answer: 0, why: 'In his reply to a founder whose paywall only 40% of installs saw, he counts installs on each screen and fixes the biggest pre-paywall loss before reading price sensitivity [burd].' },
      { q: 'Which metric does Alex Slater use to pick the winner of a price test?', options: ['Revenue per download', 'Conversion rate', 'Trial starts', 'Paywall views'], answer: 0, why: 'He decides on revenue per download, not conversion rate, and waits weeks before calling it [slater-tests].' },
      { q: 'Bon Goo’s higher yearly plan with a trial made far more than a cheaper plan without one. What can you conclude?', options: ['Price and trial changed together, so neither effect is isolated', 'Higher prices always win', 'Trials always win', 'Weekly plans are useless'], answer: 0, why: 'The comparison is between two bundles: price and trial moved together, so it isolates neither [bongoo].' },
      { q: 'In Daphne Tideman’s client data, what happened to the cohort that signed up at 50% off?', options: ['£50 lower lifetime value and higher churn than full-price sign-ups', 'Higher lifetime value', 'The same churn as everyone else', 'Fewer refunds'], answer: 0, why: 'The cohort that signed up at 50% off had £50 lower LTV and higher churn than full-price sign-ups [daphne].' },
      { q: 'Your paywall won a test a year ago, but conversion fell as ad spend grew. What does Jake Mor suggest?', options: ['Check whether scaling changed the audience, then retest with conversion and revenue measured together', 'Keep the old winner for good', 'Halve the price', 'Stop all ads'], answer: 0, why: 'Scaling acquisition can change the audience, so an old winner is not permanent; retest with conversion and revenue measured together [mor-retest].' },
    ],
  },
];
