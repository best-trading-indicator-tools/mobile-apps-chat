---
title: "Does your iOS app’s account deletion flow pass App Review?"
summary: "If people can create an account, they must be able to start deleting it in the app. Deactivation alone fails. A web page is fine if the app links straight to it. Check subscriptions, Sign in with Apple and the confirmation message before you submit."
date: '2026-11-24'
audience: App makers
topic: Account deletion
section: app-review
guideNote: "Use this before submitting an app that lets people create an account. Walk through the deletion flow from the app, fix what Apple’s guidance rules out and tell people what happens to their subscription and data."
imageAlt: "A six-step account deletion checklist for a hypothetical app: four steps pass and two fail, the missing subscription warning and the missing Sign in with Apple token revocation."
imageCaption: "A hypothetical audit before submission. Two gaps would be easy for a reviewer, or a customer, to hit."
related: [app-review-demo-account-rehearsal, testflight-external-beta-review]
mentors: [apple-reviewer]
cta: Check your deletion flow before you submit
prompt: "My iOS app lets people create an account. I’ll describe where the delete option is, every step after tapping it, whether deletion is immediate or manual, what happens to subscriptions and user content, and whether I use Sign in with Apple. Help me find what App Review would reject and what to tell people at each step."
---

Yes, if someone can find it in your app, delete the whole account from there or from a page the app links to directly, and understand what happens to their subscription. Apple requires apps that support account creation to let people start deletion inside the app. Offering only to deactivate or disable the account isn’t enough. [Apple’s account deletion guidance](https://developer.apple.com/support/offering-account-deletion-in-your-app/)

## What Apple asks for

- **Easy to find.** Usually in the account settings.
- **The whole account.** Delete the account record and the personal data tied to it, including content people posted in apps that share user content. Accounts your app creates automatically, sometimes called guest accounts, need a delete option too. If people don’t need an account to get your app’s first result, [let them try it before you ask for one](/blog/ios-app-sign-up-before-first-use).
- **A web page is allowed** if the app links directly to the page where deletion is completed.
- **Confirmation is allowed.** You can verify identity, for example with a code sent to the account’s email, but a flow that is unnecessarily difficult won’t pass review.
- **Manual deletion is allowed** if it takes a reasonable time. Tell people how long and confirm when it’s done.
- **Subscriptions.** Billing for an auto-renewable subscription continues through Apple. Tell people, and ask them to cancel before continuing; you can open Apple’s subscription management screen for them.
- **Sign in with Apple.** Revoke the user’s tokens with the Sign in with Apple REST API.

## Audit one flow before you submit

Suppose a hypothetical habit app with Sign in with Apple and an auto-renewable subscription. Walk through it on a test account as a new user would:

| Step | What you check | Result |
| --- | --- | --- |
| 1 | Settings → Account shows “Delete account” | Pass |
| 2 | The flow deletes the account, not just “pause my account” | Pass |
| 3 | A code sent to the account’s email confirms the request | Pass |
| 4 | The app warns that the subscription bills through Apple and opens subscription management | **Fail: no warning** |
| 5 | The server revokes Sign in with Apple tokens | **Fail: not implemented** |
| 6 | The app says deletion completes within 7 days and emails a confirmation | Pass |

Step 4 is the one customers notice: without it, someone deletes their account and is charged again next month. Fix both before you submit, then repeat the walk-through with a new test account.

## Give the reviewer a way in

App Review needs to sign in to reach the delete option. Provide a working review account in App Store Connect, and make sure deleting it during review won’t break your next submission: [rehearse the review account with someone who didn’t build the app](/blog/app-review-demo-account-rehearsal). If you run an external TestFlight beta, the same review account works for [Beta App Review](/blog/testflight-external-beta-review).

Bring your deletion steps and how you handle subscriptions and user content to the [Apple Reviewer AI mentor to check the flow](/chat/apple-reviewer). Leave credentials in Apple’s designated fields.
