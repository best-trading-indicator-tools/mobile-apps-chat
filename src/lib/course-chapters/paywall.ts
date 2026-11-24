import type { Chapter, DataId, LessonSource } from '../course-lessons';

// Step "paywall": Build a paywall that converts. Seven chapters, from reading the paywalls that earn
// to judging experiments on revenue. Every paragraph cites its sources with [key]; every number in a
// paragraph, a right answer or a `why` appears in a source that the same text cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const house = (id: string): LessonSource => ({ kind: 'house', house: 'paywall', id });
const data = (id: DataId): LessonSource => ({ kind: 'data', id });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });

export const chapters: Chapter[] = [
  {
    id: 'anatomy',
    title: 'Anatomy of a paywall that earns',
    summary: 'What top-earning paywalls show, the few building blocks they share, and why the bill must be impossible to misread.',
    minutes: 7,
    intro: 'Your paywall is the one screen where your product asks for money. Before you design yours, look at what the apps that already earn in your category show, learn the few building blocks they share, and make sure nobody can misread what they will pay.',
    sections: [
      {
        h: 'Start from the paywalls that already earn',
        p: [
          'These are paywalls from top-earning Health & Fitness apps, with Adapty’s revenue estimates: Strava at about $10M a month, Hevy, Yazio and Fitbod at about $1M each [library]. They do not share one formula. Strava shows a single annual plan with testimonials, Hevy shows three plans with the yearly one selected and a savings badge, Yazio’s headline repeats the user’s goal weight and a date, and Fitbod opens on a free week [library].',
          'So read them as hypotheses, not templates. Adapty’s own guidance is that a layout seen on many top paywalls does not prove it will raise your conversion: the sample describes design, not a controlled performance study. Judge your visible hierarchy and how clear the bill is, and propose a test only where you can name a specific weakness [patterns].',
          'Lino Leighton’s advice for copying well: take the structure of top competitors’ onboarding, not its content, because they already paid to test it, and sell the transformation the user wants rather than a list of features [lino].',
        ],
        fig: { chart: 'paywall-gallery' },
      },
      {
        h: 'The building blocks top paywalls share',
        p: [
          'Alex Vech grouped the paywalls of high-earning apps into five patterns: an anchor and decoy (an expensive monthly plan that makes a highlighted annual plan look cheap, with the saving shown), a value stack of short, verb-first benefits, social proof with specific user counts, ratings and testimonials, soft-commitment copy such as a trial timeline, a reminder and cancel-anytime reassurance, and now-or-never offers with big discounts or timers [vech-patterns].',
          'He frames all five as starting hypotheses, not rules, and warns that urgency feels aggressive unless the deal is genuinely good [vech-patterns]. Proof also has to look real: in 5 of his 20 recorded live roasts, David Attias asks for four to six reviews from real users, with a face when the reviewer agrees, because two reviews make an app look unused [house-reviews].',
          'David’s review of the one sec paywall shows the blocks working together: try buttons that open interactive feature demos inside the paywall, a trial button and annual price that stay visible while you scroll, two plan cards with a view-all link, a free-versus-pro comparison, social proof, and a founder note explaining why the indie app charges instead of selling data [one-sec].',
        ],
      },
      {
        h: 'Make the bill impossible to misread',
        p: [
          'Tim Gabe’s first question when he reviews a paywall is whether the user can tell exactly when they will be billed and what for. He moves the timing and the reason for the charge into prominent copy, and treats the plan structure as a separate test from the price [gabe-clarity].',
          'If you show a discount, the math must add up and say what it is compared with, and the full billed price must be visible, in one currency. David makes that point in 8 of his 20 roasts [house-discount]. A monthly equivalent can frame a yearly plan, but never in place of the amount the user will actually be charged [house-discount].',
          'Confusion costs money after the sale too. Bon Goo, who reports $8K+ in 2 months from his app, found that his refunds came from confused users, and concluded that the price has to be impossible to miss [bongoo].',
        ],
      },
      {
        h: 'Start from a plain baseline, then test',
        p: [
          'Jonathan Parra, interviewed by Joseph Choi, starts from a plain paywall: a bullet list of benefits, social proof and one clear call to action. He then tests the design, then how the plans are presented, and prices last. He has seen native-looking layouts beat elaborate custom designs, and extra plan choices or comparison tables overwhelm users [parra].',
          'His core opinion is that no universal winning paywall exists. The lifts he reports, such as 10%, 40%+ and 111%, came from tests that changed several things at once, so they do not tell you which single element to copy [parra].',
          'David Attias sees the look differently: in 16 of his 20 roasts he asks for a paywall as premium as the onboarding, with real images or video instead of icons, emoji and bullet lists [house-premium]. The two views fit together if you treat the plain screen as your control and the premium version as a challenger you test against it.',
        ],
      },
    ],
    takeaway: 'Study what the top earners in your niche show, assemble the few blocks that matter (plans, proof, a clear bill), and treat every pattern you borrow as a hypothesis for your own test.',
    sources: {
      library: data('paywall-library'),
      patterns: d('adapty', 'This layout appears on many top paywalls'),
      lino: doc('lino-leighton', '865d614b71a17462'),
      'vech-patterns': doc('alex-vech', '59ffa99e9c11417f'),
      'house-reviews': house('reviews'),
      'one-sec': doc('david-attias', 'cf1b35bcfe377669'),
      'gabe-clarity': doc('tim-gabe', 'tim-gabe-paywall-clarity'),
      'house-discount': house('discount-math'),
      bongoo: note('bon-goo-pricing-trial-lessons-2026-11-19'),
      parra: doc('joseph-choi', 'fccf4df58fbeaeff'),
      'house-premium': house('premium'),
    },
    quiz: [
      { q: 'A layout appears on many top-earning paywalls. What should you conclude?', options: ['It will raise your conversion too', 'It is a hypothesis worth testing where you see a specific weakness', 'The App Store requires it', 'It only works for big brands'], answer: 1, why: 'Observed design patterns are hypotheses: the sample describes design, not controlled performance, so test only where a specific weakness is supported [patterns].' },
      { q: 'Which of these is NOT one of Alex Vech’s five paywall patterns?', options: ['Anchor and decoy', 'Value stack', 'Hiding the billed price', 'Soft-commitment copy'], answer: 2, why: 'His patterns are anchor and decoy, value stack, social proof, soft commitment and now-or-never offers; none of them hides the price [vech-patterns].' },
      { q: 'What is Tim Gabe’s first check on a paywall?', options: ['Whether the user can tell exactly when they will be billed and for what', 'Whether the button is green', 'How many screens come before it', 'Whether it is animated'], answer: 0, why: 'He asks whether users can tell exactly when they will be billed, and moves the timing and what the charge is for into prominent copy [gabe-clarity].' },
      { q: 'How many reviews does David Attias want on a paywall?', options: ['Four to six from real users', 'Two', 'None', 'At least twenty'], answer: 0, why: 'In 5 of his 20 roasts he asks for four to six reviews from real users, because two make an app look unused [house-reviews].' },
      { q: 'Jonathan Parra reports large lifts from paywall redesigns. Why can’t you copy one element from them?', options: ['Each test changed several things at once', 'They were only run on Android', 'They were measured in installs', 'The apps were not subscription apps'], answer: 0, why: 'Several things changed in those examples, so the results do not isolate a single element [parra].' },
      { q: 'Where did Bon Goo find his refunds came from?', options: ['Confused users who missed the price', 'Users in one country', 'Users from ads', 'Users on the weekly plan'], answer: 0, why: 'He found refunds came from confused users, so the price must be impossible to miss [bongoo].' },
    ],
  },

  {
    id: 'hard-soft-freemium',
    title: 'Hard paywall, soft paywall or freemium',
    summary: 'What each model buys you, David’s rule for new apps and its limits, where the paywall sits, and whether people even reach it.',
    minutes: 9,
    intro: 'Before you design the screen, decide what it guards. A hard paywall lets nobody in without paying or starting a trial, a soft paywall can be closed, and freemium gives part of the product away for good. Each choice changes who you learn from, how you grow and how fast you earn.',
    sections: [
      {
        h: 'What a hard paywall buys you',
        p: [
          'Felix Boudreau of Pok Pok lists when a hard paywall fits: a small team with little bandwidth, some budget for paid acquisition, no way to profit from free users through ads or network effects, and a model that fits the mission. A soft paywall creates two flows and spreads your experiments; a hard paywall concentrates them at the start of the funnel, on onboarding screens, prices and tiers [boudreau].',
          'Vitaly of Adapty would start a new subscription app with the most hardcore option: hard paywalls with free trials, prices matched to competitors and many customer conversations, then test softer options. Jake Mor makes a related point: apps often go freemium to win users who do not know them yet, when a strong paywall that explains what the app does is the better fix [vitaly].',
          'The price you pay is growth. The curator of these talks, Sylvain Gauchet, concludes that a hard paywall is good for research, focus and onboarding work early on, but may hurt acquisition in the long run [boudreau].',
        ],
      },
      {
        h: 'When giving it away is the strategy',
        p: [
          'Hevy’s Guillem Ros gave many features away for virality and never put a paywall on a viral moment such as sharing a workout to Instagram; he charged for what power users need instead [hevy]. Jay Raavi, whose social app NomadTable earns very little per user, estimates a hard-paywall app could earn the same with roughly 10 to 20 percent of his users, but points to the cost: fewer people enter the product and invite others [raavi-arpu][raavi-referral].',
          'In his November 2025 update on his couples app Lovelee, Jack Friks reported removing the hard paywall so couples could use it free; his ratings rose from 2.9 to 4.2, and he expects free use and sharing between partners to drive word of mouth [friks]. In August 2026 Mau Baron announced that Prayer Lock, which he describes as a $1.8M-a-year app, would become free for a mission reason; the post reports no results from the switch [prayer-free].',
          'Vahe Baghdasaryan argues that strong monetization results do not require a hard paywall at all, although his post does not show which alternative flow he means [vahe-soft].',
        ],
      },
      {
        h: 'David’s rule for a new app, and its limits',
        p: [
          'For a new app, David Attias prefers a hard paywall at the end of onboarding over freemium, and keeps freemium for apps with big traffic; he says it in 12 of his 20 recorded roasts [house-hard]. His reasoning: a weak first version from an inexperienced maker has limited value that users can use up quickly, then cancel a trial or delete a free app before paying [weak-mvp].',
          'His current scope is narrow. He applies the rule to weak new MVPs without a proven concept or a compelling aha feature, not to valuable established products, and a gate never excuses a misleading promise or the need to improve the product [weak-mvp-x]. His earlier, blunter posts against every soft paywall and trial are history; read them through this later scope [weak-mvp-x].',
          'Other founders go further or the other way. Max Hirsch tells founders to switch to a hard paywall, never offer a free trial and treat freemium as dead [hirsch]. Jack Friks argues a hard paywall suits apps with high running costs or a painful problem, and that many apps, his own included, do not yet deserve one [friks-hard]. Choose from your situation, not from the loudest post.',
        ],
      },
      {
        h: 'Where the paywall sits',
        p: [
          'Most top apps show their paywall at the end of the onboarding. Of 20 top apps Adapty checked screen by screen, 14 placed the first paywall at the end, 3 mid-flow and only 1 in the first three screens. One paywall is the norm: two or more appear in 8% of top apps [position].',
          'Earlier can still win once the onboarding has explained the value. In one large app Lea Samrani describes, the team moved the first paywall two screens earlier, because the onboarding already explained the value, and reported 15% more daily subscriptions [samrani]. Hannah Parvaz ties placement to your stage: an onboarding paywall lifts conversion so much that a young app that needs revenue to survive may care less about later activation, while a mature product with proven value can afford to wait [parvaz].',
          'David Attias adds a second door for buyers who arrive already decided: a skippable soft paywall early, around screens 3 to 5, that sends converters straight into the product while everyone else continues to the hard paywall at the end. He says 8 to 15% convert at that early offer in tests he has seen, observations he has not published [early-offer].',
          'Whatever the position, give something before you ask: a value moment or a short demo before the paywall, and the sign-up after it rather than before. David repeats this in 7 of his 20 roasts [house-value].',
        ],
      },
      {
        h: 'Make sure people reach it',
        p: [
          'A paywall nobody sees converts nobody. Connor Burd gives 75–80% of installs reaching the paywall as a goal in one reply, a target from that conversation rather than a benchmark [burd-reach]. Mau Baron found Prayer Lock’s paywall rate stuck at 75%; once every screen was measured, the Screen Time permission screen alone lost 10 to 15% of users, and a few fixes raised the rate to 95% [prayer-reach].',
          'Across more than a thousand apps, Jake Mor compared how many users meet a paywall on day one with 30-day net revenue per install, and found large variation between apps. It is an association in a filtered sample, not proof of an ideal exposure rate [exposure].',
          'Finishing the onboarding is the strongest predictor of paying in Adapty’s data: within 30 days, users who complete it start trials at 5.47% against 0.24% for those who leave early. It is not causal, since early leavers had less intent and almost never saw a paywall [finishers].',
        ],
        fig: { visual: '/research/founder-visuals/jake-paywall-scatter.webp' },
      },
    ],
    takeaway: 'For a new app with a thin first version, a hard paywall at the end of onboarding teaches you fastest; give the product away only when free users grow it, and measure how many installs actually reach the paywall.',
    sources: {
      boudreau: note('growth-gems-when-a-hard-paywall-fits'),
      vitaly: note('growth-gems-start-with-hard-paywall-and-trial'),
      hevy: doc('guillem-ros', 'd4488736b0420ab6'),
      'raavi-arpu': doc('jay-raavi', 'aea748e309ab5efb'),
      'raavi-referral': doc('jay-raavi', '77f6fb52793adb57'),
      friks: doc('jack-friks', 'ad6c1229ec511919'),
      'prayer-free': doc('mau-baron', '9d65ebf179fcbb83'),
      'vahe-soft': doc('vahe-baghdasaryan', '7ba2a3d5fdc5e7c3'),
      'house-hard': house('hard-paywall'),
      'weak-mvp': d('david-attias', 'I am a new app maker'),
      'weak-mvp-x': doc('david-attias', 'x-archive-2115837563868967114'),
      hirsch: doc('max-hirsch', '06986e4e2fe3c3dd'),
      'friks-hard': doc('jack-friks', '162f576a4888f559'),
      position: doc('adapty-onboarding', 'adapty-onboarding-paywall-position'),
      samrani: note('growth-gems-onboarding-builds-value-paywall-shows-cost'),
      parvaz: note('growth-gems-paywall-placement-by-business-stage'),
      'early-offer': doc('david-attias', 'ff55b43eb3828d1e'),
      'house-value': house('value-before'),
      'burd-reach': doc('connor-burd', 'burd-paywall-reach'),
      'prayer-reach': doc('mau-baron', '8e066f7a5322d7f8'),
      exposure: visual('/research/founder-visuals/jake-paywall-scatter.webp'),
      finishers: doc('adapty-onboarding', 'adapty-onboarding-finishers-pay'),
    },
    quiz: [
      { q: 'According to Felix Boudreau, why does a hard paywall sharpen a small team’s focus?', options: ['It concentrates experiments at the start of the funnel instead of splitting them across two flows', 'It removes the need to test prices', 'It guarantees better ratings', 'It doubles organic growth'], answer: 0, why: 'A soft paywall creates two flows and spreads experiments; a hard paywall concentrates tests on onboarding screens, prices and tiers [boudreau].' },
      { q: 'Why did Hevy never put a paywall on sharing a workout to Instagram?', options: ['Sharing is a viral moment that brings new users', 'Instagram forbids it', 'Sharing cost too much to run', 'Nobody shared workouts'], answer: 0, why: 'Guillem Ros gave features away for virality and never paywalled viral moments, charging for power-user needs instead [hevy].' },
      { q: 'For which apps does David Attias currently recommend a hard paywall without a trial or freemium?', options: ['Weak new MVPs from inexperienced makers', 'Every app, always', 'Established apps with big traffic', 'Social apps that grow by invites'], answer: 0, why: 'His current scope is weak new MVPs without a proven concept or compelling aha feature, not valuable established products [weak-mvp-x].' },
      { q: 'Where did most of the top apps checked by Adapty place their first paywall?', options: ['At the end of the onboarding', 'On the very first screen', 'In the middle of the onboarding', 'After a week of use'], answer: 0, why: 'Of 20 top apps checked screen by screen, 14 put the first paywall at the end of the onboarding [position].' },
      { q: 'Only three in four new users reached Prayer Lock’s paywall. What did Mau Baron do?', options: ['Measured every screen and fixed the ones losing users', 'Lowered the price', 'Added a free trial', 'Removed the onboarding'], answer: 0, why: 'Instrumenting every screen showed where users dropped, and a few fixes raised the paywall rate from 75% to 95% [prayer-reach].' },
      { q: 'Users who finish the onboarding start trials far more often than early leavers. Why is that not proof the onboarding causes purchases?', options: ['Early leavers had less intent and almost never saw a paywall', 'The data is from Android only', 'Trials were free', 'Only one app was measured'], answer: 0, why: 'Adapty says the gap is not causal: users who leave early had less intent, and almost none of them see a paywall [finishers].' },
    ],
  },

  {
    id: 'plans-and-default',
    title: 'Plans, the default choice and honest framing',
    summary: 'How many plans to show, which one to preselect, how anchors work, and how to show savings and discounts without misleading anyone.',
    minutes: 8,
    intro: 'Your price levels come from the pricing step. Here you decide how they are presented: how many plans appear, which one is selected when the screen opens, and how a saving or a discount is shown without misleading anyone.',
    sections: [
      {
        h: 'Show fewer plans',
        p: [
          'In Health & Fitness, 40.8% of iOS paywalls show a single plan length, 34.6% show two, 20.9% three and 3.7% four or more [bench]. David Attias’s rule, in 10 of his 20 roasts, is two plans at most, never three, with the yearly one on the left and preselected [house-plans].',
          'Tim Gabe describes Mojo reducing the options on its first paywall, and another team leading with the annual plan and putting the monthly one a tap away. His point is that the number, order and timing of choices matter at a given price [gabe-structure]. Jonathan Parra has seen extra plan choices and comparison tables overwhelm users [parra].',
          'If you keep a middle plan, give it a clear job. Kirill Potekhin of Adapty says mid-priced plans do not improve conversion and hurt revenue, while higher subscription prices go with higher lifetime value [planmix].',
        ],
        fig: { chart: 'paywall-mix' },
      },
      {
        h: 'Choose the default on revenue, not habit',
        p: [
          'When a Health & Fitness paywall preselects a plan, it is the annual one on 63.5% of them, monthly on 17.3% and weekly on 10.6% [bench]. Daniel Layfield’s case for leading with the higher plan: upgrading monthly users later works less well than using every cue, best value and savings, to sell the higher plan from the start [planmix].',
          'Annual is not always the right default. Nick Godwin says that for apps with high volume but low conversion or retention, a weekly or monthly plan usually earns more per user. In one such app, defaulting to weekly cut the annual share from 14.7% to 11.0% but raised day-60 revenue per user by 4.3% [default]. Pick the default from your own revenue per paywall viewer [default].',
          'Mauro Botanes adds that users unwilling to commit for a year may take a monthly plan whose renewals change its long-term value, so compare revenue per exposed user over the same horizon and look at the plan mix, not just the first purchase [mauro-mix].',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-weekly-default.webp' },
      },
      {
        h: 'Anchors, decoys and a reason to go yearly',
        p: [
          'Some plans exist mostly to make another look cheap. Bon Goo reports that his weekly plan made 3% of his revenue and exists to make the yearly plan look cheap [bongoo]. Alex Vech calls this the anchor and decoy: a pricey monthly plan beside a highlighted annual plan with the saving shown [vech-patterns].',
          'At the top end, Andy Carvell suggests a platinum option, such as an expensive lifetime plan, for users willing to pay a lot; it also makes the other plans look cheaper, and Headspace once offered one at about $400. Price it with care: Jake Mor warns that lifetime can lower lifetime value [planmix].',
          'Give the yearly plan more than a lower price. In 4 of his 20 roasts David asks for extra features on the yearly plan, shown side by side with the shorter one [house-yearly]. He endorses a comparison of what each plan actually includes, with clear billed prices and genuine savings, and warns never to invent annual benefits [plan-table].',
        ],
      },
      {
        h: 'Discounts that stay honest',
        p: [
          'In 8 of his 20 roasts David asks that discount math add up and say what it is compared with, with the full billed price in one currency [house-discount]. Tim Gabe treats the billing date and what the charge is for as copy that deserves prominence, not small print [gabe-clarity].',
          'Alex Slater says QUITTR showed a yearly offer at about $20 instead of $44.99 to people who dismissed Apple’s purchase sheet, and that it made nearly double the main paywall’s revenue; the conversion figures behind it are his guesses. He admits the offer was called one-time when it was not [exit]. Do not copy that part: if a discount can come back, never call it one-time [exit].',
          'Show prices in the user’s currency, adapt them to local buying power and translate the paywall for your main markets, a note in 6 of David’s 20 roasts [house-local]. Kirill Potekhin reports that localized paywalls convert 27% better on average than non-localized ones, a vendor average that does not state its method [intl].',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-localization.webp' },
      },
    ],
    takeaway: 'Show one or two plans, preselect the one that earns most per viewer in your own data, give the yearly plan a real reason, and make every saving add up to the price the user actually pays.',
    sources: {
      bench: data('paywall-bench'),
      'house-plans': house('two-plans'),
      'gabe-structure': doc('tim-gabe', 'tim-gabe-paywall-structure'),
      parra: doc('joseph-choi', 'fccf4df58fbeaeff'),
      planmix: note('growth-gems-plan-mix-and-premium-options'),
      default: note('growth-gems-default-plan-by-highest-arpu'),
      'mauro-mix': doc('mauro-botanes', 'mauro-plan-mix'),
      bongoo: note('bon-goo-pricing-trial-lessons-2026-11-19'),
      'vech-patterns': doc('alex-vech', '59ffa99e9c11417f'),
      'house-yearly': house('yearly-more'),
      'plan-table': d('david-attias', 'Before the paywall, how should I explain'),
      'house-discount': house('discount-math'),
      'gabe-clarity': doc('tim-gabe', 'tim-gabe-paywall-clarity'),
      exit: doc('alex-slater', 'slater-blueprint-exit-discount'),
      'house-local': house('local-currency'),
      intl: note('growth-gems-international-pricing-and-localization'),
    },
    quiz: [
      { q: 'What share of Health & Fitness paywalls show a single plan length?', options: ['40.8% of paywalls', '63.5% of paywalls', '20.9% of paywalls', '3.7% of paywalls'], answer: 0, why: '40.8% show one plan length and 34.6% show two [bench].' },
      { q: 'In Nick Godwin’s high-volume, low-conversion example, what happened when weekly became the default plan?', options: ['The annual share fell but revenue per user rose', 'Revenue per user fell by half', 'Nothing changed', 'The app was rejected'], answer: 0, why: 'The annual share fell from 14.7% to 11.0% while day-60 revenue per user rose 4.3% [default].' },
      { q: 'What does Kirill Potekhin say about mid-priced plans?', options: ['They do not improve conversion and hurt revenue', 'They always win', 'They lower refunds', 'They raise lifetime value'], answer: 0, why: 'Mid-priced plans do not improve conversion and hurt revenue, while higher prices go with higher lifetime value [planmix].' },
      { q: 'What does David ask the yearly plan to offer besides a lower price?', options: ['Extra features, shown side by side with the shorter plan', 'A free gift', 'A second trial', 'A lifetime upgrade'], answer: 0, why: 'He asks for extra features on the yearly plan, shown side by side with the shorter plan [house-yearly].' },
      { q: 'QUITTR called a discount “one-time” although it could reappear. What is the lesson?', options: ['Never call a repeatable offer one-time', 'Always add a countdown', 'Discounts never work', 'Hide the original price'], answer: 0, why: 'Alex Slater admits the offer was not actually one-time; if a discount can reappear, do not call it one-time [exit].' },
      { q: 'Bon Goo’s weekly plan made only a small share of his revenue. What was its job?', options: ['Making the yearly plan look cheap', 'Earning most of the revenue', 'Replacing the trial', 'Testing a new country'], answer: 0, why: 'He reports the weekly plan made 3% of revenue and exists to make yearly look cheap [bongoo].' },
    ],
  },

  {
    id: 'free-trials',
    title: 'Free trials: whether, how long, and how to explain them',
    summary: 'Both sides of the trial debate, what the data shows on trial length, how to explain a trial honestly, and paid alternatives to a free start.',
    minutes: 10,
    intro: 'A free trial lowers the barrier to start, but starts are not revenue. Experts disagree sharply about trials for new apps, so this chapter gives you both sides, what the data shows about length, and how to run a trial that does not backfire.',
    sections: [
      {
        h: 'The case against a trial for a new app',
        p: [
          'For a new, unknown app, David Attias says to skip the free trial: users see everything in minutes, cancel, and you learn nothing. Keep trials for apps with traffic, ratings or paid ads. It is one of his most repeated paywall notes, in 16 of his 20 roasts [house-notrial].',
          'His argument is about learning. He describes a founder whose many trial starts brought only 10 to 15 useful emails, all from users who had paid and then cancelled. While the product is rough, he prefers a hard paywall with a visible 7-day refund guarantee, because refund requests come with reasons. He admits no controlled study backs the feedback claim [refund].',
          'Alex Slater reached a similar verdict for QUITTR, where results take weeks and trial users cancelled before seeing them. On Reset’s discount paywall, the trial variant converted about 37% against 8.7% without one, yet the no-trial variant earned roughly 20 times the proceeds, figures he reports himself [slater-pricing].',
        ],
      },
      {
        h: 'The case for a trial',
        p: [
          'Other founders test their way to the opposite answer. yanme says that in his A/B tests every configuration with a free trial beat those without on 90-day lifetime value, at least in his niche, and tells founders to test rather than believe posts like Max Hirsch’s call never to offer one [yanme][hirsch]. George Lampropoulos runs a trial on one app and a hard paywall on another, and says the same: test your own app [george].',
          'Bon Goo reports that a $49.99 yearly plan with a 7-day trial made 6x more than a $24.99 plan without one. Price and trial changed together, so the result does not isolate either [bongoo].',
          'In Adapty’s customer data, presented by Kirill Potekhin, subscription cohorts that started with a trial retained better on weekly, monthly and annual plans [trial-retention]. Mauro Botanes warns why such comparisons can mislead: product, category and who chooses to buy differ between trial users and direct buyers, so compare equivalent users in the same app over the same window [mauro-trial].',
          'Both camps agree on what decides it. Ashley Fauset of Maple Media saw PicStitch convert without a trial because its value is obvious, while removing the trial from the SwiftScan scanner lowered conversion because users needed to try it first [trial-design]. Keep a trial when people must experience the app before they trust it.',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-trial-retention.webp' },
      },
      {
        h: 'How long, and on which plan',
        p: [
          'Most Health & Fitness trials are short: 43.7% of trial starts are one to three days, 54.6% four to seven days and 1.7% eight days or more [bench].',
          'If you keep a trial, David’s rule in 10 of his 20 roasts is three days rather than seven, on the yearly plan only, with its length written clearly [house-trialshape]. The 2026 report he cites in his one sec review leans the other way: annual trials of 1 to 3 days convert to paid at a median 18.9% against 21.3% for 4 to 7 days, figures that describe the report’s sample, not your app [one-sec].',
          'For AI apps, the cost of free users changes the math. Phil Carter suggests capping AI usage during a trial rather than only shortening it, and Hamza Alsamraee predicts hard paywalls will spread because some top users cost more than a few dollars a month [ai-trials].',
          'When most weekly trials started after onboarding are cancelled on the first day, Adapty’s advice is to test a monthly or annual trial against the weekly one, starting where cancellations run highest, and to track trial-to-paid next to trial volume. The 58.8% first-day cancellation for weekly trials is a cross-app median, not a forecast [weekly-cancel].',
        ],
      },
      {
        h: 'Explain the trial, and keep its promises',
        p: [
          'Cal AI explains its trial in three steps: what the trial gives, a reminder before it expires, and when billing starts [calai]. A reminder promise must match a notification that actually ships; the App Mafia walkthrough of QUITTR flags exactly that [mafia].',
          'Do not hide the trial in a toggle on iOS. Jake Mor reports that free-trial toggles were banned because some apps used them as a dark pattern: switching the trial on silently changed the selected plan from monthly to yearly [toggles]. And never stack a free version with a free trial: in 6 of his 20 roasts David warns that a dismissible paywall plus a trial gives two reasons not to pay [house-notboth].',
          'Expect fast cancellations and design the first day for them. David summarizes a report finding 44% of trials cancelled within 24 hours and 32% within one hour [cancel-fast]. Bon Goo says the two thirds of his trials that do not convert decide in the first 24 hours, so he puts the best experience in that first day [bongoo].',
        ],
        fig: { visual: '/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp' },
      },
      {
        h: 'Alternatives to a free start',
        p: [
          'A small paid start can beat a free one. Vahe Baghdasaryan reports pooled 90-day results from ten health and fitness apps: keeping an annual plan with a seven-day free trial and changing the monthly option to a $1.99 introductory first 30 days raised revenue per user from $2.23 to $2.89 and paying conversion from 10.2% to 12.7% [paid-intro]. On Android, Gabriel A. saw revenue per user rise 39% with a paid seven-day intro instead of a three-day free trial, though price and duration changed together [gabriel-intro].',
          'Another option lets users choose. For MenuFit, a paywall offering either a free 7-day trial or 30 days for $3.99 raised revenue per user by 19.3% [menufit]; the same idea lost 2.7% in a plant-care app [plantcare]. Borrow the idea, not the result.',
          'A softer fallback keeps the trial for the convinced. BoldVoice keeps its 7-day trial paywall at the end of onboarding and offers a free demo, with no card entry, only to people who close it [boldvoice-demo].',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-dyt-menufit.webp' },
      },
    ],
    takeaway: 'For a thin new app, start without a trial or with a short one on the yearly plan; once the product holds users, test trial against no trial on revenue per user, and spell out every billing date in plain words.',
    sources: {
      'house-notrial': house('new-app-no-trial'),
      refund: doc('david-attias', '4ea6beffe3c6ea1b'),
      'slater-pricing': doc('alex-slater', 'slater-blueprint-pricing-tests'),
      yanme: note('yanme-free-trial-vs-no-trial-90-day-ltv'),
      hirsch: doc('max-hirsch', '06986e4e2fe3c3dd'),
      george: doc('george-lampropoulos', '6825cc6fbcb9633f'),
      bongoo: note('bon-goo-pricing-trial-lessons-2026-11-19'),
      'trial-retention': visual('/research/growth-gems-talks/adapty-trial-retention.webp'),
      'mauro-trial': doc('mauro-botanes', 'mauro-trial-selection'),
      'trial-design': note('growth-gems-trial-design-choices'),
      bench: data('paywall-bench'),
      'house-trialshape': house('trial-shape'),
      'one-sec': doc('david-attias', 'cf1b35bcfe377669'),
      'ai-trials': note('growth-gems-ai-apps-trial-length-and-compute-costs'),
      'weekly-cancel': d('adapty-onboarding', 'Most of our weekly trials'),
      calai: visual('/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp'),
      mafia: note('appmafia-2-1-1-onboarding-and-paywalls'),
      toggles: doc('jake-mor', 'f1baabbdb868e534'),
      'house-notboth': house('not-both'),
      'cancel-fast': doc('david-attias', 'x-archive-2112895931062636617'),
      'paid-intro': doc('vahe-baghdasaryan', 'paid-intro-d90'),
      'gabriel-intro': note('gabriel-app-paid-intro'),
      menufit: visual('/research/growth-gems-talks/superwall-dyt-menufit.webp'),
      plantcare: visual('/research/growth-gems-talks/superwall-dyt-plant-care.webp'),
      'boldvoice-demo': note('growth-gems-boldvoice-free-demo-for-paywall-closers'),
    },
    quiz: [
      { q: 'Why does David Attias skip the free trial for a new, unknown app?', options: ['Users see everything in minutes, cancel, and you learn nothing', 'Apple forbids trials for new apps', 'Trials force a higher price', 'Trials need a web checkout'], answer: 0, why: 'For a new, unknown app, users see everything in minutes and cancel, so you learn nothing; he keeps trials for apps with traffic, ratings or paid ads [house-notrial].' },
      { q: 'On Reset’s discount paywall the trial variant converted far better. What happened to proceeds?', options: ['The no-trial variant earned roughly 20 times more', 'The trial variant earned twice as much', 'They were equal', 'Both lost money'], answer: 0, why: 'The trial converted about 37% against 8.7%, yet the no-trial variant earned roughly 20 times the proceeds [slater-pricing].' },
      { q: 'A chart shows trial cohorts retaining better than direct buyers. Why can it mislead you?', options: ['People who choose a trial differ from direct buyers, so the groups are not equivalent', 'Trials are always worse', 'Retention cannot be measured', 'It only covers Android'], answer: 0, why: 'Product, category and who chooses to buy differ between the groups; compare equivalent users in the same product [mauro-trial].' },
      { q: 'What happened to free-trial toggles on iOS?', options: ['They were banned because some apps used them to switch the plan silently', 'They became mandatory', 'They raised conversion everywhere', 'They were allowed on yearly plans only'], answer: 0, why: 'Toggles were banned after apps used them as a dark pattern that changed the selected product without the user realizing [toggles].' },
      { q: 'What does David warn against combining?', options: ['A free version and a free trial', 'A yearly plan and a monthly plan', 'Reviews and a trial', 'A close button and a discount'], answer: 0, why: 'In 6 of his 20 roasts: a dismissible paywall plus a trial gives two reasons not to pay [house-notboth].' },
      { q: 'In Vahe Baghdasaryan’s pooled results, what did adding a $1.99 paid first month do?', options: ['Raised revenue per user from $2.23 to $2.89', 'Cut paying conversion in half', 'Doubled refunds', 'Had no measurable effect'], answer: 0, why: 'Revenue per user rose from $2.23 to $2.89 and paying conversion from 10.2% to 12.7%, in selected, self-reported cohorts [paid-intro].' },
    ],
  },

  {
    id: 'design-trust-personal',
    title: 'A premium look, trust and personalization',
    summary: 'Why the paywall must look as good as the product, how proof and an honest exit build trust, and how to reuse what the user told you.',
    minutes: 7,
    intro: 'Users weigh the price against what the screen looks like and how well it speaks to them. A paywall that drops in quality after a polished onboarding, hides the exit or ignores what the user just told you loses buyers who were ready to pay.',
    sections: [
      {
        h: 'As premium as the onboarding',
        p: [
          'In 16 of his 20 recorded roasts, David Attias asks for a paywall that looks as premium as the onboarding: real images or video instead of icons, emoji and bullet lists, one palette, readable contrast and no empty space [house-premium].',
          'In a February roast of a plane-identification app, he praised the onboarding’s imagery, animation and quiz, then criticized the abrupt switch to a largely text-only paywall. Looking at generated variants, he rejected poor contrast between light imagery and text, and one that forgot the prices [feb-roast]. An attractive background is not enough on its own.',
          'Alex Slater says a hard-paywalled app must look premium and deliberate: spelling mistakes, default system icons, small default text and an obviously vibe-coded look reduce willingness to pay. He recommends custom fonts, one icon pack, a simple monochrome brand and fewer elements on screen, as positioning judgment rather than a measured test [slater-design].',
        ],
      },
      {
        h: 'Trust: real proof and an honest exit',
        p: [
          'Alex Vech’s social-proof pattern uses specific user counts, ratings and testimonials, and he suggests testing exact against rounded counts [vech-patterns]. David praised one sec for a founder note explaining why the indie app charges instead of selling data [one-sec].',
          'On a hard paywall, David says not to put a free way out on the screen itself, but whatever close or back control exists must work, a note in 9 of his 20 roasts [house-close]. Anada Lakra learned the cost of removing the exit: taking the close button away, or forcing a discounted trial on close, lifted trial starts, but refunds rose by more than the extra trials once the data matured [boldvoice-demo].',
          'If you want to change how the paywall can be dismissed, run it as an A/B test with attribution intact. David notes that paywall tools support delayed close icons and such tests; either way, keep billing and dismissal understandable [dismiss].',
        ],
      },
      {
        h: 'Use what the user told you',
        p: [
          'Half of top apps personalize the onboarding, yet few carry it to the paywall. Adapty found that 52% of top-50 US apps per category personalize the onboarding, 88% in Health & Fitness, but only 9% of paywalls use the user’s name or goal, and only 19.2% of apps save user attributes during onboarding [answers].',
          'In 5 of his 20 roasts David asks to reuse onboarding answers on the paywall, such as goal, plan, gender or place, so the offer feels made for this user [house-personal]. Yazio, at about $1M a month in Adapty’s estimate, does it in its headline, promising to help the user reach their goal weight by a date [library].',
          'Test a headline or plan that repeats the user’s stated goal against your current paywall, measuring paid conversion and revenue per open. The 13–35% revenue-per-user lift Adapty cites comes from tests in other apps, not a forecast for yours [personal].',
          'Personalization can also mean segmenting by intent. Nick Godwin warns that a test across your whole audience optimizes for an average user who may be only 20–40% of users, and suggests one onboarding question before the paywall to tell segments apart [pitfalls].',
          'Max Hirsch builds the whole paywall around that answer. His one-page playbook makes onboarding the pitch: ask the goal, take an input such as a scan or a level test, mirror it back, show the user’s plan with a date, then unlock it right after that moment, under a headline that states their goal, a timeframe and why it is inevitable with the app (“Your plan to” followed by their goal and a date). It is a founder’s checklist without test results [max-playbook].',
        ],
        fig: { visual: '/research/podcast-visuals/andy-daily-yoga-personalization.webp' },
      },
      {
        h: 'Carry the ad’s promise to the paywall',
        p: [
          'Joseph Choi follows one promised outcome from the content through the store page, the personalized onboarding, the trial and the payment, and fixes that continuity before reaching for psychological tricks [joseph]. Adapty’s onboarding advice points the same way: compare paid and organic users of the same app, then carry the ad creative’s promise onto the first screen and the paywall [meta-users].',
          'Later paywalls should speak to the moment that triggered them. Dan Burcaw keeps the onboarding paywall but customizes later ones to the feature the user is trying to unlock, and Zumba’s paywall right after a free beginner class converts well [contextual].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-promise-continuity.webp' },
      },
    ],
    takeaway: 'Make the paywall as polished as the best screen before it, keep the proof real and the exit honest, and repeat the user’s own goal and the ad’s promise in the offer.',
    sources: {
      'house-premium': house('premium'),
      'feb-roast': doc('david-attias', 'roast-2026-02-19-consistent-premium-experience'),
      'slater-design': doc('alex-slater', 'slater-blueprint-design-positioning'),
      'vech-patterns': doc('alex-vech', '59ffa99e9c11417f'),
      'one-sec': doc('david-attias', 'cf1b35bcfe377669'),
      'house-close': house('close-control'),
      'boldvoice-demo': note('growth-gems-boldvoice-free-demo-for-paywall-closers'),
      dismiss: doc('david-attias', 'x-archive-2048039073340662172'),
      answers: note('adapty-onboarding-2026-answers-to-paywall'),
      'house-personal': house('personalize'),
      library: data('paywall-library'),
      personal: d('adapty-onboarding', 'We ask quiz questions'),
      pitfalls: note('growth-gems-experimentation-pitfalls'),
      joseph: d('joseph-choi', 'Our video performs well'),
      'meta-users': d('adapty-onboarding', 'Do users from Meta ads'),
      contextual: note('growth-gems-contextual-paywalls-by-feature-and-intent'),
      'max-playbook': note('max-hirsch-paywall-playbook-2026-11-24'),
    },
    quiz: [
      { q: 'What does David ask a paywall to use instead of icons, emoji and bullet lists?', options: ['Real images or video', 'More text', 'A countdown timer', 'A comparison table'], answer: 0, why: 'In 16 of his 20 roasts he asks for real images or video, one palette and readable contrast [house-premium].' },
      { q: 'What happened when BoldVoice removed the close button from its paywall?', options: ['Trial starts rose, but refunds rose by more', 'Revenue doubled', 'Ratings improved', 'Nothing changed'], answer: 0, why: 'Removing the close button lifted trial starts, but refunds rose by more than the extra trials once data matured [boldvoice-demo].' },
      { q: 'What share of top apps’ paywalls use the user’s name or goal?', options: ['9% of paywalls', '52% of paywalls', '88% of paywalls', '19.2% of paywalls'], answer: 0, why: 'Only 9% of paywalls use the user’s name or goal, while 52% of top apps personalize the onboarding [answers].' },
      { q: 'How should you read the personalization lift Adapty cites from other apps’ tests?', options: ['As a reason to test, not a forecast for your app', 'As a guaranteed result', 'As the minimum you should get', 'As proof personalization always wins'], answer: 0, why: 'The 13–35% lift comes from tests elsewhere, not a forecast for this app; test your own headline against a control [personal].' },
      { q: 'Why segment a paywall test by user intent?', options: ['A whole-audience test optimizes for an average user who may be a minority', 'Apple requires segments', 'It doubles the sample size', 'It removes the need for a control group'], answer: 0, why: 'A test across the whole audience optimizes for an average user who may be only 20–40% of users [pitfalls].' },
      { q: 'What headline does Max Hirsch’s paywall playbook recommend?', options: ['The user’s goal, a timeframe and why it is inevitable with the app', 'The full feature list', '“Go Pro” with a discount badge', 'The price, before anything else'], answer: 0, why: 'His formula is their goal plus a timeframe plus why it is inevitable with you, as in “Your plan to” followed by their goal and a date, shown after onboarding has built their plan [max-playbook].' },
    ],
  },

  {
    id: 'placements-and-tests',
    title: 'Second offers and experiments judged on revenue',
    summary: 'What to show after a user says no, how to measure each placement, what to test first, and how to tell a real win from a mirage.',
    minutes: 8,
    intro: 'Your first paywall is one placement among several, and your first version will not be your best. This chapter covers what to show after a user says no, what to test first, and how to tell a real win from a mirage.',
    sections: [
      {
        h: 'After the first no',
        p: [
          'Alex Vech walked through ten apps that show another paywall after the first is dismissed: a discounted annual offer after the first session, exit offers, a lower-commitment 3-month plan after an annual plan is declined, offers right after a trial starts and gates on feature taps. His count is two to four paywalls per app, each tied to a different moment and offer, though the thread measures no extra revenue [second].',
          'Top apps are more restrained inside the onboarding: only 8% show two or more paywalls there [position]. David Attias’s position since August 2026 is not to stack a second, cheaper paywall right after the first is dismissed; his earlier sessions praised the discounted second offer, so treat those as history. The rule appears in 4 of his 20 roasts [house-nosecond].',
          'Others report the opposite result. Alex Slater says QUITTR’s abandoned-checkout offer made nearly double the main paywall’s revenue [exit]. If you test one, set it up as its own placement, measure proceeds, and check review risk and renewal transparency before you ship it [exit-test].',
        ],
      },
      {
        h: 'Measure each placement on its own',
        p: [
          'Users convert differently during onboarding and afterwards, so Thomas Petit reads A/B results separately for the onboarding paywall and the later ones. Adding paywalls to the onboarding usually raises paywall views, but it moves the app toward freemium, so decide first what your free users are worth [separate].',
          'Jake Mor tags revenue by placement and looks for the actions that correlate with purchase intent before adding more paywalls [placement-rev]. Gabriel A.’s team ran four paywall variants and six triggers on one feature; he argues that where a paywall appears deserves as much attention as how it looks. Log who saw which paywall, so a placement change is not mistaken for a design effect [triggers].',
        ],
        fig: { visual: '/research/podcast-visuals/patrick-paywall-testing.webp' },
      },
      {
        h: 'Test big things first',
        p: [
          'With little traffic, small tweaks never reach a verdict. Sviat Hnizdovskyi advises new apps to pit two or three proven paywall styles against each other and compare revenue per user over time, then test showing the paywall more often, and only then run price tests [big-swings].',
          'Alex Slater’s estimate of the stakes: price and plan changes can move revenue 20–100%, while copy, colors and images move it about 5–10%. He duplicates one paywall, changes one thing, splits traffic evenly and waits weeks so one viral day from an unusual audience cannot pick the winner [slater-pricing].',
          'Test the screens before the paywall too. Jake Mor sees teams test their paywall while leaving the onboarding before it unchanged, only because experimenting there is harder [before].',
        ],
      },
      {
        h: 'Judge on revenue per download, not trial starts',
        p: [
          'Compare variants on proceeds per download: a trial can raise conversion yet lose revenue when the product’s result takes weeks [slater]. Anada Lakra saw a harder paywall raise trial starts while refunds rose, and followed the gain through refunds and real product use before deciding [anada].',
          'Expect most tests to lose. Albert Cheng of Chess.com puts realistic win rates at 30–50%, and Duolingo keeps 1–2% hold-out groups for big features and runs retention tests three to four weeks to rule out novelty. A trial-picker paywall that usually lifts revenue lost 2.7% in a plant-care app: check you are not the exception [pitfalls].',
          'Luis von Ahn compares the immediate revenue of a paywall change with repeat use over a long enough window, and decides in advance how much damage to retention is acceptable [luis].',
          'Record your losers and revisit your winners. Gabriel A. retired two paywall redesigns after negative results, accepting evidence against a favoured idea [negative]. And when conversion fell as ad spending grew, Jake Mor checks whether scaling changed the audience before treating an old winner as permanent [audience].',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-dyt-plant-care.webp' },
      },
    ],
    takeaway: 'Tag every paywall by placement, test whole concepts and prices before button colors, and declare a winner only on revenue per download after refunds, over a window long enough to see renewals.',
    sources: {
      second: doc('alex-vech', '520b868e3236c99c'),
      position: doc('adapty-onboarding', 'adapty-onboarding-paywall-position'),
      'house-nosecond': house('no-second-paywall'),
      exit: doc('alex-slater', 'slater-blueprint-exit-discount'),
      'exit-test': d('alex-slater', 'Is an abandoned checkout discount paywall'),
      separate: note('growth-gems-separate-onboarding-and-later-paywalls'),
      'placement-rev': doc('jake-mor', '17c3fcc2f84fac7c'),
      triggers: note('gabriel-app-paywall-triggers'),
      'big-swings': note('growth-gems-early-paywall-tests-big-swings-first'),
      'slater-pricing': doc('alex-slater', 'slater-blueprint-pricing-tests'),
      before: doc('jake-mor', 'ceffc59d2afd070a'),
      slater: d('alex-slater', 'Should I add a free trial'),
      anada: d('anada-lakra', 'A harder paywall increased'),
      pitfalls: note('growth-gems-experimentation-pitfalls'),
      luis: d('luis-von-ahn', 'How should I judge a paywall'),
      negative: note('gabriel-app-negative-tests'),
      audience: d('jake-mor', 'Our paywall used to work'),
    },
    quiz: [
      { q: 'What is David Attias’s current position on a second, cheaper paywall shown right after the first is dismissed?', options: ['Do not stack it', 'Always add one', 'Add two more', 'Only on Android'], answer: 0, why: 'Since August 2026 he says not to stack a second, cheaper paywall right after the first is dismissed; earlier praise is history [house-nosecond].' },
      { q: 'Why read results for the onboarding paywall and later paywalls separately?', options: ['Users convert differently at each moment', 'They use different currencies', 'Apple requires it', 'Later paywalls never convert'], answer: 0, why: 'Users convert differently during onboarding and afterwards, so the two moments deserve separate reads [separate].' },
      { q: 'According to Alex Slater, which changes move revenue the most?', options: ['Price and plan changes', 'Button color', 'Copy', 'Images'], answer: 0, why: 'Price and plan changes can move revenue 20–100%, copy, colors and images about 5–10% [slater-pricing].' },
      { q: 'What win rate should you realistically expect from your experiments?', options: ['About 30–50% of tests', 'About 90–100% of tests', 'Every single test', 'Under 1% of tests'], answer: 0, why: 'Albert Cheng puts realistic win rates at 30–50%, higher in untouched parts of the funnel [pitfalls].' },
      { q: 'Paywall conversion fell as your ad spending grew. What does Jake Mor check first?', options: ['Whether scaling changed the audience', 'Whether the button faded', 'Whether Apple changed its fees', 'Whether the trial is too long'], answer: 0, why: 'He checks whether scaling acquisition changed the audience before treating an old paywall winner as permanent [audience].' },
      { q: 'A harder paywall raised trial starts. What did Anada Lakra follow before keeping it?', options: ['Refunds and real product use', 'App Store ranking', 'Paywall views', 'Social shares'], answer: 0, why: 'She followed the gain through refunds and meaningful product use, since trial starts are not net revenue [anada].' },
    ],
  },

  {
    id: 'web-to-app-and-app-to-web',
    title: 'Web-to-app and app-to-web: getting paid outside the store',
    summary: 'The two routes outside in-app purchase, when a web funnel is worth building, how to build it, the link-out rules in the US and the EU, and what you gain besides fees.',
    minutes: 10,
    intro: 'The App Store is not the only place where people can pay you. This chapter covers the two routes outside it: web-to-app, where people pay on the web before they install, and app-to-web, where your paywall links out to a web checkout. Both can pay off, neither is free, and the rules change by country.',
    sections: [
      {
        h: 'Two routes, three journeys',
        p: [
          'Selling outside the store takes two very different forms. In web-to-app, the ad sends people to a web page or a quiz, they pay on the web through Stripe or a similar provider, and only then install the app and log in [journeys]. In app-to-web, people install the app as usual and the paywall offers a link to pay on the web, next to the in-app purchase [app2web].',
          'Thomas Petit suggests dropping the word “web2app” and naming three paid journeys. App campaigns send the ad to the store and measure the in-app conversion through modelled, often delayed data. A web flow sends the ad to a quiz and a web payment, with data the ad platform can read exactly. A redirect passes the ad through a small web page on the way to the store, then reports the in-app conversion back as web data [journeys].',
          'Redirect is the quiet favorite of 2026 in his account: he says its adoption is soaring. Gessica Bicego says redirect campaigns take roughly 80% of spend in the apps she works with and are her usual starting point, while web quizzes are generally not her best default; that share describes her clients, not the market [journeys][gessica].',
        ],
        fig: { visual: '/research/thomas-petit-x/app-journey-matrix.webp' },
      },
      {
        h: 'When a web funnel is worth building',
        p: [
          'Choose it for how long your product takes to explain, not to save fees. Thomas Petit says apps with an instant wow, such as games, photo and video editors or simple utilities, are hard to move to the web, while health and fitness, education, dating or fintech apps that need explaining suit a web flow. He also recalls a web funnel of his that failed after more than a million dollars [w2a].',
          'Jessica Gotti, head of performance marketing at Bend, calls web onboarding a product in itself that needs time, budget and iteration. It works best for high-value subscriptions with a promise a 10–20 second ad cannot explain, such as the relationship app Paired, and may not suit casual games or utilities whose need is obvious [gotti].',
          'Its supporters are loud. Ernesto Lopez claims every app above $200K a month uses web funnels for its Meta ads, citing 3% instead of 30% in fees, ads that optimize better and full attribution [ernesto]. Read it as one founder’s conviction: Thomas Petit calls fees the wrong reason to switch, and Gessica Bicego rarely starts with a web quiz [w2a][gessica].',
        ],
      },
      {
        h: 'Build the web funnel',
        p: [
          'Mirror what people already know. Zumba lets users pick monthly or yearly in the app, then shows a stripped-down web page that mirrors Apple’s purchase sheet, which the team says helped conversion a lot, without giving a figure [w2a]. Andrey Shakhtin of FunnelFox says web funnels commonly offer three plans: a month, three months and a year, or a week, a month and three months [planmix].',
          'On the web you can drop the free trial. Rise Science mostly offers a heavily discounted first period instead, such as half price for the first month, because a free trial teaches the ad algorithm to find people who start it and cancel a minute later. Some companies find web trials work as well, so test it [rise]. A money-back guarantee mostly lives in web funnels, because the stores control in-app refunds: Reading.com replaced the trial with a 30-day guarantee on part of its web funnel, and conversion fell but buyers had higher intent [guarantee].',
          'Watch the step the store used to do for you. After paying on the web, people still have to install the app and log in, and Sylvain Gauchet warns to watch that purchase-to-login funnel [w2a]. Thomas Petit’s rules of thumb: about 50% bouncing on the first page is reasonable, judge conversion from visitors who stayed to payment, and remember that harder web paywalls can raise short-term conversion but also refunds and chargebacks [mailbag].',
        ],
      },
      {
        h: 'App-to-web: a link on your paywall',
        p: [
          'In the United States, Jake Mor summarized Apple’s position in June 2026: you may link out to a web checkout for any reason, but in addition to in-app purchase, not instead of it. The link must open Safari rather than an in-app browser, apart from case-by-case exceptions, and the paywall must still offer the in-app option rather than bury it in settings [app2web]. As of November 2026 Apple takes no commission on these US link-outs: in August 2026 it proposed up to 15%, or 5% for small developers, and a judge will decide [david-web].',
          'The EU works differently. Since 1 October 2026, apps on EU storefronts can add a web link-out or another in-app checkout beside Apple’s, with Apple’s option at least as prominent. Commissions drop but do not vanish: 26% or 15% through Apple, 15% or 10% for a web link-out, and your choice holds for 12 months across all EU storefronts [eu].',
          'The math cuts both ways. Alex Slater reports a Reset test that sent buyers to Stripe, at about 3% in fees: it converted less than Apple’s purchase but earned almost double the revenue per user [web-checkout]. The EU worked example, with 5% provider fees and 5% fewer purchases, has Apple winning three of four comparisons, so small apps on the 15% rate probably should not bother unless they need pricing Apple does not support [eu].',
          'Adapty’s one-year review of US web paywalls shows why to test rather than copy: three apps, three verdicts. One app on the 30% tier earned +53% revenue per user with an offer rethought for the web; another, on the 15% tier, lost 9% with the same prices as in the app and a smaller basket per buyer, and stopped the test. David Attias presented it to his mentees as something to test on your own numbers [david-web].',
          'Rules move fast. Store rules on external purchase links vary by country and change often [w2a], and AppMagic reports that in 2026 third-party app stores became directly downloadable from Google Play in the US [platforms]. Check the current terms for each storefront before you ship a link; the flow still has to pass App Review [eu].',
        ],
      },
      {
        h: 'What you gain besides fees',
        p: [
          'Phil Carter lists three gains: faster iteration without app review, more exact data for ad networks, and fees you avoid [w2a]. CardPointers gives webinar and creator audiences a web link with about 30% off, funded by the fee it avoids, and keeps attribution for each partner [w2a].',
          'Some things only work on the web. Thomas Petit calls post-purchase upsells, such as PDFs, methods or body scans, the real prize, because they are hard to sell as in-app purchases; Sylvain Gauchet finds that overstated but a nice bonus at scale [w2a]. Physical goods must be sold outside in-app purchase, without Apple’s commission [physical], and Visible sells a heart-rate armband at cost, which forces web checkout and lets members pay from health savings accounts [visible].',
          'Count the whole bill before you switch. A payment provider adds roughly 5% on a €9.99 subscription, and a merchant of record about 3.5 points more. Rerun the worked example with your own revenue, provider fee and a 5–10% conversion loss before you enable anything [eu].',
        ],
      },
    ],
    takeaway: 'Build a web funnel when your product needs explaining, add a paywall link-out where the storefront allows it and the math works, and judge both on net revenue after fees, refunds and the buyers lost between payment and login.',
    sources: {
      'david-web': { kind: 'doc', mentor: 'david-attias', id: 'deck-2026-11-22-web-to-app' },
      journeys: note('thomas-petit-x-app-journey-matrix'),
      app2web: doc('jake-mor', '62593317e57c3816'),
      gessica: note('gessica-meta-2026-campaign-types'),
      w2a: note('growth-gems-web-to-app-when-and-how'),
      gotti: note('growth-gems-web-onboarding-for-complex-high-ltv-offers'),
      ernesto: doc('ernesto-lopez', '5392718614f96261'),
      planmix: note('growth-gems-plan-mix-and-premium-options'),
      rise: note('growth-gems-web-funnels-discounted-paid-trials'),
      guarantee: note('subscription-playbook-money-back-guarantee'),
      mailbag: doc('thomas-petit', 'thomas-mdm-mailbag-8-2026'),
      eu: note('subscription-playbook-eu-alternative-payments-2026'),
      'web-checkout': doc('alex-slater', 'slater-blueprint-web-checkout'),
      platforms: note('appmagic-decade-2026-platform-shifts'),
      physical: note('subscription-playbook-physical-products-subscriptions'),
      visible: doc('luke-martin-fuller', '7fa1ebe36f3e964b'),
    },
    quiz: [
      { q: 'What should decide whether you build a web funnel, according to Thomas Petit?', options: ['The fees you save', 'How long your product takes to explain before people buy', 'Whether your competitors have one', 'The country you live in'], answer: 1, why: 'He chooses web-to-app by time-to-aha, not fee savings: apps that need explaining suit a web flow, instant-wow apps do not [w2a].' },
      { q: 'In the United States, how may an iOS app link out to a web checkout, per Jake Mor’s summary of Apple’s position?', options: ['Instead of in-app purchase', 'In addition to in-app purchase, opening Safari, with the in-app option kept on the paywall', 'Only inside an in-app browser', 'Not at all'], answer: 1, why: 'A web checkout link can be used in addition to, not instead of, in-app purchase; it must open Safari, and the paywall must still offer the in-app option [app2web].' },
      { q: 'Why does Rise Science prefer a discounted first period to a free trial on its web funnel?', options: ['Apple requires it', 'A free trial teaches the ad algorithm to find people who start a trial and cancel', 'Discounts are cheaper to build', 'Users dislike trials everywhere'], answer: 1, why: 'Leon Sasson says the discounted first period helps the ad algorithm, which otherwise finds people who start a trial and cancel a minute later [rise].' },
      { q: 'Which Meta campaign type does Gessica Bicego usually start with?', options: ['A web quiz', 'Redirect', 'SKAN', 'Search only'], answer: 1, why: 'Redirect campaigns account for roughly 80% of spend in the apps she works with and are her usual starting point; web quizzes are generally not her best default [gessica].' },
      { q: 'Half the visitors leave your web funnel on its first page. What does Thomas Petit say?', options: ['That is reasonable: judge conversion from the visitors who stayed to payment', 'Shut the funnel down', 'Add a harder paywall', 'Move the payment to the first page'], answer: 0, why: 'He calls about 50% bounce on the first page reasonable and judges conversion from non-bounced visitors to payment [mailbag].' },
      { q: 'Which step does the store handle for you that a web funnel must manage itself?', options: ['Taking the payment', 'Getting the buyer to install the app and log in', 'Showing the ads', 'Writing the onboarding'], answer: 1, why: 'After a web purchase people still have to install the app and log in, so watch the purchase-to-login funnel [w2a].' },
    ],
  },
];
