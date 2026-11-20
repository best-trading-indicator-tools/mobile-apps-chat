---
title: "Will your next TestFlight build wait for Beta App Review?"
summary: "Only the first build you add to an external group goes to App Review; later builds may not need a full review. Internal testers don’t wait at all. Plan the beta around that, and around each build’s 90-day test window."
date: '2026-11-17'
updated: '2026-11-20'
audience: App makers
topic: TestFlight betas
section: app-review
guideNote: "Use this when you plan an iOS beta with outside testers. Send the first build to an external group early, then compare crashes per build before inviting more people."
imageAlt: "A beta timeline: build 12 goes to internal testers at once and to App Review for external testers; build 13 follows without a full review, and crashes fall from 3.3 to 0.4 per 100 sessions."
imageCaption: "A hypothetical beta. Review applies to the first build in an external group, and each build can be tested for up to 90 days."
related: [app-review-demo-account-rehearsal, google-play-closed-test-tester-left]
mentors: [apple-reviewer]
cta: Plan your TestFlight beta around review
prompt: "I’m planning an iOS beta. I’ll describe my internal and external tester groups, which build I’ll send to outside testers first, what testers need to sign in, and the sessions and crashes I see per build. Help me plan the order of builds, the beta review information to provide and when to widen the public link."
---

Only the first one. When you add the first build of your app to an external tester group, Apple sends it to App Review. Later builds may not need a full review. Internal testers, the App Store Connect users on your team, don’t wait for review at all. Send a build to outside testers early, so their first review isn’t the thing blocking your beta. [Apple’s TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview)

## Know the two kinds of tester

| | Internal testers | External testers |
| --- | --- | --- |
| Who | Up to 100 App Store Connect users | Up to 10,000 people per app |
| Invitation | Added from your team | Email or a public link |
| Review | None | First build in a group goes to App Review |

You need an internal group before you can create an external one. A build uploaded as **TestFlight Internal Only** can only go to internal groups. Before you share a beta with external testers, you must also fill in the beta app description and the beta app review information. A public link can carry tester criteria, such as device and OS version, which only let qualified people join. [Apple’s external tester guide](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers)

## Follow one beta

Suppose a hypothetical habit app uploads build 12 on November 17. Its four internal testers install it as soon as it finishes processing. The same build goes to an external group with a public link limited to iOS 18 or later, so it waits for review. Once approved, 160 testers join.

Build 12 records 180 sessions and 6 crashes: **3.3 crashes per 100 sessions**. Build 13 fixes the crash and goes to the same group. Under Apple’s rule it may not need a full review. It records 240 sessions and 1 crash: **0.4 per 100**. TestFlight shows sessions and crashes for each build, so compare builds per 100 sessions, not raw crash counts.

Each build can be tested for up to 90 days. Build 12, uploaded November 17, stops being testable around February 15. If your launch slips past that date, upload a fresh build so testers aren’t left without one.

## Write the review information once

If testers must sign in, the reviewer needs to sign in too. Give a review account that reaches the features you want tested, with sample data. [The same rehearsal you use for an App Store submission](/blog/app-review-demo-account-rehearsal) applies here, and the account will be ready again at launch. If people can create accounts in your app, also check that [the delete option will pass review](/blog/ios-account-deletion-app-review).

If you’re also running an Android beta, Google’s rules are different. A new personal Play account must keep enough testers opted in for a set period before it can apply for production. [Count those testers separately](/blog/google-play-closed-test-tester-left).

Bring your build order, tester groups and the instructions you plan to give App Review to [the Apple Reviewer AI mentor to rehearse the beta](/chat/apple-reviewer). Leave credentials in Apple’s designated fields.
