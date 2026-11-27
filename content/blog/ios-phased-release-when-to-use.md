---
title: "Phased Rollout on iOS: When to Use It and When to Skip It"
summary: "Turn on Apple's 7-day phased release for updates that add risk, since it holds automatic updates to 1% of users on day one and 5% by day three, but release a crash fix to all users at once, because a phased release would hold the fix back too."
date: '2026-12-06'
audience: App makers
topic: iOS release rollout
section: app-review
guideNote: "Use this before you submit an iOS update. Decide whether it goes out over seven days or to everyone, because the choice has to be made before the version is released."
imageAlt: "Two lines over seven days for 40,000 users with automatic updates waiting for a crash fix: phased release offers it to 400 on day one and 2,000 by day three, release to all users offers it to all 40,000 from day one."
imageCaption: "A hypothetical crash fix. Phased release protects users from a risky build, and in the same way it slows a fix down. Manual updates and new downloads get the fix either way."
related: [app-store-phased-release-pause, google-play-staged-rollout-plan]
mentors: [adam-lyttle]
cta: Choose how to release your next iOS update
prompt: "I'm about to submit an iOS update. I'll describe what changed, whether it fixes a crash, whether it needs a server or database change, how many active users I have and roughly how many have automatic updates on. Help me decide between a 7-day phased release and releasing to all users, and what to watch during the first days."
---

Apple calls its phased rollout a **phased release**: the update goes out over seven days to a random sample of users who have automatic updates on. Use it when an update adds risk, such as a new feature, a rewritten screen or a new SDK. Skip it when the update is the fix for a crash or a broken purchase, because a phased release would hold the fix back from most of the people waiting for it. [Apple's phased release guide](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases)

## What a phased release changes, and what it doesn't

| Day | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Users with automatic updates who get it | 1% | 2% | 5% | 10% | 20% | 50% | 100% |

The schedule applies only to automatic updates. Anyone can download the new version manually from the App Store at any time, and new downloads get it too. You can pause for up to 30 days in total and choose **Release to All Users** at any time once the version is Ready for Distribution. [Pausing narrows a problem without stopping it](/blog/app-store-phased-release-pause), so plan for people who still get the build.

The timing matters: you turn it on in the **Phased Release for Automatic Updates** section while you prepare or submit the version, and up to Pending Developer Release. Once a version is live without it, you can't add it. So the decision belongs on your release checklist, not in the moment something goes wrong.

## Use it when the update adds risk

A phased release is worth it when a problem would show up in a few users' crash reports or support emails before it reached everyone:

- a new feature, onboarding or paywall flow;
- a rewritten screen, a database migration on the device or a new third-party SDK;
- an update that changes how purchases or sign-in work.

During those seven days, read crash reports and support tickets for the new version on its own, not the app total. Decide in advance which signal makes you pause. Apple's [phased release](/glossary/phased-release) has no crash gate of its own, unlike the vitals thresholds people watch during a Google Play [staged rollout](/glossary/staged-rollout); [the Android version of these gates](/blog/google-play-staged-rollout-plan) shows how to write them down.

## Skip it for a fix

Suppose version 3.2 of a hypothetical app crashes when users export, and 40,000 of them have automatic updates on and are still on 3.2 when 3.2.1 is approved.

| End of day | Phased release: offered the fix | Release to all users: offered the fix |
| --- | ---: | ---: |
| 1 | 1% × 40,000 = 400 | 40,000 |
| 3 | 5% × 40,000 = 2,000 | 40,000 |
| 5 | 20% × 40,000 = 8,000 | 40,000 |
| 7 | 40,000 | 40,000 |

With a phased release, 38,000 people keep the crash through day 3 unless they update by hand. Release to all users makes every one of them eligible on day one; iOS still installs automatic updates on its own schedule, so it is not instant either. If 3.2.1 itself carries risk, keep the fix small and release it to everyone rather than slowing it down.

Skip it too when the update only makes sense if everyone has it at once, such as a feature you announce on a set date. And remember that a phased release never protects your server: during those seven days, and long after, people use the old and the new version side by side. Keep your API working for both before you ship.

## Write the release rule

Add one line to every release ticket: phased or all users, and why. Feature updates with new code paths go out phased with a written pause signal. Fixes, small copy changes and anything your server already depends on go to everyone. When a phased release does surface a problem, a [retention curve](/glossary/retention-curve) by app version shows whether it is costing you users, and the [ratings and updates chapter of the course](/course/app-store/ratings-and-updates) covers how regular updates and ratings keep your store page alive.

The [App Review and releases playbook](/playbooks/app-review) gathers the release advice in one place, and [maker questions by topic](/questions) show how other makers handled theirs. Bring the change list, your user counts and whether the update fixes something to [Adam Lyttle's AI mentor to choose the release type](/chat/adam-lyttle).
