// Sourced tests for each retention leak. Every source is a note in the Sauce knowledge base
// (content/founders/<mentor>/library.json); tests/retention-doctor.test.ts checks each URL is still there.

export type LeakStage = 'first-session' | 'early-habit' | 'habit' | 'trial' | 'renewal';
export type AdviceSource = { mentor: string; who: string; title: string; url: string; date: string; point: string };
export type StageAdvice = {
  stage: LeakStage; label: string; where: string; title: string; change: string;
  metric: string; guardrail: string; mentors: string[]; sources: AdviceSource[];
};

export const STAGE_ADVICE: Record<LeakStage, StageAdvice> = {
  'first-session': {
    stage: 'first-session', label: 'First session', where: 'Install → day 1',
    title: 'Get new users to their first result in the first session',
    change: 'Make screen 1 confirm what the ad or store page promised, then cut or move every onboarding screen that does not make the first session more useful. Put the first real result (first workout, first edit, first level) before sign-up and permission prompts where you can.',
    metric: 'Classic D1 retention of new installs, split by onboarding variant',
    guardrail: 'Trial starts or purchases per install',
    mentors: ['adapty-onboarding', 'david-attias', 'tim-gabe'],
    sources: [
      { mentor: 'adapty-onboarding', who: 'Adapty State of Onboarding 2026', title: '10.2% of sessions end on the very first screen', url: 'https://adapty.io/state-of-onboarding/report/#p13', date: '2026-11-16', point: '10.2% of onboarding sessions end on screen 1, five times more than any later screen: screen 1 is where the ad hands over (per-app medians, App Store, Adapty-built flows).' },
      { mentor: 'david-attias', who: 'David Attias', title: 'Onboarding length matters less than relevance', url: 'https://x.com/david_attisaas/status/2043933398129934562', date: '2026-04-14', point: 'A screen earns its place only if it makes the next session more useful; data you never use is friction. His examples are his own reports, not measured tests.' },
    ],
  },
  'early-habit': {
    stage: 'early-habit', label: 'Day 1 → day 7', where: 'Coming back in week 1',
    title: 'Give a reason to come back on days 2 and 3',
    change: 'Attach the core action to a routine the user already has (ask for the moment during onboarding), and send one reminder at that moment carrying their own progress, not a generic "we miss you". Design the screen they land on after a missed day as carefully as the success screen.',
    metric: 'D7 ÷ D1 (share of day-1 users still there on day 7)',
    guardrail: 'Notification opt-outs and uninstalls',
    mentors: ['tim-gabe', 'yves-benchimol', 'lino-leighton'],
    sources: [
      { mentor: 'tim-gabe', who: 'Tim Gabe', title: 'Retention 101: How Top 1% Apps Keep Users for Years', url: 'https://www.youtube.com/watch?v=IKrLPhaFcp4', date: '2026-09-29', point: 'At 1:50 he attaches a small core action to an existing routine; at 4:52–6:59 he shows how freezes or flexible deadlines let someone return after missing a day. No expected lift for another product.' },
      { mentor: 'lino-leighton', who: 'Lino Leighton', title: 'Retention ideas: social, progress and gamification', url: 'https://x.com/LinoLeighton/status/2114411856638992737', date: '2026-10-25', point: 'Recurring progress reports, levels and social interaction as candidate features to test against the product’s real recurring value. No measured lift in the post.' },
    ],
  },
  habit: {
    stage: 'habit', label: 'Day 7 → day 30', where: 'Becoming a habit',
    title: 'Match how often you ask for a visit to how often the problem happens',
    change: 'If the problem comes back weekly, build a weekly rhythm (a weekly report or goal) instead of a daily streak. If it is daily, add a streak with a freeze so one missed day does not reset progress. Cut notifications that do not carry something new for this user.',
    metric: 'D30 ÷ D7 (share of week-1 users still there on day 30)',
    guardrail: 'Notification opt-outs; sessions per active user',
    mentors: ['yves-benchimol', 'tim-gabe', 'alex-slater'],
    sources: [
      { mentor: 'yves-benchimol', who: 'Yves Benchimol (WeWard)', title: 'Streaks, leagues and personalized goals as retention levers', url: 'https://www.youtube.com/watch?v=pZpXGlj0Hhs', date: '2024-11-16', point: 'Users on a 20-day streak retain 45% better; a joker or freeze lets people miss a day without a reset, because losing a long streak drives churn. Self-reported figures.' },
      { mentor: 'yves-benchimol', who: 'Yves Benchimol (WeWard)', title: 'Press spikes, D7 retention and the COVID rebuild', url: 'https://www.youtube.com/watch?v=pSeDXuo_qFQ', date: '2025-05-14', point: 'He treats press and viral spikes as noise: only retention afterwards (D7 and daily return, reviewed weekly) shows fit.' },
    ],
  },
  trial: {
    stage: 'trial', label: 'Trial end', where: 'Trial → first payment',
    title: 'Cut day-one trial cancellations',
    change: 'Say what happens during the trial (what they get today, when they are charged, the reminder before it ends) and deliver a first personal result before the end of day one. Ask the questions that qualify the trial before the paywall rather than after.',
    metric: 'Trial → paid, and trials cancelled within 24 hours',
    guardrail: 'Trial starts per paywall view',
    mentors: ['adapty-onboarding', 'adapty-subscriptions', 'david-attias'],
    sources: [
      { mentor: 'adapty-onboarding', who: 'Adapty State of Onboarding 2026', title: 'Longer onboarding flows produce trials that convert better', url: 'https://adapty.io/state-of-onboarding/report/#p43', date: '2026-11-16', point: 'Trials cancelled within 24 hours: 59.8% after 1–5-screen flows vs 35.7% after 11–20 screens; trial → paid 19.7% vs 30.0%. Observational, not causal.' },
      { mentor: 'david-attias', who: 'David Attias', title: 'Paywall timing, personalization and early trial cancellation', url: 'https://x.com/david_attisaas/status/2112895931062636617', date: '2026-10-21', point: 'Summarizes report findings: 44% of trials cancelled within 24 hours and 32% within one hour. Supports investigating early value and placement, not a universal trial ban.' },
    ],
  },
  renewal: {
    stage: 'renewal', label: 'First renewal', where: 'First payment → second payment',
    title: 'Earn the first renewal',
    change: 'Before the first renewal, show the subscriber the progress they made with the app, keep any renewal reminder you promise, and give buyers who hoped for a quick fix a reason to stay (community, next milestone) before the cancel screen.',
    metric: 'First renewal rate (or month-1 paid churn)',
    guardrail: 'Refund requests',
    mentors: ['adapty-subscriptions', 'alex-slater', 'david-attias'],
    sources: [
      { mentor: 'alex-slater', who: 'Alex Slater (QUITTR)', title: 'QUITTR’s retention, community lock-in and the success paradox', url: 'https://www.youtube.com/watch?v=FvY8RZHTwTU&t=11360s', date: '2026-11-14', point: 'He estimates about 80% of yearly subscribers cancelled at renewal and about 35% of cancellations happen in the first month; he believes the community saved many, without a measurement.' },
      { mentor: 'apple-reviewer', who: 'David Attias', title: 'Secondary paywalls and missing renewal reminders', url: 'https://x.com/david_attisaas/status/2115389345234571295', date: '2026-10-28', point: 'Lists not sending notifications before an upcoming renewal among the practices behind an app’s App Store removal. A first-hand reflection, not Apple’s stated rationale.' },
    ],
  },
};
