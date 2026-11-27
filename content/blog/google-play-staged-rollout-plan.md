---
title: "Staged Rollout on Android: How to Run One on Google Play"
summary: "Start the update at 1% to 5% in Play Console, wait at least a full day of Android vitals for each step, and widen only while the new build stays under the 1.09% crash and 0.47% ANR thresholds and close to the previous build."
date: '2026-12-03'
audience: App makers
topic: Android release rollout
section: app-review
guideNote: "Use this before you ship an Android update to everyone. Set the steps, the waiting time and the crash and ANR gates before the first user gets the build."
imageAlt: "Five rollout steps from 1% to 100%, each with a gate that compares the new build's crash rate with the previous build and Google's 1.09% threshold."
imageCaption: "A hypothetical rollout plan. Each step waits for daily Android vitals on the new version before the percentage goes up; Play never raises it automatically."
related: [google-play-halt-staged-rollout, app-store-phased-release-pause]
mentors: [guillermo-rauch]
cta: Plan the gates for your next Android rollout
prompt: "I'm about to ship an Android update with a staged rollout on Google Play. I'll share my daily active users, the previous build's crash and ANR rates and what changed in this release. Help me choose the rollout steps, how long to hold each one and the numbers that would make me halt instead of widening."
---

A staged rollout on Google Play sends an app update to a percentage of your users, chosen at random, and lets you raise that percentage when the build behaves. Start at 1% to 5%, hold each step until Android vitals has at least a full day of data for the new version, and widen only while its [crash and ANR rates](https://developer.android.com/topic/performance/vitals) stay under Google's thresholds and near the previous build. Staged rollouts work for updates only, [not a first release](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en). For a first production release on a new personal account, [the closed-test rules come first](/blog/google-play-closed-test-tester-left).

## Start the rollout in Play Console

In Play Console, open **Production**, then the **Releases** tab, and edit the release. In the **Staged rollout** section, enter a percentage and choose **Start rollout to production**. Google picks new and existing users at random for each release. You can also limit the rollout to specific countries or regions when you update a production release, but [once it has started you can't remove a country](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en). Start with the countries you can support today.

The percentage never goes up by itself. To widen, go to **Manage rollout**, then **Update rollout**, and confirm the new percentage. If you start another release before this one reaches 100%, Google uses the same group of users for it, depending on the percentage. In glossary terms, this is a [staged rollout](/glossary/staged-rollout); Apple's version is a [phased release](/glossary/phased-release), which works differently: [pausing it only holds back automatic updates](/blog/app-store-phased-release-pause).

## Write the gates before the first user updates

Decide the numbers before you see them. Google treats a user-perceived crash rate above **1.09%** and a user-perceived ANR rate above **0.47%** as bad behavior, and **8%** on a single phone model. Above those, [Play may show your app less and may warn users on your store listing](https://developer.android.com/topic/performance/vitals). Play looks at the last 28 days, but can act sooner after a spike.

Here is a hypothetical plan for an app with 120,000 daily Android users:

| Step | Rollout | Hold at least | Widen when |
|---|---|---|---|
| 1 | 1% | 2 days | No new crash cluster, no new top ANR |
| 2 | 5% | 2 days | Crash and ANR rates under 1.09% and 0.47%, close to the previous build |
| 3 | 20% | 2 days | Same, plus no phone model near 8% |
| 4 | 50% | 1 day | Same, plus reviews and support tickets about the update read |
| 5 | 100% | — | — |

[Android vitals updates daily](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en), and data from older Android versions can arrive later than data from Android 10 and up. So a step shorter than a full day is mostly guesswork. Filter each metric by **Artifact**, the app version, so you compare build 58 with build 57 instead of the blended app total.

## Read small numbers carefully

At 1%, about 1,200 users can get build 58. Suppose 900 of them use it on day two and 4 have a user-perceived crash: **4 / 900 = 0.44%**. Build 57 shows 360 users with a crash out of 110,000: **0.33%**. That gap is one crash wide: each extra crash on build 58 moves its rate by **1 / 900 = 0.11 points**. The 1% step catches a broken build, like a crash on launch for a phone model. It can't tell you whether 58 is slightly worse than 57.

At 5%, suppose 4,800 users use build 58 and 26 crash: **26 / 4,800 = 0.54%**. Now one crash moves the rate by only 0.02 points, and the gap with build 57 (0.21 points) is ten crashes wide. It is still under 1.09%, but it is a real difference. Before going to 20%, open the crash clusters for build 58 and check whether one device, Android version or screen explains them. This is the same question as a [retention curve](/glossary/retention-curve) that dips after an update: find out who it hits before you widen.

## Halt, fix, or widen

If a gate fails, choose **Manage rollout**, then **Halt rollout**. People who already got the build keep it, and when you resume, the same users are affected. [The halt guide covers what to do next](/blog/google-play-halt-staged-rollout): reproduce the upgrade path your users took and ship a fixed build with a higher version code.

If the gates pass, keep the same rules at every step instead of relaxing them at 50%, where most of your users would see a regression. Founders often ask [what to test before shipping](/questions/topic/bootstrapping#what-should-i-test-before-shipping-my-small-web-app) and [which metric to trust when sign-ups and retention disagree](/questions/topic/subscriptions#which-metric-should-i-use-when-signups-rise-but-retention); a staged rollout is where both answers meet real users. The [retention module of the course](/course/retention) shows how to read D7 and D30 for the users who got the update.

Bring your daily users, the previous build's crash and ANR rates and the list of changes to [Guillermo Rauch's AI mentor to set your rollout gates](/chat/guillermo-rauch). Small rollouts protect you from broken builds. Comparing versions at 5% and 20% is what protects you from builds that are only a little worse.
