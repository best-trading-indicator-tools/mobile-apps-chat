import type { Chapter, LessonSource } from '../course-lessons';

// Step "retention": keep them, D7, D30 and renewals. Six chapters, from measuring the curve to protecting it
// when you monetize. Every number sits in a source the same paragraph (or quiz explanation) cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });
const adjust: LessonSource = { kind: 'data', id: 'retention' };

export const chapters: Chapter[] = [
  {
    id: 'measure-retention',
    title: 'Measure retention before you judge it',
    summary: 'What day-1, day-7 and day-30 retention mean, what a normal curve looks like, and how to compare your numbers fairly.',
    minutes: 7,
    intro: 'Retention tells you whether people keep finding your app worth opening. It decides whether more installs build a business or refill a leaking bucket: Gabe Kwakyi warns that pushing marketing money into a weak product kills it faster [gg-paid]. Before you can improve the number, measure it in a way you can compare, week after week and against other apps.',
    sections: [
      {
        h: 'What day-N retention means',
        p: [
          'Day-N retention is the share of people who installed on a given day and came back on day N. Adjust counts a “day” as a period of 24 hours after install and reads it the classic way: the person was active on that exact day [adjust].',
          'A second definition, rolling or unbounded retention, counts anyone active on day N or on any day after. It can never come out lower than the classic number, so a rolling figure set against a classic benchmark flatters you. The published benchmarks used on Sauce are all classic, and Sauce’s retention tool refuses to compare a rolling number with them [adjust].',
          'Whatever you choose, write the definition next to the number: the event that counts as active, the day boundary and the install cohort. Mauro Botanes recalculates on equivalent cohorts before he compares anything [mauro].',
        ],
      },
      {
        h: 'What a normal curve looks like',
        p: [
          'Across the apps Adjust measures, a median of 26% of users come back on day 1, 13% on day 7, 10% on day 14 and 7% on day 30. iOS runs a little higher (27%, 14%, 11% and 8%) and Android a little lower (24%, 11%, 8% and 6%) [adjust].',
          'The biggest fall is the first one: roughly three in four people do not come back the next day, and the curve flattens after that. That is why the first session carries so much weight, and why every later day starts from whatever you kept on day one [adjust].',
          'Day 1 also varies by category: 29% for Games and Social, 27% for Health & fitness, 22% for Fintech and 13% for Food & drink. Adjust published these figures in April 2024 without stating the data period, so treat them as a rough reference, not a target [adjust].',
        ],
        fig: { chart: 'retention-curve' },
      },
      {
        h: 'Compare like with like',
        p: [
          'A benchmark means something only if it counts the same people the same way. For a game, AppsFlyer’s guidance is to compare your day 1 and day 7 with the row for the same genre, country and platform, using paid-media cohorts and the same day definition, and to look at the drop from day 1 to day 7 as well as the level [appsflyer].',
          'The spread between rows shows why. In AppsFlyer’s Q3 2026 data for paid game users, Japan is strongest, with RPG on iOS at 43.92% on day 1, while some Android genres in Indonesia and India lose more than 84% of their first-day users by day 7 [af-note].',
          'Mauro Botanes was asked whether a fitness app keeping 18% of installs at day 30 matched a figure he had shared. His answer: recalculate on equivalent cohorts first, and report the return rate of all eligible installs and, separately, of people who reached a clearly defined activation event, because his own figure counted activated users only [mauro].',
        ],
      },
      {
        h: 'Steer by one number that reflects recurring value',
        p: [
          'When signups rise but retention is weak, Tobi Lütke’s advice is to choose a compass metric that reflects recurring customer value, give it a fixed time window and review every week what moved it. Keep acquisition counts separate, so purchased traffic cannot hide a leaking product [tobi].',
          'Joseph Choi argued in 2024 that cheap acquisition is wasted on a product that does not retain, and set himself a 30% day-30 target. That is his opinion for his own ambitions, not a standard: category, stage, usage frequency and cohort quality all change what good retention means [joseph].',
          'Nomaan Ahmed models two apps that each acquire users at a steady monthly rate. One adds 100K per month and retains 80% of last month’s active users. The other adds 200K and retains 50%. By year three the first has about 500K monthly active users and the second has about 400K. These are illustrative assumptions. Use your own cohort data to decide what you can afford to spend [nomaan].',
          'When that recurring-value metric falls, check where people disappeared. Did fewer newcomers return, did regulars stop doing the core action, or did fewer lapsed users come back? Each points to a different experiment [nomaan-stages].',
          'Wait for the curve before you pour money in. Jack Shukman’s team at The Way started growth work, mostly organic, only after three or four months of strong feedback, engagement and retention [gg-paid].',
        ],
        fig: { visual: '/research/nomaan-ahmed/monthly-active-users.webp' },
      },
    ],
    takeaway: 'Write down your definition, compare it with the matching category and platform, and track one recurring-value number every week before you buy more installs.',
    sources: {
      nomaan: note('nomaan-ahmed-2128551590256685320'), 'nomaan-stages': note('nomaan-ahmed-2128551591405814234'),
      adjust, mauro: d('mauro-botanes', 'Our day-30 fitness retention'), appsflyer: d('appsflyer', 'Our puzzle game'),
      'af-note': note('appsflyer-gaming-q3-2026-retention'), tobi: d('tobi-lutke', 'Which metric should I use'),
      joseph: doc('joseph-choi', 'retention-before-scale'), 'gg-paid': note('growth-gems-product-before-paid-and-channel-fit'),
    },
    quiz: [
      {
        q: 'Your analytics tool reports rolling retention. Why can’t you set it against Adjust’s day-30 median?',
        options: ['Rolling counts anyone active on day N or later, so it reads higher than the classic figures', 'Nothing stops you: both definitions give the same number', 'Rolling is always lower, so you would look worse than you are', 'Adjust only publishes rolling retention'],
        answer: 0,
        why: 'The published benchmarks report classic day-N retention; rolling retention counts people active on day N or later, so the two cannot be compared [adjust].',
      },
      {
        q: 'What is the median day-30 retention across all the apps Adjust measures?',
        options: ['7% of users', '26% of users', '13% of users', '30% of users'],
        answer: 0,
        why: 'Adjust’s all-vertical medians are 26% on day 1, 13% on day 7, 10% on day 14 and 7% on day 30 [adjust].',
      },
      {
        q: 'Your day-30 retention looks lower than a figure another founder shared. What should you do first?',
        options: ['Recalculate on an equivalent cohort: all installs, and activated users separately', 'Conclude that your product is worse', 'Switch to rolling retention so the numbers match', 'Stop all acquisition'],
        answer: 0,
        why: 'Mauro Botanes’s shared figure counted activated users only, so he recalculates on equivalent cohorts and reports both rates before comparing [mauro].',
      },
      {
        q: 'Besides the day-1 level, what does AppsFlyer tell you to check against your genre’s row?',
        options: ['The drop from day 1 to day 7', 'Your App Store rating', 'Your total downloads', 'Your cost per click'],
        answer: 0,
        why: 'Compare with the same genre, country and platform, and check the D1-to-D7 drop as well as the level [appsflyer].',
      },
      {
        q: 'Signups are rising but retention is weak. What kind of number does Tobi Lütke suggest you steer by?',
        options: ['One that reflects recurring customer value over a fixed window', 'Total downloads', 'Followers on social media', 'Trial starts per day'],
        answer: 0,
        why: 'He chooses a metric that reflects recurring customer value, with a time window, reviewed weekly, and keeps acquisition counts separate [tobi].',
      },
    ],
  },

  {
    id: 'where-curve-breaks',
    title: 'Read where the curve breaks',
    summary: 'Find out whether you lose people in the first session, while a habit forms, or when the reward fades, and fix that step first.',
    minutes: 8,
    intro: 'A falling curve is not one problem. People who leave after one session, people who drift away in their second week and people who stop after a month of steady use leave for different reasons, and each needs a different fix. Read the shape before you choose what to build [tideman-breaks].',
    sections: [
      {
        h: 'Each part of the curve points to a different fix',
        p: [
          'Daphne Tideman reads the drop-off curve of churned users by when they went inactive, not when they cancelled, and sorts it into four breaks. Gone after a session or two: the trigger to come back never fired. A handful of uses, tailing off in the first weeks: the action never stuck. Steady use, then a decline as novelty fades: the reward went flat. Still showing up, but nothing changed for them: the value never landed [tideman-breaks].',
          'Each break has its own fix. Send a few well-timed messages where usage normally drops; get people to the core action faster and anchor it to a routine they already have, like after the morning coffee; vary rewards and show progress; and talk about outcomes rather than features in recaps and milestone messages. Trigger and action breaks show up in the first billing cycle, flat rewards later [tideman-breaks].',
          'If the people you lose never fit the product, a better reminder will not keep them. Lino Leighton says moving AbMaxx’s ads from teens who wanted to look like bodybuilders to an older audience helped retention a lot. It happened alongside product updates, so the audience effect is his own attribution, not an isolated test [lino].',
        ],
      },
      {
        h: 'A weak first day is an activation problem',
        p: [
          'When a launch goes viral but people leave after one session, Roy Lee looks for the first useful product action and the friction preventing it [roy]. In his own app, people who reached a meeting quickly retained better, while an unfamiliar overlay stopped others from using the product at all [roy-doc].',
          'Nikita Bier’s answer when people understand the concept but leave during setup is to shorten the path to the first meaningful experience and remove obstacles before adding scope. He keeps fast adoption and durable engagement as two separate tests [nikita].',
          'Attention and retention are separate problems. George Lampropoulos’s wrestling video gave his nutrition app a clear visual demonstration, yet users still did not come back after their first analysis: the product needed its own reason to return [george].',
        ],
      },
      {
        h: 'Find your habit moment and work backwards',
        p: [
          'Jacob Rushfinn starts from the habit moment, a behaviour shown in your data to predict long-term retention. Then he works back to the aha moment that comes before it, and to the setup step that makes the aha possible. In his hypothetical meditation app, the habit is meditating three times a week, the aha is the first meditation, and the setup is choosing a goal such as sleep or anxiety so that first session fits [rushfinn].',
          'Learn the habit from the people who stayed instead of inventing an attractive activation event. Gabriel A. defines useful usage from actual long-term subscribers and checks that a candidate event predicts later retention before adopting it, because correlation alone does not prove the event causes retention [gabriel-loop].',
          'Mauro Botanes reported workout starts moving from 20% to 40% after he showed free users their exercise ranks, one useful action available before any payment decision. He tracks starts and completed workouts separately and then checks whether users return, since his post gives no causal retention estimate [mauro-ranks].',
        ],
      },
      {
        h: 'Think in user states, not one average',
        p: [
          'Duolingo’s growth model separates new, retained, reactivated and dormant users, including those at risk of becoming dormant, and works on the transitions between them. Its states rest on Duolingo’s daily, weekly and monthly activity definitions; your product may need a different natural usage interval [duo-states].',
          'In Duolingo’s simulation, each transition lever was improved by 2% month over month to compare the effect on daily users after three years, and the current-user retention lever produced +75%. That is a model scenario, not an observed lift, but it is a reason to look at the people you already have before you buy new ones [duo-sim].',
        ],
        fig: { visual: '/research/app-case-visuals/duolingo-seven-state-model.webp' },
      },
      {
        h: 'Fix the loop before you add features',
        p: [
          'Shipping more rarely fixes a flat curve. When a team ships every week and retention stays flat, David Attias audits recent feature adoption, activation and repeat completion of the core workflow, and polishes the useful loop if additions only add clutter. His 20% adoption threshold and 60-day pause are illustrative, not cutoffs to copy [david-features].',
          'Dharmesh Shah frames it as delivering the result the customer bought: find the first missing step, help people complete it with focused onboarding or education, and measure that result alongside renewal, not just logins [dharmesh].',
        ],
      },
    ],
    takeaway: 'Look at when people go quiet, not just how many: fix the first useful action for one-session users, the routine for second-week drop-offs, and the reward or outcome for the later ones.',
    sources: {
      'tideman-breaks': note('subscription-playbook-usage-churn-habit-breaks'), lino: doc('lino-leighton', 'f3fc500995732e51'),
      roy: d('roy-lee', 'Our launch went viral'), 'roy-doc': doc('roy-lee', 'depth-f3310dcdee6e'), nikita: d('nikita-bier', 'People understand our concept'),
      george: d('george-lampropoulos', 'Our TikToks rarely go viral'), rushfinn: note('growth-gems-map-activation-back-from-habit-moment'),
      'gabriel-loop': note('gabriel-app-retention-loop'), 'mauro-ranks': d('mauro-botanes', 'People skip our paywall after'),
      'duo-states': note('app-case-visual-duolingo-seven-state-model'), 'duo-sim': note('app-case-visual-duolingo-retention-sensitivity'),
      'david-features': d('david-attias', 'We ship features every week'), dharmesh: d('dharmesh-shah', 'How do I reduce cancellations'),
    },
    quiz: [
      {
        q: 'Users opened your app steadily for weeks, then slowly stopped once the novelty wore off. Which of Daphne Tideman’s breaks is this?',
        options: ['The reward went flat', 'The trigger never fired', 'The action never stuck', 'A failed payment'],
        answer: 0,
        why: 'Steady use followed by a decline as novelty fades is the flat-reward break; the fix is to vary rewards, show progress and build investment [tideman-breaks].',
      },
      {
        q: 'Where does Jacob Rushfinn start when he designs activation?',
        options: ['From a behaviour shown to predict long-term retention, then backwards', 'From the first onboarding screen, forwards', 'From the paywall design', 'From the competitors’ screenshots'],
        answer: 0,
        why: 'He starts from the habit moment, then works back to the aha moment and the setup step that makes it possible [rushfinn].',
      },
      {
        q: 'A launch went viral, but most people left after one session. What does Roy Lee look for?',
        options: ['The first useful action and the friction preventing it', 'A bigger creator for the next launch', 'A cheaper subscription', 'More push notifications'],
        answer: 0,
        why: 'He treats activation and retention as a separate problem from attention: find the first useful action and what blocks it [roy].',
      },
      {
        q: 'Duolingo’s simulation shows +75% daily users from the current-user retention lever. How should you read that figure?',
        options: ['As a model scenario, not an observed lift', 'As a guaranteed result for any app', 'As Duolingo’s measured revenue growth', 'As the share of dormant users'],
        answer: 0,
        why: 'The +75% result comes from a simulation where each lever improves 2% month over month; it is a model scenario, not observed lift [duo-sim].',
      },
      {
        q: 'You ship features every week, yet retention is flat. What does David Attias inspect first?',
        options: ['Adoption of recent features and repeat completion of the core workflow', 'How many features your competitors have', 'Your App Store icon', 'Your ad budget'],
        answer: 0,
        why: 'He audits feature adoption, activation and repeat completion of the core workflow before adding more [david-features].',
      },
    ],
  },

  {
    id: 'habits-and-reminders',
    title: 'Habits, streaks and reminders that help',
    summary: 'Give people a reason to come back: streaks with a safety net, competition that suits beginners, and notifications that carry something useful.',
    minutes: 8,
    intro: 'Once someone has found value, the next job is to make coming back easy and worth it. Habit features and messages are boosters for a product people already value; Andy Carvell treats push, email and in-app messages as tools for later, once the core experience works [gg-stage].',
    sections: [
      {
        h: 'Start from the core repeat behaviour',
        p: [
          'Before product-market fit, Andy Carvell says retention work means a solid product, retention analytics and watching real users, because your volume is too low for A/B tests. Push, email and in-app messages are boosters that need large cohorts [gg-stage].',
          'Yves Benchimol’s order of work is to establish the core repeat behaviour first, then test one focused retention feature. With a small team, he would build streaks before weekly leagues [yves].',
          'Match the habit to how often people actually have the problem. Daphne Tideman defines “enough” usage from that cadence: one meditation client had annual payers who opened the app once every month or two. Welltory’s Asya Paloni adds that streaks suit tiny behaviours, while hard real-world change responds better to reminders and human support [tideman-usage].',
        ],
      },
      {
        h: 'Streaks, with a safety net',
        p: [
          'At WeWard, Yves reports that users on a 20-day streak retain 45% better, and a joker or freeze lets people miss a day without a reset, because losing a long streak drives churn [yves-doc]. These are associations he reports, not proof that the streak causes retention [yves].',
          'Kenneth Schlenker names streaks Opal’s biggest retention and growth win of the year, drawn in the brand’s own style with an animated flame and gemstones at milestones. Duolingo’s iOS streak widget, where Duo grows angrier as practice lapses, exceeded expectations. The same discussion also notes that streaks fail in many apps [gg-stage].',
          'Add mechanics one at a time and keep only what works: Greg Stewart added badges and streaks to Ladder gradually, each only when evidence showed it increased workouts [gg-stage]. How you talk about a streak matters too. Quizlet sends one message to celebrate a study streak and a different one when a longer streak is at risk [quizlet].',
        ],
        fig: { visual: '/research/app-case-visuals/quizlet-streak-messages.webp' },
      },
      {
        h: 'Competition and rewards that suit beginners',
        p: [
          'A global leaderboard can discourage the beginners you most need to keep. Tim Gabe suggests showing a personal benchmark, or a comparison with a relevant peer group, at the moment of effort, then testing whether beginners come back for another useful activity [tim].',
          'For apps without a natural daily use, Bohdan Lopatiy points to Finch, which sends its mascot on an eight-hour trip that comes back with rewards: an artificial daily loop [gg-stage]. When rewards go flat, Daphne Tideman varies them, shows progress, unlocks things as people advance and builds investment early, the way accumulated data makes Granola or Wispr Flow harder to leave [tideman-breaks].',
          'Some founders lean on community. Max Hirsch invites every user to a Discord with channels for progress, bugs and requests, alongside crash alerts and constant user-driven updates [hirsch]. Alex Slater believes QUITTR’s community saved many cancellations, though he gives no measurement [slater].',
        ],
      },
      {
        h: 'Notifications that carry something useful',
        p: [
          'Jake Mor’s rule is that push notifications are for engagement, not for selling the subscription: prove value in the app first, then monetize. Start from where your users find value and write messages that bring them back to it, rather than copying playbooks built for games [push-crm].',
          'Blinkist’s Daily Pick sends one specific piece of content as the reason to return. Braze reports 50% more sessions and 64% more subscription purchases across its targeted journeys, but the screenshot alone does not isolate the notification’s effect [blinkist].',
          'Ask for permission by saying what the user gets. Fishbrain pairs its local-alert permission request with nearby-activity and weekly-catch reminders [fishbrain]. Sonder’s beach-context notification works because it is useful where the user is at that moment [sonder].',
          'People differ in how much they want to hear from you. James Laurain warns that one schedule for everyone designs for the “largest minority”, so test frequency by segment rather than one global cadence, and keep paywall pushes rare [push-crm].',
        ],
        fig: { visual: '/research/app-case-visuals/blinkist-daily-pick.webp' },
      },
    ],
    takeaway: 'Build the core repeat action first, add one habit mechanic at a time with a safety net, and send a notification only when it carries something the user wants.',
    sources: {
      'gg-stage': note('growth-gems-retention-by-stage-and-habit-mechanics'), yves: d('yves-benchimol', 'Should I build streaks'),
      'tideman-usage': note('subscription-playbook-usage-churn-diagnosis'), 'yves-doc': doc('yves-benchimol', 'c7776a9a7a8f7ce4'),
      quizlet: note('app-case-visual-quizlet-streak-messages'), tim: d('tim-gabe', 'Our leaderboard discourages'),
      'tideman-breaks': note('subscription-playbook-usage-churn-habit-breaks'), hirsch: doc('max-hirsch', 'ab7d859d20e7e815'),
      slater: doc('alex-slater', 'slater-blueprint-retention'), 'push-crm': note('growth-gems-lifecycle-push-and-crm'),
      blinkist: note('app-case-visual-blinkist-daily-pick'), fishbrain: note('app-case-visual-fishbrain-useful-notifications'),
      sonder: note('app-case-visual-sonder-contextual-push'),
    },
    quiz: [
      {
        q: 'Why does WeWard let people freeze their streak for a day?',
        options: ['Losing a long streak can drive churn', 'The App Store requires it', 'It makes users pay more', 'Streaks have no effect on retention'],
        answer: 0,
        why: 'A joker or freeze lets people miss a day without a reset, because losing a long streak drives churn [yves-doc].',
      },
      {
        q: 'You have a few hundred users and no product-market fit yet. What does Andy Carvell put first?',
        options: ['A solid product, retention analytics and watching real users', 'A/B tests of push notification copy', 'A complex email automation', 'Weekly leagues'],
        answer: 0,
        why: 'Before product-market fit, volume is too low for A/B tests; push, email and in-app messages are boosters for later [gg-stage].',
      },
      {
        q: 'Beginners feel crushed by your leaderboard. What does Tim Gabe suggest showing them instead?',
        options: ['A personal benchmark or a comparable peer group', 'The global top ten', 'Nothing at all', 'A discount on premium'],
        answer: 0,
        why: 'He starts with a personal benchmark or a relevant peer comparison at the point of effort, then tests whether beginners return [tim].',
      },
      {
        q: 'What are push notifications for, according to Jake Mor?',
        options: ['Engagement: bringing people back to the value', 'Converting free users to the subscription', 'Announcing every new feature', 'Replacing onboarding'],
        answer: 0,
        why: 'He says push is for engagement, not for converting users to a subscription: prove value in the app first [push-crm].',
      },
      {
        q: 'Braze reports more sessions and purchases from Blinkist’s journeys. What is the limit of that evidence?',
        options: ['It does not isolate the effect of the daily notification itself', 'It was measured on games only', 'It proves notifications always work', 'It comes from a controlled A/B test of that message'],
        answer: 0,
        why: 'The figures cover targeted journeys as a whole; the screenshot alone does not isolate the notification’s effect [blinkist].',
      },
    ],
  },

  {
    id: 'subscription-churn',
    title: 'Where subscribers leave: trials, renewals and churn',
    summary: 'Day-one trial cancellations, the first renewal, failed payments versus real cancellations, and the true reason behind “too expensive”.',
    minutes: 9,
    intro: 'A subscription app has a second curve: the people who pay. They leave at predictable moments, the first day of a trial and the first renewal above all, and for reasons they do not always state accurately. Knowing the moment and the real reason tells you what to fix.',
    sections: [
      {
        h: 'Most trial cancellations happen on day one',
        p: [
          'In Adapty’s State of Onboarding 2026, the median app sees 53.2% of trials cancelled within 24 hours of starting, which means auto-renew was switched off. Weekly trials run highest at 58.8%. Health & Fitness is the lowest of the categories shown at 37.5%, and Europe cancels faster than the US, 62.2% against 44% [adapty-trials].',
          'A 2026 subscription benchmark cited by Alice Muir-Kocourková finds that 84% of 3-day and 64% of 7-day trial cancellations happen on the first day or the day after. Her explanation is the post-subscription gap: teams go silent after conversion, and new payers never find what they unlocked [alice].',
          'So a fast cancellation is often an activation signal, not a verdict on the price. When trial users cancel before using the product, Jake Mor checks whether they completed the meaningful action first [jake-mor]. Adapty suggests testing a monthly or annual trial against a weekly one where cancellations run highest, and tracking trial-to-paid alongside trial volume [adapty-onb-d].',
        ],
      },
      {
        h: 'Re-onboard the people who just paid',
        p: [
          'Alice Muir-Kocourková’s fix is premium re-onboarding: confirm the decision, show what is unlocked and send the new payer to a first premium win, such as a Calm sleep story or Quizlet’s Test Mode. Slack’s Pro-trial email headlines what is unlocked and links straight back into the product [alice].',
          'Her seven-day journey: a welcome and a first step on day 0, a nudge to the premium win on days 1 and 2, a celebration on day 3, and a spotlight based on what they used on days 5 and 6. After that, show up when engagement slips and before renewal, and measure 30-day early cancellations [alice].',
          'Do not buy trial starts you will lose. Anada Lakra saw a harder paywall raise trial starts while refunds rose, followed the gain through refunds and real product use, and restored a limited first-day experience [anada].',
        ],
      },
      {
        h: 'The first renewal and the success paradox',
        p: [
          'Alex Slater calls retention QUITTR’s weakness. He estimates that about 80% of yearly subscribers cancelled at renewal, partly because buyers hoped for a quick fix and partly because a user who succeeds no longer needs the app. He also says about 35% of cancellations happen in the first month, many on day one. These are his estimates, without cohort data [slater].',
          'Renewals still carry the business: Slater says they kept QUITTR cash-flowing, enough that in hindsight he would have spent less on ads and staff [slater]. Patrick Falzon’s slide puts renewals at roughly 70% of revenue, a speaker claim; a renewal needs no acquisition spend, but keeping that subscriber is not free [renewal].',
          'Some products are used briefly by design. Greg Cohn’s Burner, which sells temporary phone numbers, converted installs to paid at almost 6 times the median yet kept 38% of subscribers after month 1, because many people need a number only for a while. Over a quarter of its cancellers came back within a year unprompted, and returners brought over 30% of new subscription revenue [burner].',
        ],
        fig: { visual: '/research/podcast-visuals/patrick-renewal-revenue.webp' },
      },
      {
        h: 'Real cancellations and failed payments',
        p: [
          'Daniel Layfield splits churn in two. Voluntary churn is people deciding to leave, which you fix upstream, in the value of the product. Involuntary churn is payments that fail, which you fix with payment recovery [gg-cancel].',
          'Ira Bodnar reports that the SaaS Ryze AI cut monthly churn from 30% to 15% in two months. Payment retries and looser fraud rules cut churn by about half; failed payments were still about 30% of churn, and an email right after a failure wins back about 15%. Eight changes shipped at once, so no single one is isolated [ira].',
          'App Store and Google Play subscriptions are billed by the store, so Ryze’s web-payment fixes do not apply there. What carries over is the order of work: separate failed payments from real cancellations before acting, then find the step churned users skipped. At Ryze, 80% of churned users had never connected an ad platform or SEO tool [ira].',
          'With a free trial that takes a card, a failed charge at the end of the trial can cost more than real cancellations. Antoine Blanco, whose SaaS PlugKit shows its revenue verified on TrustMRR, counted one week of kept trials: 51 paid, 34 cancelled and 40 had their card declined. Those people did not say no; their bank did, so the fix is payment recovery, not a new offer. He also corrected himself: a jump he had read from two good days was worth 3 points over the full week, 40% against 37%. His funnel numbers are self-reported from one young SaaS billed on the web, so judge a change on at least a full week of trial cohorts [blanco].',
          'Chargebacks are a third case on Android. Hendrik Haandrikman says Google Play notifies the developer when a buyer disputes a payment with their bank and gives 24 hours to answer; without an answer the payment is refunded and the chargeback fee is charged too. Check that your billing backend or subscription tool answers those notifications and that a ‘prefer no refund’ rule for Android sits at the top of your refund rules. It is one post from a vendor employee, not checked against Google’s documentation [haandrikman-chargeback].',
        ],
      },
      {
        h: 'The real reason behind “too expensive”',
        p: [
          'Stated reasons mislead. In a SaaS study of 723 people, the exit reason people gave matched the real driver 27.4% of the time, and price, cited by 34.2%, was the real driver in only 11.7% of those cases. A 2026 benchmark puts “not enough usage” at 26–40% of cancellations depending on category [tideman-usage].',
          'Daphne Tideman’s test is to look at usage in the 30 days before cancellation: a cliff means a usage problem. Price complaints from heavy users point to a real price or value issue; from light users, they are usually a usage problem wearing a price mask [tideman-usage]. Gabriel A. makes the same split before designing a save offer, and warns that activity is a clue, not proof [gabriel-seg].',
          'Then look at what the leavers experienced. Jake Mor pointed an AI agent at every event of the users who cancelled their Magic Edit trial, with no hypothesis set in advance, and it found that many had hit errors in image editing [jake-agent].',
        ],
      },
    ],
    takeaway: 'Treat a day-one cancellation as an activation problem, welcome new payers to a first premium win, separate failed payments from real churn, and check usage before you believe “too expensive”.',
    sources: {
      'haandrikman-chargeback': note('hendrik-haandrikman-google-play-chargeback-24h-refund-review-2026-12-11'),
      'adapty-trials': doc('adapty-onboarding', 'adapty-onboarding-trial-region-plan'), alice: note('subscription-playbook-premium-win-lifecycle'),
      'jake-mor': d('jake-mor', 'People start a trial then cancel'), 'adapty-onb-d': d('adapty-onboarding', 'Most of our weekly trials'),
      anada: d('anada-lakra', 'A harder paywall increased'), slater: doc('alex-slater', 'slater-blueprint-retention'),
      renewal: note('podcast-visual-patrick-renewal-revenue'), burner: note('subscription-playbook-conference-babbel-burner-2026'),
      'gg-cancel': note('growth-gems-cancellation-flows-and-win-back'), ira: note('ira-bodnar-saas-churn-cut-2026-11-16'),
      blanco: note('antoine-blanco-plugkit-declined-cards-trial-reels-day-92-2026-12-07'),
      'tideman-usage': note('subscription-playbook-usage-churn-diagnosis'), 'gabriel-seg': note('gabriel-app-churn-segments'),
      'jake-agent': doc('jake-mor', 'be9a3255cd882be2'),
    },
    quiz: [
      {
        q: 'In Adapty’s 2026 onboarding data, what share of trials does the median app see cancelled within 24 hours?',
        options: ['53.2% of trials', '5.3% of trials', '22.2% of trials', '84% of trials'],
        answer: 0,
        why: 'Across all apps, 53.2% of trials are cancelled within 24 h of starting; weekly trials reach 58.8% [adapty-trials].',
      },
      {
        q: 'Why can a successful QUITTR user cancel at renewal, according to Alex Slater?',
        options: ['A user who succeeds no longer needs the app', 'The renewal price doubles', 'The store cancels inactive subscriptions', 'The app stops working after a year'],
        answer: 0,
        why: 'He calls it the success paradox: buyers wanted a quick fix, and a user who succeeds no longer needs the app [slater].',
      },
      {
        q: 'What is involuntary churn?',
        options: ['Subscriptions lost to failed payments', 'Users who cancel because of the price', 'Users who delete the app', 'Trial users who never pay'],
        answer: 0,
        why: 'Daniel Layfield separates voluntary churn, fixed through product value, from involuntary churn: payment failures and their recovery [gg-cancel].',
      },
      {
        q: 'A light user cancels and says the app is too expensive. What does Daphne Tideman suspect first?',
        options: ['A usage problem wearing a price mask', 'A real price problem to fix with a discount', 'A failed payment', 'A bug in the paywall'],
        answer: 0,
        why: 'Price complaints from light users usually hide a usage problem; from heavy users they point to a real price or value issue [tideman-usage].',
      },
      {
        q: 'What does Alice Muir-Kocourková send new subscribers to right after they pay?',
        options: ['A first premium win, such as a feature they just unlocked', 'A survey about the price', 'A request to refer friends', 'A discount on the next renewal'],
        answer: 0,
        why: 'Premium re-onboarding confirms the decision, shows what is unlocked and sends the new payer to a first premium win [alice].',
      },
    ],
  },

  {
    id: 'save-and-win-back',
    title: 'Cancellation flows and win-back',
    summary: 'What to show people who are cancelling, why a message often beats a discount, and how to bring back the ones who left.',
    minutes: 8,
    intro: 'Some cancellations can be saved, and some people who leave come back. Both are worth working on, but only alongside a product that gives people a reason to stay: Daniel Layfield calls a cancellation flow a band-aid while the product is fixed [gg-cancel].',
    sections: [
      {
        h: 'Know who is leaving',
        p: [
          'A cancelled renewal is not lost access today. Vahe Baghdasaryan separates trials cancelled but still active, subscriptions with renewal switched off, and expired access, and tailors each message to what the person still has, how engaged they are and the timing [vahe][vahe-doc].',
          'Then learn their reasons. Daniel Layfield runs an open-ended cancellation survey for about a month, sorts the answers into categories and targets each one. Michael Stysin asks the reason at cancellation and offers a discount only when the reason is price [gg-cancel].',
          'Read the survey with usage data. Before any win-back discount, split cancellers by their activity in the 30 days before cancelling, and keep the discount for active cancellers who cite price [tideman-usage].',
          'Keep the cancel screen honest while you ask. Wyatt Feaster sorts the in-app cancel flows he has reviewed into five patterns, from a single screen that hands off to Apple’s subscription settings, through a confirmation, an exit survey and a counteroffer, to a long flow that buries the button and stacks offers. He calls the long one the most effective, which is his judgment with no data, yet he also warns that a 10-step flow and vagueness about when cancellation takes effect erode trust. A short flow with one reason question, a pause option when non-use is temporary and one fair offer keeps the useful parts [wyatt-cancel][wyatt-trust].',
          'Count a save only when the person pays again. George Lindh, a retention consultant for ecommerce subscription brands, says pause and skip inflate a save rate without keeping revenue; he offers a new billing date, a different frequency, an offer matched to the cancel reason or a product swap instead, and reports that on one brand 62% of customers who moved their next order date paid again, against 33% of those who skipped. Daniel Layfield reports pause or temporary discounts cutting churn by 10–20% in subscription apps, so the two measure different things. App Store subscriptions have no pause; where you control the flow, such as web checkout or Google Play, compare pause with a billing-date change on the share still paying 60 days later [lindh-saves][gg-cancel].',
        ],
      },
      {
        h: 'Try a message before a discount',
        p: [
          'Since November 2026, any developer can add a retention message in App Store Connect, shown when a subscriber starts cancelling in Apple’s settings. Without code, you get one message per subscription, the same text for everyone, and offers only for subscribers who have paid at least one month, so never for trial users [arm-setup].',
          'On that screen, Nick Godwin reports that a copy-only “Before you cancel” message saved 19.5% of cancellers against 16% for a promotional offer, and that copy-only won in 88% of the apps Superwall tested side by side [gg-cancel][sw-msg].',
          'Across 22 million Apple retention messages in 309 early apps, the median save rate was 17%, and subscribers accepted only about 1.1% of the promotional offers they saw: most saves happen without an offer. With 64 comparable apps, the analysts found no measurable effect on cancellations, and a save rate counts later cancellations as saved, so track renewals and revenue too [arm-bench].',
          'A second, newer dataset points the same way: a plain text message saves a median 21% of cancelling subscribers, against 18% for a promotional offer and 13% for a plan switch. Specific copy does the work: “you’ll lose access to the app” saved 6%, while naming the scans, scores and history the person would lose saved 21%. These are early save rates, not proven lifts [ml-cancel].',
          'Write about what they would lose, why they are leaving or what is coming next. Character.AI lists the daily premium chats they would lose and the ads, slow mode and basic memory that would come back. Never mention a discount or price in the header or body: Apple rejects it [arm-setup].',
        ],
        fig: { visual: '/research/growth-gems-talks/superwall-retention-message.webp' },
      },
      {
        h: 'A discount can save users and lose money',
        p: [
          'In a reported test at the audio app Dipsea, annual subscribers who tried to cancel saw either no offer or 50% off. The discount saved slightly more people, 22.1% against 18.8%, but earned less than half the revenue per subscriber so far, $1.24 against $3.16, with fewer left set to renew [arm-setup].',
          'Daphne Tideman saw the same pattern at acquisition: at one client, the cohort that signed up at 50% off had £50 lower lifetime value and higher churn than full-price sign-ups. Her rule is not to answer usage churn with a discount [tideman-usage].',
          'Keep offers selective: exclude trial users and people who already redeemed one, so cancelling does not become the way to get a lower price [arm-bench]. Daniel Layfield has seen pauses, temporary discounts and downgrades cut churn by 10–20%, and warns that savvy users learn to game cancel offers [gg-cancel].',
        ],
      },
      {
        h: 'Bring back the ones who left',
        p: [
          'People who leave are not gone for good. At Burner, returning subscribers skip the normal onboarding, see what is new, get a more generous trial and are shown the annual plan as best value. They convert trials at 2 times the rate of new users, take the annual plan 5 times as often, and their lifetime value rose 35% [burner].',
          'Timing matters. Dan Burcaw warns that a win-back email after cancellation often comes too late, so show the offer in the app while a likely churner is still there; Patrick Campbell reminds teams to go back to past customers with new features and an offer [gg-cancel]. Karan Tibdewal uses push early in a win-back for regularly used products, then email or SMS later [push-crm].',
          'Make the message about the person. Coches coordinates email and push around each user’s interests, with topical content and a relevant vehicle recommendation [coches]. David Attias points to a spot most apps miss: a quick action in the menu that appears when someone long-presses your icon can offer a targeted discount or trial. A long press has many reasons, so it does not prove the person is about to delete the app [david-quick].',
          'Do not count on them drifting back by themselves. In a large cross-app benchmark, only 1 in 18 lapsed subscribers returned within 6 months (8.8% at the biggest apps), and of those who did, 44% picked a different product than the one they cancelled and about 5% came back at a lower price — so show returners different plans, not the same paywall [ml-cancel].',
        ],
        fig: { visual: '/research/app-case-visuals/coches-channel-winback.webp' },
      },
    ],
    takeaway: 'Ask why people cancel, show a loss-framed message before any discount, keep offers for active users who cite price, and treat returning subscribers as their own segment.',
    sources: {
      'gg-cancel': note('growth-gems-cancellation-flows-and-win-back'), vahe: d('vahe-baghdasaryan', 'A user cancelled renewal'),
      'vahe-doc': doc('vahe-baghdasaryan', 'lifecycle-segments'), 'tideman-usage': note('subscription-playbook-usage-churn-diagnosis'),
      'arm-setup': note('subscription-playbook-apple-retention-messaging-setup'), 'arm-bench': note('subscription-playbook-apple-retention-messaging-benchmarks'),
      'sw-msg': visual('/research/growth-gems-talks/superwall-retention-message.webp'), burner: note('subscription-playbook-conference-babbel-burner-2026'),
      'push-crm': note('growth-gems-lifecycle-push-and-crm'), coches: note('app-case-visual-coches-channel-winback'),
      'david-quick': d('david-attias', 'Can I put a discount or trial in the menu'),
      'ml-cancel': note('monetization-ladder-2026-cancel-screen-winback'),
      'wyatt-cancel': doc('wyatt-feaster', 'wyatt-feaster-cancellation-flows-study-2026'), 'wyatt-trust': doc('wyatt-feaster', 'wyatt-feaster-app-trust-signals-2026'),
      'lindh-saves': note('george-lindh-cancel-flow-paid-saves-not-pause-2026-12-08'),
    },
    quiz: [
      {
        q: 'In Superwall’s side-by-side test on Apple’s cancellation screen, which saved more cancellers?',
        options: ['A copy-only “Before you cancel” message', 'A special-offer discount', 'Showing no message at all', 'A push notification sent the next day'],
        answer: 0,
        why: 'The copy-only loss message saved 19.5% of cancellers against 16.0% for the promotion [sw-msg].',
      },
      {
        q: 'In Dipsea’s reported test, what did the 50% discount do compared with no offer?',
        options: ['Saved slightly more subscribers but earned less than half the revenue per subscriber', 'Saved fewer subscribers but earned more', 'Had no effect at all', 'Doubled revenue per subscriber'],
        answer: 0,
        why: 'It saved 22.1% against 18.8%, but revenue per subscriber was $1.24 against $3.16, with fewer left set to renew [arm-setup].',
      },
      {
        q: 'Two retention messages: “you’ll lose access to the app” versus “you’ll lose your scans, scores and history”. What does the newer benchmark show?',
        options: ['The specific loss copy saved a median 21% of cancellers; the generic line saved 6%', 'Both saved about the same share', 'The generic line saved more because it is shorter', 'Neither saved anyone without a discount attached'],
        answer: 0,
        why: 'Naming what the person actually accumulated saved 21% against 6% for generic loss copy — and these are save rates, not proven lifts [ml-cancel].',
      },
      {
        q: 'Who can receive an offer in a retention message set up without code in App Store Connect?',
        options: ['Subscribers who have paid at least one month', 'Trial users only', 'Everyone who opens the app', 'Users in the US only'],
        answer: 0,
        why: 'Offers there go only to subscribers who have paid at least one month, so never to trial users [arm-setup].',
      },
      {
        q: 'A subscriber turned off auto-renew yesterday but keeps access for three more weeks. How does Vahe Baghdasaryan treat them?',
        options: ['As their own segment, not as an expired user', 'Exactly like an expired user', 'As already lost, with no message', 'As a new trial user'],
        answer: 0,
        why: 'A canceled renewal is not immediate churn: he tailors the message to the remaining entitlement, engagement and timing [vahe].',
      },
      {
        q: 'Why does Dan Burcaw prefer an in-app offer to a win-back email?',
        options: ['An email after cancellation often comes too late', 'Apple forbids win-back emails', 'In-app offers are always cheaper', 'Users never read email'],
        answer: 0,
        why: 'He says a win-back email after cancellation often comes too late; show the offer in the app while a likely churner is still there [gg-cancel].',
      },
    ],
  },

  {
    id: 'retention-ltv-monetization',
    title: 'Why retention compounds, and how to protect it when you monetize',
    summary: 'How retention drives lifetime value, how to read LTV honestly, and how to change prices, trials or ads without breaking the curve.',
    minutes: 9,
    intro: 'Retention is not only a health check. Each month a subscriber stays is another payment, so small retention gains add up in lifetime value, and lifetime value decides what you can afford to spend on growth [compound]. That is also why every monetization change has to be judged on retention as well as on revenue.',
    sections: [
      {
        h: 'Retention compounds into lifetime value',
        p: [
          'Patrick Falzon’s slide shows how retention improvements compound into lifetime value. It illustrates sensitivity rather than an observed cohort curve or a forecast for your app, but the logic holds: keeping more people in one month leaves more of them to keep in every month after [compound].',
          'The apps that last protect one simple core. Flo watched six-month retention of its period tracker, then surrounded that core with deeper health features and content; Dmitry Gurski says simplicity matters more than feature count. Joseph Choi makes the same split for Cal AI: the photo scan is the viral moment, daily calorie tracking is what retains [gg-viral].',
          'A low price makes this arithmetic tighter. Guillem Ros checks lifetime value, margin and payback against acquisition cost before expanding ads, which is why Hevy kept its paid tests cautious and relied on other routes [guillem].',
        ],
        fig: { visual: '/research/podcast-visuals/patrick-retention-compounding.webp' },
      },
      {
        h: 'Read LTV honestly',
        p: [
          'LTV is an average that hides a wide spread, Jake Mor notes, and lifetime plans attract users who would have stayed anyway, which can lower it [payback]. Before you compare LTV with acquisition cost, align the population, the observation window and the plan mix, and never mix per-install and per-subscriber figures [ltv-cac].',
          'Cash timing is not value. Anada Lakra leads with annual plans partly because the cash arrives right after the 7-day trial, so first-year LTV per channel is known at once, while a monthly subscriber may stay one month or 24 [payback]. But annual cash is not profit: separate when the money arrives from what you keep after refunds, costs and acquisition [annual].',
          'Do not shortcut the math either. Dividing this month’s revenue by this month’s downloads mixes your installed base with new users, so Jacob Rodri keeps the two flows apart instead of calling that ratio lifetime value [rodri].',
          'Churn also sets a ceiling on growth. Alex Hormozi divides new customers per month by monthly churn: 5 a month at 10% churn levels out at 50 customers, however long you keep going. Compare that ceiling with where you are before choosing between more acquisition and better retention. It is arithmetic on made-up examples and assumes both rates stay constant, which they rarely do in an app [hormozi-ceiling].',
        ],
      },
      {
        h: 'Judge monetization changes on retention too',
        p: [
          'A paywall change can raise revenue this week and cost you users for months. Luis von Ahn compares the immediate revenue with repeat use and user benefit over a long enough window, and decides in advance how much retention damage is acceptable [luis]. Patrick Falzon’s advice is the same: check retention before you name an experiment winner [ltv-checks].',
          'Give retention tests time. Duolingo runs them for three to four weeks to rule out novelty, even when significance arrives in a day, and keeps 1–2% hold-out groups for big features [experiments].',
          'It can go the other way. When moving payment later reduced purchases but improved retention, Aaron Paul compared retained revenue, refunds and product fit before calling it a bad test [aaron]. Steve P. Young describes a viral client that added an onboarding paywall and saw higher sales and, reportedly, higher retention: one anecdote, without numbers [onb-paywall].',
          'Ads carry the same risk. Gabriel A. added interstitial ads to an iOS subscription app: ARPU and retention improved, but trial starts fell 69.5%, so his team waited for a day-30 read before deciding [hybrid]. Felix Braberg calls rewarded videos the lowest-risk way to add ads, gated by country or tenure so they do not cut conversion [ads-sub].',
        ],
        fig: { visual: '/research/podcast-visuals/patrick-ltv-experiment-checks.webp' },
      },
      {
        h: 'Trials and retention: where experts disagree',
        p: [
          'Whether a free trial helps retention is contested. Adapty’s customer data shows trial cohorts retaining better than no-trial cohorts on weekly, monthly and annual plans, but trial users choose themselves, so it is not a controlled effect [trial-ret]. yanme reports that in his own A/B tests, configurations with a free trial always beat those without on 90-day lifetime value, at least in his niche [yanme].',
          'Max Hirsch takes the opposite line: never offer a free trial, use a hard paywall. His post gives no test data, and yanme’s gives no sample size, prices or numbers either [yanme]. David Attias’s current view is narrower: for a weak new MVP from an inexperienced maker, a hard paywall without a default trial, because users may exhaust the limited value and cancel before paying. He does not apply it to valuable established apps [david-hard].',
          'So test it on your own app: randomize new users once, compare revenue per assigned user at a fixed horizon with refunds and renewals, and keep results per niche and price [yanme]. Gabriel A. warns that day-one trial signals and day-30 revenue can point to different decisions [gabriel-trials].',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-trial-retention.webp' },
      },
      {
        h: 'Retention is your product-market-fit signal',
        p: [
          'Attention is not fit. When launches draw attention and investor interest, David Im looks at repeat use and retention within a focused job instead [david-im]. Marc Lou’s bot customers churned despite annual billing: lock-in does not fix absent value [marc].',
          'Scale only once the curve holds. Gabe Kwakyi’s warning is that marketing money speeds the death of a weak product, while one with good conversion, retention and ratings scales once the right creatives are found [gg-paid]. And when creator signups churn, Dawson Gibbs looks at which buyers stay and what the video promised them, then compares retained users creator by creator [dawson].',
        ],
      },
    ],
    takeaway: 'Treat every price, trial or ad change as a retention experiment, read LTV on comparable cohorts, and scale spend only once your curve holds.',
    sources: {
      compound: note('podcast-visual-patrick-retention-compounding'), 'gg-viral': note('growth-gems-viral-hooks-and-core-retention'),
      guillem: d('guillem-ros', 'Our subscription is inexpensive'), payback: note('growth-gems-payback-ltv-and-when-to-pay-for-users'),
      'ltv-cac': d('adapty-subscriptions', 'Can I compare subscriber LTV'), annual: d('adapty-subscriptions', 'Our annual plan collects cash'),
      'hormozi-ceiling': doc('alex-hormozi', 'alex-hormozi-acq-inflow-churn-ltv-equation-2026'),
      rodri: d('jacob-rodri', 'Can I divide monthly revenue'), luis: d('luis-von-ahn', 'How should I judge a paywall'),
      'ltv-checks': note('podcast-visual-patrick-ltv-experiment-checks'), experiments: note('growth-gems-experimentation-pitfalls'),
      aaron: d('aaron-paul', 'Moving payment later'), 'onb-paywall': note('growth-gems-onboarding-paywall-raised-retention-anecdote'),
      hybrid: note('gabriel-app-hybrid-ads'), 'ads-sub': note('growth-gems-ads-inside-subscription-apps'),
      'trial-ret': visual('/research/growth-gems-talks/adapty-trial-retention.webp'), yanme: note('yanme-free-trial-vs-no-trial-90-day-ltv'),
      'david-hard': d('david-attias', 'I am a new app maker'), 'gabriel-trials': note('gabriel-app-trial-cohorts'),
      'david-im': d('david-im', 'Our launches get attention'), marc: d('marc-louvion', 'People paid once'),
      'gg-paid': note('growth-gems-product-before-paid-and-channel-fit'), dawson: d('dawson-gibbs', 'Our travel app gets signups'),
    },
    quiz: [
      {
        q: 'Why might lifetime plans lower your measured LTV, according to Jake Mor?',
        options: ['They attract users who would have stayed anyway', 'They are always priced too low', 'The store takes a larger fee on them', 'They cannot be refunded'],
        answer: 0,
        why: 'LTV is an average hiding a wide spread, and lifetime plans attract users who would have stayed anyway, likely lowering it [payback].',
      },
      {
        q: 'A paywall test raises revenue but lowers repeat use. What does Luis von Ahn do?',
        options: ['Weighs the revenue against repeat use over a long enough window, with a damage limit set in advance', 'Ships it right away', 'Rolls it back without looking', 'Judges it on trial starts only'],
        answer: 0,
        why: 'He compares the immediate revenue with repeat use and user benefit over a suitable window, and defines acceptable damage beforehand [luis].',
      },
      {
        q: 'How long does Duolingo run retention tests?',
        options: ['Three to four weeks, to rule out novelty', 'One day, once results are significant', 'A full year', 'Until trial starts go up'],
        answer: 0,
        why: 'Duolingo runs retention tests three to four weeks to rule out novelty, even when significance comes in a day [experiments].',
      },
      {
        q: 'Adapty’s data shows trial cohorts retaining better. Why doesn’t that prove a trial raises retention?',
        options: ['Trial users choose themselves, so it is not a controlled effect', 'The data covers games only', 'Retention was not measured', 'It covers a single country'],
        answer: 0,
        why: 'The chart compares cohorts that self-selected into a trial; it is a vendor aggregate, not a controlled trial effect [trial-ret].',
      },
      {
        q: 'Interstitial ads raised ARPU in Gabriel A.’s subscription app. What fell?',
        options: ['Trial starts', 'Retention', 'Ad revenue', 'Installs'],
        answer: 0,
        why: 'Trial starts fell 69.5% while ARPU and retention improved, so the team waited for a D30 read before deciding [hybrid].',
      },
      {
        q: 'Customers pay annually but never use the product. What does Marc Lou’s experience show?',
        options: ['Annual billing does not fix churn when the value is missing', 'Annual billing guarantees retention', 'Moving everyone to lifetime plans solves it', 'Raising the annual price solves it'],
        answer: 0,
        why: 'His bot customers churned despite annual billing; billing lock-in is not product-market fit or a fix for absent value [marc].',
      },
    ],
  },
];
