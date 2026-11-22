// The written lessons of the Sauce course. Each paragraph cites its sources with [key] markers,
// resolved on the page as numbered notes. A number may appear only if a cited source carries it
// (tests/course.test.ts checks this against the source text).

export type LessonSource =
  | { kind: 'decision'; mentor: string; q: string }
  | { kind: 'house'; house: 'app-store' | 'paywall'; id: string }
  | { kind: 'data'; id: DataId }
  | { kind: 'visual'; url: string }
  /** A reviewed research note from content/research/{marketing,product-design,ep-marketing}-knowledge.json, by id. */
  | { kind: 'note'; id: string }
  /** A document from a mentor's indexed library (src/data/knowledge.generated.ts), by mentor slug and document id. */
  | { kind: 'doc'; mentor: string; id: string };
export type DataId = 'ideas' | 'paywall-bench' | 'paywall-library' | 'onboarding' | 'duolingo' | 'retention' | 'hooks' | 'store';
export type ChartId = 'ideas-receipts' | 'price-medians' | 'onboarding-dropoff' | 'onboarding-length' | 'duolingo-filmstrip' | 'paywall-gallery' | 'paywall-mix' | 'store-showcase' | 'hook-wall' | 'retention-curve' | 'first-session-flow' | 'ai-citations' | 'search-page' | 'attribution-signals' | 'account-table';
export type LessonFigure = { chart: ChartId } | { visual: string };
export type LessonSection = { h: string; p: string[]; fig?: LessonFigure };
export type Lesson = { intro: string; sections: LessonSection[]; takeaway: string; sources: Record<string, LessonSource> };

/** One multiple-choice question. `answer` is the index of the right option; `why` explains it and cites [key]. */
export type QuizQuestion = { q: string; options: string[]; answer: number; why: string };
/**
 * A chapter of a step: a Lesson whose sections are its sub-chapters, plus the quiz that unlocks the next chapter.
 * Every number in the text, the options or the explanations must appear in a source the same paragraph cites.
 */
export type Chapter = Lesson & { id: string; title: string; summary: string; minutes: number; quiz: QuizQuestion[] };
export const QUIZ_PASS = 0.8;
export const quizPassMark = (n: number) => Math.ceil(n * QUIZ_PASS);

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const data = (id: DataId): LessonSource => ({ kind: 'data', id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });

export const LESSONS: Record<string, Lesson> = {
  idea: {
    intro: 'The best first signal for an app idea is not a survey or a friend’s opinion. It is money that already changes hands. If people pay apps to solve this problem today, you are not proving that a market exists, only that you can serve part of it better.',
    sections: [
      {
        h: 'Start where people already pay',
        p: [
          'Open the ideas with receipts and look for problems where several apps earn, not just one. Alex Slater searches the problem keyword and looks for an incumbent that earns but does not dominate attention. He avoids two traps: niches where every app earns almost nothing, and niches where one heavily advertised leader owns the users who are ready to pay [slater].',
          'Revenue figures from tracking tools are estimates. Jacob Rodri treats them as the start of a hypothesis, to be checked against the audience, the ads those apps run, their reviews and the product itself, before you commit months of work [rodri].',
        ],
        fig: { chart: 'ideas-receipts' },
      },
      {
        h: 'Find the complaint you fix',
        p: [
          'An app that already earns has users who are already unhappy about something. Its one- and two-star reviews tell you what the leaders get wrong, in the words your future users would use. That complaint becomes your angle: the same job, done better for a specific group of people [ideas].',
          'If you already have an audience, Sarah Perl’s route is different: look for a practice your audience already values and make it easier or more personal. Her advantage was an audience built before launch, which a new founder may not have [perl].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-audience-needs.webp' },
      },
      {
        h: 'Check distribution before you write code',
        p: [
          'Ernesto Lopez checks three things before scoping a first version: a specific paid need, how competitors position themselves, and a plausible way to reach users. He treats the store page and the onboarding as part of the product promise, not as polish for later [lopez].',
          'Then test cheaply. Jay Raavi interviewed people about what they had actually done recently, then tested a clearly disclosed concept before coding. Clicks on a test are a signal, not proof that people will pay [raavi].',
        ],
      },
    ],
    takeaway: 'Pick the idea where money already flows, write the complaint you fix in one sentence, and know where your first users will come from before you build.',
    sources: {
      slater: d('alex-slater', 'How do I check on Sensor Tower'), rodri: d('jacob-rodri', 'A competitor tool says'),
      perl: d('sarah-perl', 'I have an audience'), lopez: d('ernesto-lopez', 'What should I validate'), raavi: d('jay-raavi', 'How can I validate a meetup'),
      ideas: data('ideas'),
    },
  },

  price: {
    intro: 'Price is the number every other decision depends on. It decides what a user is worth, and so what you can afford to spend on ads, creators and tools. Set it on purpose, early, and treat it as something you will test.',
    sections: [
      {
        h: 'Know what your category charges',
        p: [
          'Start from what users in your category already pay. In Health & Fitness, the median US annual price on iOS paywalls is $35.99, and the middle half of apps charge between $24.99 and $49.99 a year. Weekly plans sit around a $5.99 median and monthly plans around $9.99 [bench].',
          'David Attias repeats the same warning in 17 of the 20 live roasts he recorded: a new app asking 80 to 100 dollars a year is asking too much, 40 to 60 fits, and 2 dollars a month is too little to live on [house-price]. It is his judgment for new, small apps, not a measured result.',
        ],
        fig: { chart: 'price-medians' },
      },
      {
        h: 'Cheap is not automatically safer',
        p: [
          'In one Adapty presentation of monthly-subscription lifetime value by price tier, high-priced plans led in every region shown, for example US $28.3, $47.3 and $56.2 from low to high tier. It is a vendor slide without its sample or period, so read it as a reason to test higher prices, not as proof [ltv].',
          'What people say they would pay is not a sale. Vahe Baghdasaryan uses willingness-to-pay surveys only to design a live pricing experiment, separating activation, plan mix, country and cohort retention [vahe].',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-ltv-by-price.webp' },
      },
      {
        h: 'Check the price is really the problem',
        p: [
          'When few people pay, founders blame the price first. Connor Burd checks something else first: how many installs actually reach the paywall. When a founder told him only 40% of installs saw it, his advice was to count the unique installs that reach each onboarding screen, fix the biggest loss before the paywall, and only then judge the price [burd].',
          'Annual plans collect cash up front, but cash is not profit. Separate when the money arrives from what you keep after refunds, costs and acquisition [subs].',
        ],
      },
    ],
    takeaway: 'Start from your category’s real prices, price for where your app is today, and make sure people reach the paywall before you decide the price is wrong.',
    sources: {
      bench: data('paywall-bench'), 'house-price': { kind: 'house', house: 'paywall', id: 'price' },
      ltv: visual('/research/growth-gems-talks/adapty-ltv-by-price.webp'), vahe: d('vahe-baghdasaryan', 'A pricing survey says'),
      burd: d('connor-burd', 'Only 40% of installs'), subs: d('adapty-subscriptions', 'Our annual plan collects cash'),
    },
  },

  'first-session': {
    intro: 'Day-1 retention is decided in the first session. Someone installs your app because an ad or a store page promised them something. If the first session does not deliver that promise, or at least prove it is coming, there is no reason to open the app tomorrow.',
    sections: [
      {
        h: 'The first screen loses the most people',
        p: [
          'In the median app that builds its onboarding with Adapty, 10.2% of sessions end on the very first screen. The second screen loses 1.8% and the third 1.5%, and later screens lose less each [onboarding]. The first screen is where the promise of the ad meets the app, so it matters more than any other.',
          'The Adapty Onboarding Roaster’s advice is to rewrite screen one so it confirms what the ad or store page promised, then test it against the current screen [roaster].',
        ],
        fig: { chart: 'onboarding-dropoff' },
      },
      {
        h: 'Longer onboardings are not always worse',
        p: [
          'Short flows are finished more often: 89.7% of users complete onboardings of one to five screens, against 62.8% for those of 21 screens or more. But the longest flows earned more per onboarding opened, $1.39 against $0.36. These are observed medians across different apps, not proof that adding screens raises revenue [onboarding].',
          'So judge your onboarding by what it delivers, not by its length. Hunter Isaacson follows users from the paywall through paid conversion, refunds and retained revenue before calling an onboarding a success [hunter].',
        ],
        fig: { chart: 'onboarding-length' },
      },
      {
        h: 'Get to the first real result',
        p: [
          'Duolingo’s web onboarding asks for your goal, your level and a daily target, then puts you in a first lesson after 13 screens, without asking you to create an account first [duolingo]. The first result comes before the sign-up.',
          'Mauro Botanes measures the path from the end of onboarding to the first real action, a logged workout in his case, watches someone who stalls, names the obstacle and tests one change at a time [mauro].',
        ],
        fig: { chart: 'duolingo-filmstrip' },
      },
      {
        h: 'Ask for permissions when they make sense',
        p: [
          'A permission asked before the user understands why it helps is easy to refuse. Hannah Parvaz’s principle is to avoid stacking permission prompts before people see their value, and ask at the moment they become useful [hannah].',
          'Keep the promise continuous: the outcome shown in the video should be the one on the store page, in the onboarding and on the paywall. Joseph Choi follows that one promise through every step before reaching for psychological tricks [joseph].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-promise-continuity.webp' },
      },
    ],
    takeaway: 'Make screen one confirm the promise, get the user to a real result before asking for anything, and end the session with a reason to come back tomorrow.',
    sources: {
      onboarding: data('onboarding'), roaster: d('adapty-onboarding', 'Most users quit on the first screen'),
      hunter: d('hunter-isaacson', 'More users reach our paywall'), duolingo: data('duolingo'), mauro: d('mauro-botanes', 'New users finish onboarding'),
      hannah: visual('/research/podcast-visuals/hannah-permission-timing.webp'), joseph: d('joseph-choi', 'Our video performs well'),
    },
  },

  paywall: {
    intro: 'A paywall is not a design exercise. It is the moment your product asks for money, and the apps that already earn in your category have tested their way to what works there. Start from what they show, then test against your own numbers.',
    sections: [
      {
        h: 'Look at the paywalls that earn',
        p: [
          'These are real paywalls from top-earning Health & Fitness apps, with Adapty’s revenue estimates. Look at the headline, how many plans each one shows and which plan is selected, then look at yours [library].',
          'David Attias asks for a paywall as premium as the onboarding before it: real images or video instead of icons, emoji and bullet lists, one palette, readable contrast. He says it in 16 of his 20 recorded live roasts [house-premium].',
        ],
        fig: { chart: 'paywall-gallery' },
      },
      {
        h: 'Fewer plans, one preselected',
        p: [
          'In Health & Fitness, 40.8% of iOS paywalls show a single plan length and 34.6% show two. When a plan is preselected, it is the annual one on 63.5% of paywalls [bench].',
          'David’s rule in 10 of his 20 roasts goes the same way: two plans at most, with the yearly one on the left and preselected [house-plans]. If you show a discount, make the math add up and show the full billed price [house-discount].',
        ],
        fig: { chart: 'paywall-mix' },
      },
      {
        h: 'Trials: choose on revenue, not on starts',
        p: [
          'Most Health & Fitness trials are short: 43.7% of trial starts are one to three days and 54.6% are four to seven days [bench]. A trial raises how many people start, but Alex Slater compares variants on proceeds per download, changes one thing at a time and waits weeks. A trial can lose money when your result takes weeks to show [slater].',
          'If people start a trial and cancel before using the product, Jake Mor looks at activation before redesigning the paywall [mor]. Anada Lakra saw a more aggressive offer raise trial starts while refunds rose, and rolled part of it back [anada].',
        ],
      },
      {
        h: 'Use what users told you',
        p: [
          'If your onboarding asks questions, reuse the answers. Only 19.2% of apps save user answers during onboarding, and 9% of top apps’ paywalls repeat the user’s name or goal. Test a headline that repeats the goal the user gave you against your current one [personal].',
        ],
      },
    ],
    takeaway: 'Show few plans with the annual preselected, make the paywall look as good as the product, and judge every change on revenue per download, not on trial starts.',
    sources: {
      library: data('paywall-library'), bench: data('paywall-bench'),
      'house-premium': { kind: 'house', house: 'paywall', id: 'premium' }, 'house-plans': { kind: 'house', house: 'paywall', id: 'two-plans' }, 'house-discount': { kind: 'house', house: 'paywall', id: 'discount-math' },
      slater: d('alex-slater', 'Should I add a free trial'), mor: d('jake-mor', 'People start a trial then cancel'), anada: d('anada-lakra', 'A harder paywall increased'),
      personal: d('adapty-onboarding', 'We ask quiz questions'),
    },
  },

  'app-store': {
    intro: 'Every channel you open later sends people to one place: your App Store page. A creator video, an ad or a search all end on the same title, icon and first screenshots. Fix this page before you pay to send anyone there.',
    sections: [
      {
        h: 'Compare yourself with the top grossing',
        p: [
          'Cal AI, measured against the top-grossing apps of Health & Fitness: its title and subtitle use 44 of 60 characters where leaders use 53, it puts the keyword “Calorie Tracker” in its title as 13 of 19 leaders do, and it was updated 2 days earlier [store].',
          'Put your first screenshot next to the leaders’ first screenshots, at the size a visitor sees them in search, and ask which one you would tap [store].',
        ],
        fig: { chart: 'store-showcase' },
      },
      {
        h: 'Screenshots people can read',
        p: [
          'The most repeated note in David Attias’s live roasts, in 17 of 20 sessions: screenshot text must read on a phone and in search results. Big bold captions, strong contrast, no light grey on light backgrounds [house-readable].',
          'In 11 of 20 sessions he asks for one big title per screenshot that states the outcome for the user, not the feature, and cuts the rest of the text [house-title]. He also judges the first impression separately from whether the feature is useful: show the interaction at a readable size [david].',
        ],
      },
      {
        h: 'An icon that says the niche',
        p: [
          'In 14 of his 20 roasts, David checks the icon: it should say the niche at a glance, look distinctive, not resemble another brand and not look cheap or auto-generated [house-icon].',
        ],
      },
      {
        h: 'Localize where you already sell',
        p: [
          'Localize the screenshots, the title, the price and the preview video for the countries you sell in, a note David repeats in 13 of his 20 sessions [house-localize]. Start where you already have ratings: those users found you without a translated page.',
        ],
      },
    ],
    takeaway: 'Use your title and subtitle fully, make screenshot one readable at a glance with one outcome, and localize first where you already have ratings.',
    sources: {
      store: data('store'), david: d('david-attias', 'My App Store screenshots'),
      'house-readable': { kind: 'house', house: 'app-store', id: 'readable' }, 'house-title': { kind: 'house', house: 'app-store', id: 'one-title' },
      'house-icon': { kind: 'house', house: 'app-store', id: 'icon' }, 'house-localize': { kind: 'house', house: 'app-store', id: 'localize' },
    },
  },

  organic: {
    intro: 'Short videos and creators cost nothing to try, which makes them the first channel to test. They are also unforgiving: the first second decides whether anyone sees the rest.',
    sections: [
      {
        h: 'The hook decides everything',
        p: [
          'These are among the most-viewed app videos of the last weeks, each with its exact opening line and the views measured on the date shown. Read how they open before you write yours [hooks].',
          'A strong hook keeps people watching past the first seconds, a weak one loses them immediately. Matt Epstein’s strong-versus-weak curves are a concept, not measured data, but they show why the first line gets most of your effort [hook-curve].',
        ],
        fig: { chart: 'hook-wall' },
      },
      {
        h: 'Views are not users',
        p: [
          'A video has two jobs: the feed earns the views, and your product’s first screen turns them into users. Daniel Kwon separates the two, and so should you when you judge a video [kwon].',
          'Matt Gittleson’s test: could you remove the product without changing the story? If yes, the video can go viral and bring no business at all [gittleson]. And when signups from creators churn, Dawson Gibbs looks at what the video promised and which buyers stayed, rather than hiring bigger creators [dawson].',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/views-vs-users-two-screens.webp' },
      },
      {
        h: 'Work with creators who fit',
        p: [
          'Connor McLaren starts from what the intended customer watches and which communities they trust, then checks the creator’s audience and conversions [mclaren]. To reach a creator, Connor Burd emails one concrete idea tied to a question that keeps coming up in their comments [burd].',
          'More volume is not the fix for weak videos. Julia Pintar checks community fit, creative time and coaching before raising output [julia].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/creator-brief.webp' },
      },
    ],
    takeaway: 'Write several hooks for every video you post, judge videos on users and not views, and brief a few creators who fit your buyer rather than many who don’t.',
    sources: {
      hooks: data('hooks'), 'hook-curve': visual('/research/founder-visuals/matt-strong-weak-hook.webp'), kwon: visual('/research/daniel-kwon-story-market-fit/views-vs-users-two-screens.webp'),
      gittleson: d('matt-gittleson', 'Our video is entertaining'), dawson: d('dawson-gibbs', 'Our travel app gets signups'),
      mclaren: d('connor-mclaren', 'How do I find creators'), burd: d('connor-burd', 'How did you pitch Casper'), julia: d('julia-pintar', 'Our creators publish constantly'),
    },
  },

  retention: {
    intro: 'Retention is the number that tells you whether you have a product or a leaky bucket. Before you pay to bring more people in, find out how many stay, and where the others leave.',
    sections: [
      {
        h: 'What a normal curve looks like',
        p: [
          'Across the apps Adjust measures, a median of 26% of users come back on day 1, 13% on day 7, 10% on day 14 and 7% on day 30. On iOS the figures are a little higher: 27%, 14%, 11% and 8% [adjust].',
          'Day 1 varies a lot by category: 27% for Health & fitness, 29% for Social and Games, 13% for Food & drink [adjust]. Compare yourself with your own category, and remember this data was published in 2024 without its period.',
        ],
        fig: { chart: 'retention-curve' },
      },
      {
        h: 'Compare like with like',
        p: [
          'Day-N retention has two definitions: classic counts people active exactly on day N, rolling counts people active on day N or any day after. Rolling numbers always look higher, so never compare one with the other [adjust].',
          'Mauro Botanes recalculates on equivalent cohorts before comparing: the return rate of all installs, and separately of users who reached a clearly defined activation event [mauro]. The AppsFlyer guidance is the same: same category, same country, same platform, same definition [appsflyer].',
        ],
      },
      {
        h: 'Read where the curve breaks',
        p: [
          'A weak day 1 points back to the first session. A good day 1 followed by a steep fall to day 30 points to the habit: how often the app is useful, and whether notifications bring something worth opening. Duolingo models users as states, active or at risk of going dormant, and works on the transitions [duolingo].',
          'Reasons to return work when they carry something useful: Blinkist’s daily pick sends one specific piece of content, Quizlet celebrates a study streak and warns when a longer one is at risk [blinkist][quizlet].',
        ],
        fig: { visual: '/research/app-case-visuals/quizlet-streak-messages.webp' },
      },
      {
        h: 'Protect retention when you monetize',
        p: [
          'Luis von Ahn compares the immediate revenue of a paywall change with repeat use over a long enough window, and decides in advance how much retention damage is acceptable [luis]. For subscriptions, Vahe Baghdasaryan treats a cancelled renewal that still has access differently from an expired user: they need different messages [vahe].',
        ],
      },
    ],
    takeaway: 'Measure D1, D7 and D30 with one definition, compare with your category, and fix the step where the curve breaks before you buy more installs.',
    sources: {
      adjust: data('retention'), mauro: d('mauro-botanes', 'Our day-30 fitness retention'), appsflyer: d('appsflyer', 'Our puzzle game'),
      duolingo: visual('/research/app-case-visuals/duolingo-seven-state-model.webp'), blinkist: visual('/research/app-case-visuals/blinkist-daily-pick.webp'),
      quizlet: visual('/research/app-case-visuals/quizlet-streak-messages.webp'), luis: d('luis-von-ahn', 'How should I judge a paywall'), vahe: d('vahe-baghdasaryan', 'A user cancelled renewal'),
    },
  },

  paid: {
    intro: 'Paid ads multiply what already works. If your app converts and keeps its users, ads buy growth. If it doesn’t, they buy churn faster. This step comes last on purpose.',
    sections: [
      {
        h: 'Trust your numbers before you scale',
        p: [
          'Robby Frank reconciles purchases, attribution and duplicate events before using an ads dashboard to scale, then looks at results creative by creative rather than at the campaign average [robby]. Tibo Maker found two platforms claiming the same customers, and checked them against actual paying customers [tibo].',
          'For Apple Ads, Thomas Petit confirms before any spend that attribution works per keyword, that the unit economics hold by country after Apple’s fee and VAT, and that the store page converts. He uses Advanced, never Basic, because Basic hides the search terms [petit].',
        ],
      },
      {
        h: 'Optimize for payers, not cheap trials',
        p: [
          'The cheapest trials are not the cheapest payers. In Adapty’s Meta Ads data, the campaign event you optimize for changes who you buy. Compare mature payer costs and day-7 return as well as trial costs before you switch events [meta][events].',
          'Marcus Burke’s illustration makes the same point with simple math: a campaign with cheaper trials can still cost more per paying customer [marcus].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/events.webp' },
      },
      {
        h: 'Plan for creatives that fail',
        p: [
          'Ads depend on a few winning videos. Alex Vech budgets for failed creative tests and for the risk of relying on a small fraction of videos and one platform [vech]. Use the paid users’ cohort cost, revenue and incrementality to judge each network, not its ranking [appsflyer].',
        ],
        fig: { visual: '/research/marcus-meta-workflows/trial-cost-vs-paid-cac.jpg' },
      },
    ],
    takeaway: 'Fix attribution first, optimize for paying users, and raise budgets only when you know the month a campaign pays you back.',
    sources: {
      robby: d('robby-frank', 'My Stripe sales'), tibo: d('tibo-maker', 'Two ad platforms'), petit: d('thomas-petit', 'I\'m about to start Apple Search Ads'),
      meta: d('adapty-meta-ads', 'Our Start Trial campaign'), events: visual('/research/adapty-meta-q3-2026/events.webp'), marcus: visual('/research/marcus-meta-workflows/trial-cost-vs-paid-cac.jpg'),
      vech: d('alex-vech', 'Ads work but depend'), appsflyer: d('appsflyer', 'AppLovin ranks'),
    },
  },
};
