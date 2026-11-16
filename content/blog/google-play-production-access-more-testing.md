---
title: "Google Play says your app needs more testing. What should you change before reapplying?"
summary: "Count tester engagement, not just opt-ins. In a hypothetical closed test, 12 testers qualify on time but only 5 tried every core task. Run the next 14 days around those tasks, then answer the three application sections with what changed."
date: '2026-11-18'
audience: App makers
topic: Google Play production access
section: app-review
guideNote: "Use this after Google Play asks for more closed testing, or before you apply for production for the first time. Measure who used each core feature, plan a second test around the gaps and write the application from that evidence."
imageAlt: "A tester ledger: 14 testers opted in, 12 for the full 14 days, and 5 of those 12 tried all four core tasks."
imageCaption: "A hypothetical closed test. Enough testers stayed opted in, but most of them never reached the features the application asks about."
related: [google-play-closed-test-tester-left, app-review-demo-account-rehearsal]
mentors: [jack-friks]
cta: Plan the next closed test before you reapply
prompt: "Google Play asked my app for more testing, or I’m about to apply for production. I’ll list my core tasks, how many testers stayed opted in for 14 days, how many tried each task, what they reported and what I changed. Help me plan the next 14 days of testing and draft honest answers for the three parts of the application."
---

Fix engagement before you reapply. Google lists two reasons an app may need more testing: fewer than 12 opted-in testers, or **insufficient tester engagement** during the test. The application asks whether testers used all available features and whether their use matched what you expect in production. A test where most people installed the app and left can meet the tester count and still fail on engagement. [Google’s testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)

## What the application asks

New personal developer accounts must run a closed test with at least 12 testers opted in continuously for the 14 days before applying. A tester who opts out and back in starts a new 14 days. The production application then has three parts:

- **About your closed test:** how easy testers were to recruit, whether they used all available features, whether their use matched expected production behavior, and the feedback you got and how you collected it.
- **About your app:** the target audience, the value it provides and an estimated install range for the first year.
- **About your production readiness:** what you changed because of the test, and how you decided the app was ready.

Google says review usually takes seven days or less. If your app needs sign-in, give reviewers working test credentials in Play Console. [Rehearse that login with someone who didn’t build the app](/blog/app-review-demo-account-rehearsal).

## Build a tester ledger

Suppose a hypothetical recipe app has four core tasks: import a recipe, plan a week, build a shopping list and cook in step mode. Fourteen people opted in. Before applying, list each tester with their opt-in date, the days they opened the app and which tasks they tried.

| Testers | Opted in | Days with a session (of 14) | Core tasks tried (of 4) |
| --- | --- | ---: | ---: |
| 7 | Day 1, still in | 1 or 2 | 1 |
| 5 | Day 1, still in | 8 to 12 | 4 |
| 2 | Day 9, still in | 5 | 2 |

Twelve testers have the full 14 days, so the count requirement is met. Only **5 of those 12** tried every core task. For “Did testers use all available features?”, the honest answer is no. Seven testers never got past the first task. [Check each tester’s continuous opt-in before you count them](/blog/google-play-closed-test-tester-left).

## Run the next 14 days around the gaps

Recruit people who actually have the task you solve, not only friends doing you a favor. Give them a short plan that reaches every core task in the first week: day 1 import a recipe, day 2 plan a week, day 4 build the list, day 6 cook one meal in step mode. Ask one question after each task and record the answers.

Fix what the ledger shows. If testers stop after importing, the shopping list may be hard to find, or step mode may be hidden. Ship that fix to the closed track and note the version. Keep everyone opted in through the whole period.

## Write the application from the ledger

Answer with numbers you can stand behind: how many testers tried each task, what they reported, and which build fixed it. In production readiness, describe the change and how you checked it. For example, after moving the shopping list to the plan screen, 10 of 12 testers built one in the second test. Don’t claim usage you didn’t observe. Once you’re approved, ship updates in stages, and know [what halting a staged rollout does for people who already updated](/blog/google-play-halt-staged-rollout).

Bring your ledger and draft answers to [Jack Friks’s AI mentor to tighten the next test plan](/chat/jack-friks). Use tester counts, not names or emails.
