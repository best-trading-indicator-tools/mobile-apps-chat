import type { Chapter, LessonSource } from '../course-lessons';

// Step "first-session" (Win the first session, D1): six chapters, each with its quiz.
// Every number in a paragraph, a right answer or a `why` appears in a source that the same text cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });
const house = (id: string): LessonSource => ({ kind: 'house', house: 'paywall', id });
const ob = (id: string) => doc('adapty-onboarding', `adapty-onboarding-${id}`);

export const chapters: Chapter[] = [
  {
    id: 'not-before-100',
    title: 'Not before 100 downloads a day',
    summary: 'Why traffic comes before onboarding and paywall work, the order to optimize in once you have it, and the two things you fix right away.',
    minutes: 6,
    intro: 'This step is about the first session, but it starts with a warning. Tuning an onboarding that ten people a day see is guesswork. David Attias’s rule is simple: first get enough people into the app, then make the first session better. This chapter explains the rule, its reasons and its exceptions, so you know whether the rest of this step is for you yet.',
    sections: [
      {
        h: 'The rule: downloads first',
        p: [
          'Once your app is live on the App Store or Google Play, David says your single obsession should be reaching at least 100 downloads a day, organic or paid. Until then, questions like what to change in the onboarding, the paywall or which feature to add are good questions for later [live].',
          'He calls 100 an arbitrary floor, chosen on purpose. Getting 10 to 30 downloads a day is easy even without a viral video, so 100 forces a real step up in distribution, and more is better [live]. If you are not there yet, go back to the Organic step: views that turn into downloads are the work of the moment.',
        ],
      },
      {
        h: 'Why you cannot optimize below that',
        p: [
          'At 20 to 30 downloads a day there is not enough data to optimize anything: a change to a screen looks like a win or a loss by chance. And if a badly warmed-up account brings views from outside your target market, those downloads are almost worthless as a signal, because they are not the people you sell to [live].',
          'Reaching that volume takes more reach than founders expect. Jack Friks reported millions of views over the last 30 days for his couples app, and an average of 60 to 100 downloads a day; he called it a good start with a lot of work left [jack]. Alex Slater sets his first goals the same way, in downloads (1, 10, then 100) rather than revenue [slater].',
        ],
        fig: { visual: '/research/founder-visuals/marc-onboarding-funnel.webp' },
      },
      {
        h: 'The order once you get there',
        p: [
          'David’s funnel order has three stages: first, views that turn into downloads; second, onboarding completion; third, how many people reach the paywall and pay. Above 100 downloads a day, analyze onboarding completion first, then paywall views and payments [live].',
          'Later refinements come after that, such as a different onboarding by source, one for TikTok and one for Instagram, or by audience. The skills follow the same order: making views, then views that reach the App Store page and install, then conversion optimization [live]. Marc Lou’s funnel, shown with this chapter, makes the same point visually: each stage loses people, so the later stages only become readable once enough traffic enters at the top [marc].',
        ],
      },
      {
        h: 'Two things you fix right away',
        p: [
          'The rule has exceptions. Fix bugs in the onboarding or on the payment page immediately, whatever your traffic: a broken purchase screen is not an optimization question. A bug in the screens after the purchase can wait [live].',
          'If your live app has no viral feature, add one, and only one, before you push distribution. And when the funnel is visibly broken, for example a listing that works but almost nobody finishing the onboarding, work on the funnel anyway [live].',
        ],
      },
    ],
    takeaway: 'Get to about 100 downloads a day from your target market first, fix only bugs and one viral feature meanwhile, then optimize onboarding completion and the paywall in that order [live].',
    sources: {
      live: doc('david-attias', 'live-2026-11-19-100-downloads'),
      jack: doc('jack-friks', '874b9a238021ec94'),
      slater: doc('alex-slater', 'slater-blueprint-mvp-scope'),
      marc: visual('/research/founder-visuals/marc-onboarding-funnel.webp'),
    },
    quiz: [
      { q: 'How many downloads a day does David Attias want before you work on the onboarding or the paywall?', options: ['At least 100', 'About 10', 'About 30', 'At least 1,000'], answer: 0, why: 'Once the app is live, his single obsession is reaching at least 100 downloads a day, organic or paid [live].' },
      { q: 'Why is 20 to 30 downloads a day not enough to optimize?', options: ['There is not enough data, so a change looks like a win or a loss by chance', 'Apple hides apps below that level', 'The paywall cannot be shown to so few people', 'Ad platforms stop counting installs'], answer: 0, why: 'At 20 to 30 downloads a day there is not enough data to optimize [live].' },
      { q: 'Once you pass 100 downloads a day, what do you analyze first?', options: ['Onboarding completion', 'The price of the annual plan', 'New features', 'The app icon'], answer: 0, why: 'Above 100 a day, analyze onboarding completion, then paywall views and payments [live].' },
      { q: 'Your app gets 15 downloads a day. Which change should you still make now?', options: ['Fix a bug on the payment page', 'Redesign the paywall', 'Add three new features', 'A/B test two onboardings'], answer: 0, why: 'Bugs in the onboarding or on the payment page are fixed right away, whatever the traffic [live].' },
      { q: 'Why can downloads from a badly warmed-up account mislead you?', options: ['Its views can come from outside your target market', 'They are counted twice by the store', 'They always convert better', 'They lower your App Store rating'], answer: 0, why: 'A botched warm-up can bring views from outside the target market, and those downloads are almost worthless as a signal [live].' },
    ],
  },
  {
    id: 'decided-in-session-one',
    title: 'Why day 1 is decided in the first session',
    summary: 'Where new users leave, what finishing the onboarding tells you, and how to count it without fooling yourself.',
    minutes: 6,
    intro: 'Someone installs your app because a video, an ad or a store page promised them something. The first session is where that promise is kept or broken, and it is also where most of the people who leave, leave. Before you change a single screen, learn where users drop, what finishing the onboarding really tells you, and how to count it honestly.',
    sections: [
      {
        h: 'Two jobs: the feed and your first screen',
        p: [
          'Daniel Kwon splits every short video into two jobs. In the feed, a promise keeps a stranger watching. Then your app’s first screen has to keep that promise, or you get views and no users. His check before briefing any creator: can a brand-new user reach the moment that proves the promise in session 1? If not, find a promise the product can keep, or change the product, not the script [kwon].',
          'Roy Lee’s advice for a launch that went viral while users leave after one session: attention and activation are two separate problems. Find the first useful action in your product and the friction that stops people from reaching it [roy].',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/views-vs-users-two-screens.webp' },
      },
      {
        h: 'The first screen loses the most people',
        p: [
          'In the median app that builds its onboarding with Adapty, 10.2% of onboarding sessions end on screen 1, five times more than on any later screen. Screen 2 loses 1.8%, screen 3 loses 1.5%, and the following screens lose between 1.2% and 0.5% each. Users who get past the opening mostly finish [screen1].',
          'Adapty reads screen 1 as the handover from the ad: if it does not confirm what the creative promised, people leave before the onboarding has even started. The middle half of apps lose between 6.2% and 18.2% there. Compare yours with that range, then test a first screen that repeats the ad or store promise against your current one [screen1].',
          'Olha Yohansen, who led onboarding at Flo, uses a simple floor: keep at least 75% of users from the first onboarding screen to the second. She also reads the first screen aloud, to check it sounds the way the user would think it [olha].',
        ],
        fig: { chart: 'onboarding-dropoff' },
      },
      {
        h: 'Finishing predicts paying, but does not cause it',
        p: [
          'Adapty followed the users of the median app for 30 days: 91.3% finished the onboarding, 81.5% saw a paywall within a day, and 1.75% became paying subscribers. The big drop is not inside the onboarding. It is between the paywall and the purchase [funnel].',
          'Users who complete the onboarding start trials at 5.47% against 0.24% for those who leave early, and become paid at 2.00% against 0.09%. That gap does not prove that finishing makes people pay: those who leave early had less intent to begin with, and almost none of them ever see a paywall [finishers].',
          'Note what this data does not measure: whether people come back the next day. It follows completion, paywall views and conversion over 30 days, the closest signals of a good first session in the Sauce library, not a day-1 retention benchmark [funnel].',
        ],
      },
      {
        h: 'Count with one denominator',
        p: [
          'Completion has three definitions that must never be mixed: per user (a median of 91.3%), per onboarding open (79.4%) and per session, the screen-by-screen drop-off above. When a founder says 61% of people complete their onboarding, the first question is how it was counted [completion].',
          'Marc Lou’s funnel shows why each stage needs its own count: over 30 days, 17.6k landing visitors became 444 signups, 301 of them created a website, 19 started a trial and 10 paid. The largest drop after setup came right before the trial, which is where to look first [marc-funnel].',
          'Jon Yongfook found that his signup numbers were distorted by accounts that were not real people. Before you blame the onboarding, look at a sample of new accounts, separate abuse from real people and count how many real people reached the first meaningful action [jon].',
        ],
        fig: { visual: '/research/founder-visuals/marc-onboarding-funnel.webp' },
      },
    ],
    takeaway: 'Make screen one confirm the promise that brought the user in, count completion with one definition, and find the biggest loss before you change anything.',
    sources: {
      kwon: note('daniel-kwon-first-screen-story-hunt-2026-11-20'), roy: d('roy-lee', 'Our launch went viral'),
      screen1: ob('first-screen'), olha: note('subscription-playbook-onboarding-heart-aha'),
      funnel: ob('funnel'), finishers: ob('finishers-pay'), completion: d('adapty-onboarding', '61% of people'),
      'marc-funnel': note('marc-lou-onboarding-funnel-visual'), jon: d('jon-yongfook', 'Only 1% of signups'),
    },
    quiz: [
      { q: 'Where does the median onboarding lose the most sessions?', options: ['On the first screen', 'On the paywall screen', 'Halfway through the questions', 'On the last screen'], answer: 0, why: '10.2% of sessions end on screen 1, five times more than on any later screen [screen1].' },
      { q: 'In Adapty’s 30-day funnel, where is the biggest drop?', options: ['Between screen 1 and screen 2', 'Between the paywall and the purchase', 'Between install and first open', 'Between the trial and the first renewal'], answer: 1, why: '91.3% finish and 81.5% see a paywall within a day, but only 1.75% become paid: the big drop is between the paywall and the purchase [funnel].' },
      { q: 'Users who finish the onboarding start trials far more often than those who leave early. What can you conclude?', options: ['Finishing the onboarding causes people to pay', 'Longer onboardings always earn more', 'Finishing predicts paying, but early leavers also had less intent and rarely saw a paywall', 'Early leavers should get a second paywall'], answer: 2, why: 'The gap is not causal: users who leave early had less intent, and almost none of them see a paywall [finishers].' },
      { q: 'A founder tells you 61% of people complete their onboarding. What should you ask first?', options: ['Which country the users are in', 'How completion was counted: per user, per open or per session', 'How many plans the paywall shows', 'Whether the app has a free trial'], answer: 1, why: 'Per-user completion (91.3% median), per-open completion (79.4%) and per-session drop-off are different definitions that must never be compared with each other [completion].' },
      { q: 'What does Daniel Kwon check before briefing creators?', options: ['That the video uses a trending sound', 'That a new user can reach the proof moment in their first session', 'That the creator has a million followers', 'That the app offers a free trial'], answer: 1, why: 'His first-screen check: can a new user reach the proof moment in session 1? If not, change the promise or the product, not the script [kwon].' },
    ],
  },

  {
    id: 'length-and-questions',
    title: 'Onboarding length and the questions you ask',
    summary: 'How long your onboarding should be depends on the job your app does, and every question must change something the user sees.',
    minutes: 8,
    intro: 'Founders argue about onboarding length as if there were one right number of screens. The evidence says length follows the job your app does, and that what matters is whether each screen earns its place. Here is how to decide what to ask, how many questions to keep and how to word them.',
    sections: [
      {
        h: 'What length tells you, and what it doesn’t',
        p: [
          'Short flows are finished more often. Per onboarding open, 89.7% of users complete flows of one to five screens, 74.7% flows of six to ten, 68.0% flows of 11 to 20 and 62.8% flows of 21 screens or more [length].',
          'But longer flows qualify the trials they start. Trial-to-paid rises from 19.7% for the shortest flows to 30.4% for the longest, and the share of trials cancelled within 24 hours is 59.8% for the shortest flows against 41.2% for the longest [quality]. Revenue per open was $0.36 for the shortest flows and $1.39 for flows of 21 screens or more [length].',
          'Do not read that as “add screens”. The longest flows are mostly Health & Fitness and Education quiz flows, and the data is observational: adding screens is not shown to raise revenue. Judge length on paid conversion and revenue per open, and test a shorter version against a longer one inside your own app [length].',
        ],
        fig: { chart: 'onboarding-length' },
      },
      {
        h: 'Length follows the job',
        p: [
          'The median onboarding built with Adapty has 5 screens, from 12 in Health & Fitness to 4 in Utilities. The long categories sell a personal plan, and a personal plan needs questions first [categories].',
          'Phil Carter describes the two extremes: Noom uses over 100 screens to build intent for a personal plan, while AllTrails goes install, account, paywall, in. Ariel Michaeli adds that screen count matters less than the value each screen communicates [complex].',
          'Ravi Mehta sizes onboarding to the stakes. When a weight-loss program converted below target with a 3-step checkout and high refunds, a 25-step intake about history, lifestyle, goals and motivation lifted conversion 40% and cut refunds. A crossword is low stakes and should stay short; a glucose monitor is high stakes and can ask more [tolan].',
          'Completion alone can fool you. Daphne Tideman describes a complex app whose short, question-only onboarding was finished by over 90% of users, yet most were gone by day two: they landed in a complex product and asked “now what?”. Adding setup steps that delivered part of the value lowered completion and improved retention [complex].',
        ],
      },
      {
        h: 'David Attias: length by niche, and a first screen that shows the app',
        p: [
          'David Attias gives the same rule from the maker’s side in his October 30, 2026 live: long onboardings for health and sport, short ones for AI photo or video apps and for utilities such as calculators and PDF scanners. For a first version, 10 to 15 screens is fine; then watch whether the people who finish it pay. If they finish and don’t pay, the onboarding or the paywall failed to convince [david-flow].',
          'In his October 2026 design live he adds one screen to every onboarding, whatever the niche: open on a 10 to 12-second video that shows what the app does, and reuse the same video as the App Store preview [david-design]. It is his recommendation, not a tested result, so measure how many people leave on that first screen before and after you add it.',
        ],
      },
      {
        h: 'Every question must change something',
        p: [
          'Tim Gabe’s test for each question: name the visible change its answer makes to the first experience. If you cannot, defer the question until it does some work. Then compare a shorter path with a personalized one using everyone who entered as the denominator, because people who finish a long quiz are self-selected [tim-q].',
          'Many apps fail this test. 52% of top apps personalize their onboarding, from 88% in Health & Fitness to 10% in Utilities, yet 33% of top apps with a quiz show no plan screen and no playback: users answer, then see nothing change [personal].',
          'Jesse Venticinque applies the same rule to a workout app: ask only what supports the next useful workout, then reduce what the user has to do in a distracting gym [jesse]. Gabriel A. kept his longer onboarding after a test, but planned to explain the purpose of each question and remove the ones that do not change the experience [gabriel].',
          'A question people cannot answer is worse than no question. At Flo, a perimenopause step lost about 10% of conversion twice while the team blamed the design, until audience analysis showed that about 75% of users could not answer it and hit a dead end. Rewritten with the medical team and given skip logic, it won 23% [flo].',
          'One question can carry a whole path. Bitly asks at signup what the user is here to solve, and the answer routes them to a job: connectors want to create and share a link, trackers want to measure outcomes, and each path gets its own aha moments, emails and nudges. Its chief commercial officer describes it as practice, without a test result [bitly].',
        ],
      },
      {
        h: 'Ask in the user’s own words',
        p: [
          'Olha Yohansen calls it heart: speak to one sharply specific user, in their own words. At Flo she added a question during the loading screen before the paywall, “Do you drink more than two cups of coffee a day?”, which only makes sense to someone pregnant or trying to conceive. She says nothing has beaten it since [olha].',
          'Ekaterina Gamsriegler and Olha describe a glucose app that took its answer options from users’ own phrases, mined from reviews, interviews and Reddit. Conversion rose without any change to the paywall, although no figure was published for that lift [placement].',
          'Ravi Mehta separates good friction, which builds confidence, from bad friction, such as questions people cannot answer: “When was your last physical?” became “Have you had a physical in the last six months?” [tolan]. When a flow has many steps, Wyatt Feaster suggests showing truthfully how much remains, without using a progress cue to justify a longer flow [wyatt].',
        ],
        fig: { visual: '/research/podcast-visuals/hannah-personalized-onboarding.webp' },
      },
    ],
    takeaway: 'Keep a question only if its answer visibly changes what the user sees next, write it in their words, and judge length on paid conversion per open, not on completion.',
    sources: {
      'david-flow': doc('david-attias', 'live-2026-10-30-copy-flowbuilder-asc'),
      'david-design': doc('david-attias', 'live-2026-10-22-design-references-colors'),
      length: note('adapty-onboarding-2026-length-revenue'), quality: ob('trial-quality-length'), categories: ob('screens-by-category'),
      complex: note('growth-gems-longer-onboarding-for-complex-apps'), tolan: note('subscription-playbook-conference-tolan-onboarding-2026'),
      'tim-q': d('tim-gabe', 'Should I cut the onboarding questionnaire'), personal: ob('personalization-top-apps'),
      jesse: d('jesse-venticinque', 'How much information'), bitly: note('bitly-tara-robertson-signup-question-triggered-lifecycle-2026-11-25'), gabriel: note('gabriel-app-onboarding-length'), flo: note('subscription-playbook-flo-monetization-experiments'),
      olha: note('subscription-playbook-onboarding-heart-aha'), placement: note('subscription-playbook-paywall-placement-value'), wyatt: note('wyatt-feaster-progress-and-choice'),
    },
    quiz: [
      { q: 'In Adapty’s data, which onboarding flows earned the most revenue per open?', options: ['1–5 screens', '6–10 screens', '11–20 screens', '21 screens or more'], answer: 3, why: 'Flows of 21+ screens earned $1.39 per open against $0.36 for 1–5 screens, an observational result that comes mostly from quiz flows [length].' },
      { q: 'Should you therefore add screens to your onboarding?', options: ['Yes, revenue grows with every screen', 'No: the data is observational, so test length in your own app on paid conversion and revenue per open', 'Yes, but only in Utilities apps', 'No: shorter flows always earn more'], answer: 1, why: 'Adding screens is not shown to raise revenue; judge length by paid conversion and revenue per open and test it inside your own app [length].' },
      { q: 'What is Tim Gabe’s test for keeping an onboarding question?', options: ['It must fit on one line', 'You can name the visible change its answer makes to the first experience', 'It must be multiple choice', 'It must come before the paywall'], answer: 1, why: 'For each question, name the visible change its answer makes; defer questions that do no work yet [tim-q].' },
      { q: 'Daphne Tideman’s app had very high onboarding completion, yet most users were gone by day two. Why?', options: ['The paywall was too expensive', 'Users finished the questions but landed in a complex product without experiencing any value', 'The app sent too many notifications', 'Completion was counted per session'], answer: 1, why: 'Completing questions is not experiencing value; adding setup steps that delivered value lowered completion and improved retention [complex].' },
      { q: 'A new onboarding step at Flo kept losing conversion. What was the real cause?', options: ['The design of the screen', 'Most users could not answer the question and hit a dead end', 'The price on the paywall', 'It was asked too late in the flow'], answer: 1, why: 'About 75% of users could not answer it; rewritten with the medical team and skip logic, it won 23% [flo].' },
      {
        q: 'You are not sure how long your first onboarding should be. What does David Attias suggest?',
        options: ['Exactly three screens', 'Start with 10 to 15 screens, then check whether finishers pay', 'Over a hundred screens', 'No onboarding at all'],
        answer: 1,
        why: 'For a first version he finds 10 to 15 screens fine, then checks whether the people who finish the onboarding pay [david-flow].',
      },
    ],
  },

  {
    id: 'first-real-result',
    title: 'Get to the first real result',
    summary: 'Work back from the habit that keeps users, and let people feel the value before you ask for an account or money.',
    minutes: 7,
    intro: 'The promise that brought a user in has to come true, or visibly start to, before they close the app. This chapter is about the shortest honest path from install to the first result that matters, and about what comes right after the onboarding ends.',
    sections: [
      {
        h: 'Work back from the habit',
        p: [
          'Jacob Rushfinn starts from a behaviour that your data shows predicts long-term retention, the habit moment. He then works back to the aha moment before it, and to the setup step that makes the aha possible. In his hypothetical meditation app, the habit is meditating three times a week, the aha is the first meditation, and the setup is choosing a goal such as sleep or anxiety so that first session fits [rushfinn].',
          'His numbers are an illustration, and an action that correlates with retention does not prove that it causes it. The method still tells you which screens exist to serve the first result and which are side tasks [rushfinn]. Marc Lou’s DataFast keeps its path to three steps, add a website, install the script, connect payments: the minimum needed to connect traffic to revenue [marc-aha].',
        ],
        fig: { visual: '/research/founder-visuals/marc-aha-flow.webp' },
      },
      {
        h: 'Value before the account',
        p: [
          'Duolingo’s web onboarding asks why you are learning, how much you already know and how much time you want to spend a day, then puts you in a first lesson after 13 screens, without asking you to create an account first [duolingo].',
          'David Attias makes the same request in 7 of his 20 recorded live roasts: give a value moment or a short demo before the paywall, and ask for sign-up after it, not before [house-value]. Ravi Mehta lists a password asked before any value as the kind of friction that drains confidence [tolan].',
          'Apps that sell a result show it early. In top Photo & Video apps, 54% show before-and-after screens in the onboarding, while Health & Fitness and Education apps sell the plan with a quiz and a “building your plan” screen [promise].',
        ],
        fig: { chart: 'duolingo-filmstrip' },
      },
      {
        h: 'Six ways to show value before the paywall',
        p: [
          'Ekaterina Gamsriegler and Olha Yohansen list six kinds of value you can deliver before asking for money: a personal projection built step by step, like Noom’s goal date; an emotional micro-moment, like Opal’s years lost to the phone; learning something, like Noom’s calorie quiz; empathy in the questions; a preview of the hero feature; and a freemium aha, like Duolingo’s exercises within 60 seconds and with no account [placement].',
          'Olha adds answers turned into product: Numo turns the tasks you said you keep postponing into tasks with reminders, so you leave the onboarding owning something. An empty app that collects a name and a goal, then shows everyone an identical paywall, delivers none of this [olha].',
          'Tim Gabe’s rule of thumb: when your product can deliver value without many answers, do useful work during the onboarding itself. A longer quiz is worth it only when the answers materially personalize the first experience [tim-len].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-onboarding-payoff.webp' },
      },
      {
        h: 'Make the result worth showing',
        p: [
          'A first result can also be the thing users share. In his October 2026 viral-design live, David Attias says people don’t share to help an app; they share because they identify with the action, to show off. A lifter shares his workout tracker to tell friends he trains, Spotify Wrapped spreads because people are proud of their taste, and a Strava run spreads because the route on the map is theirs [david-share].',
          'So design the result screen as something a user would want to show a partner or a friend, and make it visual: what spreads is what gets shared, not what gets likes. He finds leaderboards, communities and AI chats overdone. In private niches, such as a religion app, keep personal information out of sharing and look at what the top earners in that niche offer instead [david-share].',
        ],
      },
      {
        h: 'After the onboarding: the first action',
        p: [
          'Finishing the onboarding is not the result. Tim Gabe and the Undertone team separate a high onboarding completion rate from actually recording a session, the action the product exists for, and design for the moment people reopen the app on their own [undertone].',
          'Mauro Botanes measures the path from the end of the onboarding to the first logged set in his workout app, watches someone who stalls, names the obstacle and tests one change against the existing flow, with the next workout as a guardrail [mauro]. He also keeps detours off that path: the community invitation comes after the first workout, when people have something to talk about [mauro-discord].',
          'Dharmesh Shah’s version works for any subscription: define the result the customer bought, find the first missing step and help them complete it, then measure that result alongside renewal, not just logins [dharmesh].',
        ],
      },
    ],
    takeaway: 'Pick the action that predicts retention, cut everything optional before the first result, and ask for an account or money only once the user has felt the value.',
    sources: {
      'david-share': doc('david-attias', 'live-2026-10-22-identity-sharing'),
      rushfinn: note('growth-gems-map-activation-back-from-habit-moment'), 'marc-aha': note('marc-lou-aha-flow-visual'),
      duolingo: { kind: 'data', id: 'duolingo' }, 'house-value': house('value-before'), tolan: note('subscription-playbook-conference-tolan-onboarding-2026'),
      promise: ob('category-promise'), placement: note('subscription-playbook-paywall-placement-value'), olha: note('subscription-playbook-onboarding-heart-aha'),
      'tim-len': doc('tim-gabe', 'tim-gabe-onboarding-length'), undertone: doc('tim-gabe', 'tim-gabe-undertone-activation'),
      mauro: d('mauro-botanes', 'New users finish onboarding'), 'mauro-discord': d('mauro-botanes', 'Should our onboarding send'), dharmesh: d('dharmesh-shah', 'How do I reduce cancellations'),
    },
    quiz: [
      { q: 'In Jacob Rushfinn’s method, where do you start when designing activation?', options: ['From the paywall', 'From the habit moment that predicts long-term retention', 'From the first screen', 'From the App Store page'], answer: 1, why: 'He starts from the habit moment, works back to the aha moment and then to the setup step that makes it possible [rushfinn].' },
      { q: 'In Duolingo’s web onboarding, when are you asked to create an account?', options: ['On the first screen', 'Before choosing a goal', 'Not before the first lesson', 'Right after the notification prompt'], answer: 2, why: 'Duolingo puts you in a first lesson after 13 screens without asking you to create an account first [duolingo].' },
      { q: 'When does David Attias want an app to ask for sign-up?', options: ['On the very first screen', 'After a value moment or a short demo', 'Never', 'Only once the trial has ended'], answer: 1, why: 'In 7 of his 20 recorded roasts: give a value moment or a short demo before the paywall, and ask for sign-up after it, not before [house-value].' },
      { q: 'New users finish the onboarding but leave before logging a workout. What does Mauro Botanes do first?', options: ['Redesign the whole home screen', 'Measure the path to the first logged set and watch someone who stalls', 'Invite them to a Discord community', 'Make the trial longer'], answer: 1, why: 'He measures the path from onboarding completion to the first logged set, names the obstacle and tests one change [mauro].' },
      { q: 'What do Tim Gabe and the Undertone team distinguish from a high onboarding completion rate?', options: ['High App Store ratings', 'Actually recording a session, the action the product exists for', 'Notification opt-ins', 'Paywall views'], answer: 1, why: 'They separate completing the onboarding from recording a session, then design for the moment people return on their own [undertone].' },
      {
        q: 'Why do people share a result from an app, according to David Attias?',
        options: ['To help the app grow', 'Because a share button is visible', 'Because the result says something about who they are', 'Because they get a reward'],
        answer: 2,
        why: 'He says people share because they identify with the action shown, to show off, like a lifter’s workout or Spotify Wrapped [david-share].',
      },
    ],
  },

  {
    id: 'permissions-and-trust',
    title: 'Permissions, notifications and trust',
    summary: 'Ask for each permission when it helps, prove what you claim, and say exactly when the user will be billed.',
    minutes: 7,
    intro: 'Every permission prompt, sign-up wall and billing screen asks the user to trust you a little more. Ask too early or without a reason and they refuse; ask at the right moment with a clear benefit and they say yes. This chapter covers the asks of the first session.',
    sections: [
      {
        h: 'Ask at the moment it helps',
        p: [
          'Hannah Parvaz’s principle is to avoid stacking permission prompts before people understand their value, and to ask at the moment they become useful [hannah-perm]. Duolingo follows it on the web: it first has you set a daily goal, then explains reminders, and only then shows the browser’s notification prompt [duolingo].',
          'That explanation screen is common: a notification warm-up before the system prompt appears in 39% of top apps across seven categories, and a sign-up screen in 48% [screens8].',
          'Timing alone is no magic fix. Gabriel A. tested asking for gallery permission on the home screen and saw no improvement. When small changes keep failing, the first value may be hidden: his next test replaces the home screen with the core action itself [gabriel-friction].',
          'On iOS, mind how that warm-up screen is built. Adapty’s paywall-compliance skill lists a Skip or Not now button beside a permission prompt among the shapes Apple has rejected: keep one button, worded Continue, and let people decline in the system prompt itself. The rule is iOS only, because Google asks for a way to decline [perm-shape].',
        ],
        fig: { visual: '/research/podcast-visuals/hannah-permission-timing.webp' },
      },
      {
        h: 'Make saying yes worth it',
        p: [
          'A permission is easier to grant when the user can see what they will get for it. Fishbrain pairs its local-alert permission with an explanation, then sends nearby-activity and weekly-catch reminders [fishbrain]. Coches ties its notification opt-in to the categories the user searches, then sends a relevant listing alert [coches].',
          'A paywall critique session at an app-growth conference made the same point for subscription apps: ask for notification permission in context, show the product working, and state what the trial includes, when billing starts and how to cancel [tolan].',
        ],
        fig: { visual: '/research/app-case-visuals/fishbrain-useful-notifications.webp' },
      },
      {
        h: 'Earn trust before commitment',
        p: [
          'Social proof is one of the common screens of a top-grossing onboarding: 41% of top apps show some [screens8], and Health & Fitness and Education apps add testimonials in 54–62% of cases [promise].',
          'David Attias asks for four to six reviews from real users, with a face when the reviewer agrees, because two reviews make an app look unused. He says it in 5 of his 20 recorded roasts [house-reviews].',
          'Proof has to be real. The App Mafia course’s own onboarding walkthrough contains staged proof and unsupported health claims, which Sauce records as limits, not templates: reject fabricated testimonials, invented comparison graphs and fear-based manipulation [appmafia].',
          'Trust is also visual. David prefers relevant images, branded illustrations or custom icons to a generic emoji beside every benefit, and a concrete example of the product or the outcome instead of decorative symbols [emoji].',
        ],
        fig: { visual: '/research/podcast-visuals/hannah-onboarding-trust.webp' },
      },
      {
        h: 'Say exactly when the user will be billed',
        p: [
          'If you offer a trial, the first session is where people decide whether to trust it. Cal AI’s onboarding presents what the trial gives, promises a reminder before it ends and shows the billing timeline [calai]. Education apps explain the trial most: 50% of top Education apps show a trial timeline, against 10% in Utilities [promise].',
          'Tim Gabe asks one question of every trial screen: can the user tell exactly when they will be billed? He moves the timing and what the charge is for into prominent copy [tim-bill]. And a reminder you promise must exist: the App Mafia lesson insists that a trial-reminder promise matches a notification that is actually implemented [appmafia].',
        ],
        fig: { visual: '/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp' },
      },
    ],
    takeaway: 'Ask for each permission at the moment it becomes useful, show only real proof, and tell people exactly when they will be billed.',
    sources: {
      'hannah-perm': visual('/research/podcast-visuals/hannah-permission-timing.webp'), duolingo: { kind: 'data', id: 'duolingo' }, screens8: ob('eight-screens'),
      'perm-shape': note('adapty-paywall-compliance-2026-rejection-shapes'),
      'gabriel-friction': note('gabriel-app-friction-tests'), fishbrain: visual('/research/app-case-visuals/fishbrain-useful-notifications.webp'),
      coches: visual('/research/app-case-visuals/coches-interest-alerts.webp'), tolan: note('subscription-playbook-conference-tolan-onboarding-2026'),
      promise: ob('category-promise'), 'house-reviews': house('reviews'), appmafia: note('appmafia-2-1-1-onboarding-and-paywalls'),
      emoji: d('david-attias', 'My onboarding uses generic emoji'), calai: visual('/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp'), 'tim-bill': doc('tim-gabe', 'tim-gabe-paywall-clarity'),
    },
    quiz: [
      { q: 'When does Hannah Parvaz ask for permissions?', options: ['All at once on the first screen', 'At the moment they become useful, once people understand their value', 'After the first payment', 'Never during the onboarding'], answer: 1, why: 'Avoid stacking permission prompts before users understand their value; ask at a useful moment [hannah-perm].' },
      { q: 'What does Duolingo’s web onboarding show just before the browser’s notification prompt?', options: ['A paywall', 'A screen explaining reminders', 'A sign-up form', 'A rating request'], answer: 1, why: 'It sets a daily goal, explains reminders, then asks [duolingo].' },
      { q: 'How many reviews does David Attias want an onboarding or paywall to show?', options: ['Two', 'Four to six, from real users', 'At least twenty', 'None at all'], answer: 1, why: 'Two reviews make an app look unused: show four to six, from real users, with a face when the reviewer agrees; he says it in 5 of his 20 roasts [house-reviews].' },
      { q: 'What does Tim Gabe ask of every trial screen?', options: ['Is the price the lowest in the category?', 'Can the user tell exactly when they will be billed?', 'Does it show a countdown timer?', 'Is the trial a full week?'], answer: 1, why: 'He asks whether users can tell exactly when they will be billed, and makes the timing and the charge prominent [tim-bill].' },
      { q: 'Gabriel A. moved the gallery permission request to the home screen. What happened?', options: ['Conversion doubled', 'He saw no improvement and looked for a bigger change to test', 'Users churned at once', 'The app was rejected'], answer: 1, why: 'The change was flat; his next test is a larger one, replacing the home screen with the core action [gabriel-friction].' },
    ],
  },

  {
    id: 'paywall-in-onboarding',
    title: 'Where the paywall sits in the onboarding',
    summary: 'What top apps do, why experts disagree on early versus late paywalls, and how to decide for your own app.',
    minutes: 8,
    intro: 'Most subscription apps show their first paywall inside the onboarding. Exactly where is one of the most argued questions in app growth, and the experts genuinely disagree. Here is what top apps do, the case for each side and a way to decide for your app.',
    sections: [
      {
        h: 'What top apps do',
        p: [
          'Adapty checked 20 top apps screen by screen: 14 put the first paywall at the end of the onboarding, 3 in the middle of the flow and 1 within the first 3 screens, while 2 did not show it in the recording. Only 2 of the 20 show it straight after a “your plan is ready” screen, and one paywall is the norm: 8% of top apps show two or more [position].',
          'Finishing the onboarding is how people reach it: 94.7% of users who finish see a paywall within a day, against 1.2% of those who leave early [funnel].',
        ],
        fig: { visual: '/research/founder-visuals/mau-onboarding-map.webp' },
      },
      {
        h: 'Two models behind one argument',
        p: [
          'Ekaterina Gamsriegler and Olha Yohansen explain why the early-versus-late fight never ends: teams mean different models. In a curiosity-gap flow the user pays before using the product, typical of web funnels; in freemium they pay after a real experience. A steep curiosity-gap paywall, with a high annual price, no trial and no proof, yields trials that are cancelled at once [placement].',
          'Two variables decide placement for them. Context at install: someone who saw a Meta ad on the couch tolerates 40+ questions, while someone scanning a barcode in a shop wants the answer now. And the growth engine: organic or brand traffic can wait, but paid Meta, TikTok or Google campaigns need conversion signals inside the attribution window [placement].',
          'Hannah Parvaz ties placement to the stage of the business. A paywall inside the onboarding lifts conversion so much that an early company that needs revenue to survive may reasonably care less about activation afterwards, while a mature product with a confident value proposition, like Duolingo, can afford to wait until after activation [stage].',
          'David Attias takes the early side for new apps: in 12 of his 20 recorded roasts he prefers a hard paywall at the end of the onboarding over freemium, which he keeps for apps with big traffic [house-hard]. What David, Ekaterina and Olha share is the moment before the ask: put a point where the user feels “this is for me” before the paywall [placement][house-value].',
        ],
      },
      {
        h: 'Move it, but measure it',
        p: [
          'Lea Samrani describes the onboarding as the place that builds perceived value and the paywall as the place that shows its cost. In one large app the team moved the first paywall two screens earlier, because the onboarding already explained the value, and reported 15% more daily subscriptions [lea].',
          'Steve P. Young tells of a viral app with five million monthly users that avoided an onboarding paywall to protect sharing; when it added one, both sales and retention rose. It is a single anecdote without numbers, so if you try it, watch paying-user retention and invites per active user as guardrails [steve].',
          'Thomas Petit adds that people convert differently during the onboarding and afterwards, so read A/B results separately for the onboarding paywall and the later ones. Each extra paywall in the onboarding moves you along the spectrum from freemium to premium, so first decide what your free users are worth [petit].',
          'David Attias also lets ready buyers skip ahead: a clearly skippable early offer for high-intent users while the others keep learning the value [early]. What he no longer recommends, since August 2026, is stacking a second, cheaper paywall right after the first is dismissed. His earlier roasts praised it; treat those as history [house-second].',
        ],
      },
      {
        h: 'Carry the answers onto the paywall',
        p: [
          'If the onboarding asked questions, the paywall should show that you listened. Only 19.2% of apps save what users answer during the onboarding, and 9% of top apps’ paywalls repeat the user’s name or goal. In other apps’ tests, onboarding personalization lifted revenue per user by 13–35%, a result from elsewhere, not a forecast for yours [answers].',
          'David asks for the same in 5 of his 20 roasts: reuse the onboarding answers on the paywall, such as goal, plan, gender or place, so the offer feels made for this user [house-personal]. Ultimate Guitar went further and carried the song from the ad onto the paywall [placement].',
          'Then judge the result downstream. Hunter Isaacson traces paywall reach through paid conversion, refunds and retained revenue before calling an onboarding a success: more people seeing the paywall is not the goal in itself [hunter].',
        ],
        fig: { visual: '/research/podcast-visuals/andy-daily-yoga-personalization.webp' },
      },
    ],
    takeaway: 'Decide placement from your runway and your traffic, put a moment of value before the ask, and make the paywall repeat what the user told you.',
    sources: {
      position: ob('paywall-position'), funnel: ob('funnel'), placement: note('subscription-playbook-paywall-placement-value'),
      stage: note('growth-gems-paywall-placement-by-business-stage'), 'house-hard': house('hard-paywall'), 'house-value': house('value-before'),
      lea: note('growth-gems-onboarding-builds-value-paywall-shows-cost'), steve: note('growth-gems-onboarding-paywall-raised-retention-anecdote'),
      petit: note('growth-gems-separate-onboarding-and-later-paywalls'), early: d('david-attias', 'Some users arrive ready'), 'house-second': house('no-second-paywall'),
      answers: note('adapty-onboarding-2026-answers-to-paywall'), 'house-personal': house('personalize'), hunter: d('hunter-isaacson', 'More users reach our paywall'),
    },
    quiz: [
      { q: 'Of the top apps Adapty checked screen by screen, where did most put the first paywall?', options: ['In the first three screens', 'In the middle of the flow', 'At the end of the onboarding', 'After a week of use'], answer: 2, why: '14 of the 20 apps checked put it at the end of the onboarding [position].' },
      { q: 'For Ekaterina Gamsriegler and Olha Yohansen, which two variables decide where the paywall goes?', options: ['Price and plan length', 'Context at install and the growth engine', 'App category and country', 'Screen count and colors'], answer: 1, why: 'Context at install and the growth engine decide placement; paid campaigns need conversion signals inside the attribution window [placement].' },
      { q: 'According to Hannah Parvaz, who can afford to delay the paywall until after activation?', options: ['An early company that needs revenue to survive', 'A mature product with a confident value proposition', 'Any app with a short onboarding', 'Apps without a free trial'], answer: 1, why: 'A mature product with a confident value proposition, like Duolingo, can delay the paywall; an early company may need it in the onboarding [stage].' },
      { q: 'What has David Attias stopped recommending since August 2026?', options: ['A hard paywall at the end of the onboarding', 'Stacking a second, cheaper paywall right after the first is dismissed', 'Showing two plans at most', 'Reusing onboarding answers on the paywall'], answer: 1, why: 'Since August 2026 he advises against a second, cheaper paywall right after the first is dismissed; earlier sessions praised it and are now history [house-second].' },
      { q: 'What share of apps save what users answer during the onboarding?', options: ['19.2% of apps', '52% of apps', '88% of apps', '9% of apps'], answer: 0, why: 'Only 19.2% of apps write user attributes during the onboarding; the rest show everyone the same paywall [answers].' },
    ],
  },

  {
    id: 'promise-and-tests',
    title: 'Keep the promise, then test the onboarding',
    summary: 'Keep the onboarding in step with what your ads promise, and size every onboarding test for paid conversions.',
    minutes: 7,
    intro: 'Your onboarding is the bridge between what your marketing promised and what your product delivers. When the ads change, the onboarding has to follow, and every change needs a test big enough to tell you something. This last chapter covers both.',
    sections: [
      {
        h: 'One promise from the ad to the paywall',
        p: [
          'Joseph Choi follows one promised outcome from the video through the store page, a personalized onboarding, the trial and the payment, and looks for the step where it breaks before he reaches for psychological tricks [joseph].',
          'Ads deliver intent; the onboarding’s job is to keep it. In the same apps, users from Meta ads completed the onboarding 10.7 points more often than organic users as a median per-app gap, and all paid traffic 5.0 points more often [adorganic].',
          'Your ads also change under you. Marcus Burke shows a creative angle comparing an app with ChatGPT growing to 53% of trials while the onboarding never explained the difference. His fix is to check each winning promise against the real onboarding screens and answer the objection before the paywall, preferably by fixing a screen that already exists [marcus].',
          'Flo did this on purpose: when Meta ads about improving your sex life performed, product built an onboarding branch that acknowledges the ad and asks tailored questions, and it became a revenue driver. Share what changes in acquisition with product every week [flo].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-promise-continuity.webp' },
      },
      {
        h: 'Most onboarding tests are too small',
        p: [
          'Only 23.5% of apps ran any onboarding A/B test in the year: 15.5% of small apps against 68.2% of large ones. 56.5% of apps used a single onboarding all year, while large apps ran a median of 11 variations [testing].',
          'When tests do run, 72.7% find a clear winner on completion, 28.1% on trial starts and only 16.2% on paid conversion. The median variation collects just 43 paid conversions, so “no winner” usually means not enough data yet. Size your test for paid conversions, test fewer variations at once and give a flat result more data before you drop the idea [winners].',
          'Hannah Parvaz treats onboarding as a loop rather than a one-time redesign: learn, test, repeat [loop]. Albert Cheng puts realistic win rates at 30–50%, higher in parts of the funnel nobody has touched yet [pitfalls].',
        ],
        fig: { visual: '/research/podcast-visuals/hannah-iteration-loop.webp' },
      },
      {
        h: 'Judge on revenue, not on completion',
        p: [
          'Gabriel A. compared a short flow with a 57-second onboarding. The short one let 97% of users reach the paywall against 87%, yet produced 15% fewer trials, and revenue had not been evaluated yet. He kept the longer flow [gabriel].',
          'Hannah Parvaz gives every onboarding change three numbers: a fast signal (activation), a guardrail (paid conversion, refunds and retention) and an anchor (cohort revenue). Do not judge a week-long test on lifetime value, and raise the evidence you need as the stakes rise [measure].',
          'Olha Yohansen reads her tests on paywall conversion and cohort LTV together, because conversion can stay flat while 60-day LTV rises [olha]. Nick Godwin warns that a test across everyone optimizes for an average user who may be only 20–40% of your users, so read results by segment, for example by intent [pitfalls].',
        ],
      },
      {
        h: 'Borrow the idea, not the solution',
        p: [
          'What top apps show is a pattern, not proof that it converts. Compare your flow with theirs element by element, then turn the real gaps into tests ranked by where your funnel loses the most users or money [copy]. Lino Leighton uses a competitor’s structure the same way: as hypotheses about how they communicate value, with original content and an offer tested on your own audience [lino].',
          'Mike Charniatsou saw copied winners fail: a trial-reminder paywall and a trial toggle that had worked elsewhere did not work at Loóna or Flo. His rule when a test loses is to iterate on new evidence, not on new explanations, and to check every year whether the business grew by the sum of the uplifts you reported [flo].',
          'Alex Vech tests the core value story, credibility and pricing before novelty mechanics such as commitment screens [vech]. Get the basics of the first session right before you decorate it.',
        ],
      },
    ],
    takeaway: 'Keep the onboarding in step with what your ads promise, size every test for paid conversions, and judge it on revenue, not on how many people finish.',
    sources: {
      joseph: d('joseph-choi', 'Our video performs well'), adorganic: ob('ad-vs-organic'), marcus: note('marcus-meta-workflows-2026-onboarding-fit'),
      flo: note('subscription-playbook-flo-monetization-experiments'), testing: ob('testing-frequency'), winners: note('adapty-onboarding-2026-test-sizing'),
      loop: visual('/research/podcast-visuals/hannah-iteration-loop.webp'), pitfalls: note('growth-gems-experimentation-pitfalls'),
      gabriel: note('gabriel-app-onboarding-length'), measure: note('subscription-playbook-measurement-decisions'), olha: note('subscription-playbook-onboarding-heart-aha'),
      copy: d('adapty-onboarding', 'Top Health & Fitness apps all use'), lino: d('lino-leighton', 'Should I copy'), vech: d('alex-vech', 'Should we add a novelty'),
    },
    quiz: [
      { q: 'In the same apps, how did users from Meta ads complete the onboarding compared with organic users?', options: ['10.7 points more often (median per-app gap)', '10.7 points less often', 'About the same', 'Twice as often'], answer: 0, why: 'Meta users completed 10.7 points more often than organic users as a median per-app gap: ads deliver intent, and the onboarding must keep it [adorganic].' },
      { q: 'An onboarding test shows no winner on paid conversion. What is the most likely reading?', options: ['The idea does not work', 'Not enough data yet', 'The test ran too long', 'Paid conversion is the wrong metric'], answer: 1, why: 'Only 16.2% of tests find a clear paid-conversion winner, and the median variation collects just 43 paid conversions [winners].' },
      { q: 'Gabriel A.’s short flow let more users reach the paywall. Why did he keep the longer flow?', options: ['It looked better', 'The short flow produced 15% fewer trials', 'Apple required it', 'It was cheaper to build'], answer: 1, why: 'Paywall reach was 97% against 87%, but the short flow produced 15% fewer trials [gabriel].' },
      { q: 'An ad angle grows to most of your trials but the onboarding never addresses it. What does Marcus Burke propose?', options: ['Pause the ad', 'Check the winning promise against the onboarding and answer the objection before the paywall', 'Add a second paywall', 'Lower the price'], answer: 1, why: 'He checks winning promises against the actual onboarding screens and addresses the objection before the paywall [marcus].' },
      { q: 'What is Mike Charniatsou’s rule when an onboarding test loses?', options: ['Re-run it with a new design', 'Iterate on new evidence, not on new explanations', 'Copy a competitor’s winner', 'Stop testing the onboarding'], answer: 1, why: 'At Flo a losing step was re-run on explanations; audience analysis found the real cause. Iterate on new evidence, not new explanations [flo].' },
    ],
  },
];
