---
title: Rehearse the App Review login on a phone nobody on your team uses
summary: "Give a teammate a clean install and your review notes. Ask them to complete the core paid task twice, using only what a reviewer will receive."
date: '2026-11-07'
updated: '2026-11-13'
audience: App makers
topic: Release operations
section: app-review
guideNote: "Use this when the review login works but the paid feature is still hard to reach. Rehearse the complete path twice on a clean device."
imageAlt: "A paper receipt emerges from an open orange door in a blue phone, with a brass key beside it."
imageCaption: "For an expense app, a reviewer needs a path from sign-in all the way to an exported receipt."
related: [app-store-screenshot-majority-check]
mentors: [apple-reviewer]
cta: Rehearse your review instructions
prompt: "Review my draft App Review notes as if you were opening the app on a fresh device. I’ll describe the paid feature, prerequisites and expected result without sharing passwords. Flag missing steps and help me write a reproducible review path."
---

Imagine shipping an expense app. The review username and password work. The dashboard opens. Every report is empty, and the Export button appears only after a manager approves a receipt. The reviewer can sign in and still cannot reach the feature described in your submission.

Apple asks for full review access, including an active demo account or a fully featured demo mode where applicable, plus resources needed to exercise the app. Its completeness guidance also calls out working backend services and on-device testing. [App Review Guidelines, Before You Submit and section 2.1](https://developer.apple.com/app-store/review/guidelines/)

## Hand off the notes and leave the room

Give a teammate who did not build the feature the exact candidate build and a fresh device or clean install. Give them only the information you intend to supply in App Store Connect. Have them start on cellular or an ordinary external Wi-Fi connection. A company VPN, an existing login or a cached workspace can conceal a missing prerequisite.

Ask for one outcome: “Export an approved expense report and open the resulting file.” Record the first step where they need to ask a question. If they reach an empty workspace, the fix is seeded sample data. If they know what to tap but it says Forbidden, inspect the demo role. If they never receive a one-time code, the authentication path needs work. Adding three paragraphs to the notes fixes none of those problems.

## Write the path as something a stranger can repeat

Here is a sample note for that fictional expense app:

> Sign in with the review account in the credentials fields. Open the Sample Studio workspace. Under Expenses, open October travel, which contains an approved sample receipt. Tap Export PDF. The preview should show a one-page report with the receipt total. The workspace contains synthetic expenses and can be reused after export.

Put review credentials in Apple’s designated submission fields. Use synthetic records that make the feature visible without exposing customer data. If your app requires unusual hardware or another resource, spell out the dependency and follow Apple’s instructions for supplying access. [Apple’s submission overview](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review/)

Before submitting, [rehearse these notes with the Apple Reviewer AI mentor](/chat/apple-reviewer). Describe the prerequisites and expected export, and leave credentials in Apple’s designated fields. The rehearsal is a diagnostic, not an approval guarantee.

Once the feature is reachable, [check that the submitted screenshots show the app in use](/blog/app-store-screenshot-majority-check). A working review account and accurate store assets answer separate review questions.

## Test it twice

Repeat the instructions with the same review account after the first successful run. Did exporting consume the only sample, mark a one-time tutorial complete, exhaust a trial credit or invalidate a link? A path that works once can fail when another reviewer or a later submission uses it. Prefer a repeatable operation or provide a clear reset inside the sample workspace.

Keep the account and required services available through review. The same account is useful earlier: external TestFlight testers need beta review information too, and [only the first build sent to them waits for review](/blog/testflight-external-beta-review). When the build changes, rerun the path against that build and update any renamed buttons. The acceptance check is modest and concrete: someone outside the feature team can reach the promised result twice without contacting its author.

If the same app is launching on Android, give the Google Play test its own schedule. A working demo login proves someone can reach a feature. To plan when a qualifying personal account can apply for production access, [count the testers who have stayed opted in for the full interval](/blog/google-play-closed-test-tester-left).
