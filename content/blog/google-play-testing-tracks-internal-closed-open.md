---
title: "Google Play internal, closed or open testing: which track do you need first?"
summary: "Start with internal testing for your own team, then run the closed test that new personal accounts need before production. Open testing comes after approval. A hypothetical schedule reaches production review on day 17 and approval around day 24."
date: '2026-11-20'
audience: App makers
topic: Google Play testing tracks
section: app-review
guideNote: "Use this when you set up a first Android release. Choose a track for each purpose, start the 14-day closed-test clock as early as you can, and keep internal testing for quick checks."
imageAlt: "A timeline: internal testing from day 0, a closed test from day 3 to day 17, a production application on day 17 and approval around day 24, with open testing available after that."
imageCaption: "A hypothetical first Android release from a new personal developer account. The closed test sets the earliest date you can apply."
related: [google-play-closed-test-tester-left, google-play-production-access-more-testing]
mentors: [adam-lyttle]
cta: Plan your first Android release
prompt: "I’m preparing a first Android release. I’ll tell you what kind of Play developer account I have, who can test now, how many outside testers I can recruit and my target launch date. Help me plan the internal, closed and production steps and the date I can realistically apply."
---

Use **internal testing** for your own quick checks, and start the **closed test** as soon as you have a build outside testers can use. For a new personal developer account, the closed test is what unlocks production: at least 12 testers opted in continuously for 14 days. **Open testing** is public, so it comes once your listing is ready, and for those accounts after production access. [Google Play’s testing tracks](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en)

## What each track is for

| Track | Who can join | Use it for |
| --- | --- | --- |
| Internal | Up to 100 testers you add | Quick quality checks by your team. It can start before app setup is complete. |
| Closed | A tester group you control | Feedback from real users before launch, and the 12 testers for 14 days requirement |
| Open | Anyone, from your Play listing | A large public beta once the listing is ready |

Tracks can run at the same time with different builds. For an app already on Google Play, only people in a closed test group receive the closed version. Someone in your internal test has to [leave that track before joining the closed test](/blog/google-play-closed-test-tester-left), so keep the two groups separate.

## Plan the first release backwards

Suppose a hypothetical solo developer with a new personal account has a working build on day 0.

| Day | Step |
| ---: | --- |
| 0 | Internal test with 3 people: install, sign in, finish the core task |
| 3 | Closed test opens to 15 recruited testers, a few more than 12 in case someone leaves |
| 17 | 14 continuous days complete for the testers who stayed; apply for production |
| about 24 | Google says review usually takes seven days or less; approval allows production and open testing |

Every day the closed test starts later moves the whole launch. Fix small issues on the internal track while the closed test keeps running, and ship fixes to the closed track as new builds. [Google’s production access requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)

## Make the closed test count

The application asks how testers used the app, not just how many there were. Give closed testers a short task plan and record which core tasks each one tried. If Google still asks for more testing, [rebuild the test around the tasks testers never reached](/blog/google-play-production-access-more-testing).

After launch, keep the same habit for updates: release to a small share of users first, and know [what halting a staged rollout does for people who already updated](/blog/google-play-halt-staged-rollout).

Bring your account type, tester list and launch date to [Adam Lyttle’s AI mentor to plan the release](/chat/adam-lyttle). Use counts, not tester names.
