---
title: "Should your iOS app make people create an account before they try it?"
summary: "Only when the core feature needs an account. Apple tells apps without significant account-based features to let people use them without a login. In a hypothetical test, asking after the first result instead of at first open doubles the people who reach it, from 310 to 640 of 1,000, while accounts fall from 520 to 380."
date: '2026-11-25'
audience: App makers
topic: Sign-up timing
section: activation
guideNote: "Use this when your app opens on a sign-up screen. Check whether App Review requires a login-free path, move the account ask to the moment it saves something, and compare versions by first results, not by accounts created."
imageAlt: "Two versions of the same app with 1,000 first opens each. Sign-up first: 520 accounts, 310 first results. Try first: 640 first results, 380 accounts."
imageCaption: "A hypothetical comparison. Asking later creates fewer accounts and twice as many people who reach the result the app promises."
related: [ios-account-deletion-app-review, ios-provisional-notifications]
mentors: [tim-gabe, apple-reviewer]
cta: Decide where your app should ask for an account
prompt: "My iOS app asks people to create an account. I’ll describe what the app does, the first result someone gets, what the account is used for and the screens before that result. Help me decide whether the account can wait, where to ask for it and what to measure, and check what App Review expects."
---

Let people get the first result without an account, and ask when the account does something for them, such as saving that result or syncing it to another device. Keep the account up front only when the app can’t work without one: a messaging app, a shared team workspace, a bank. Apple’s guideline 5.1.1(v) says: “If your app doesn’t include significant account-based features, let people use it without a login.” [App Review Guidelines, 5.1.1(v)](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage)

## What App Review checks

Three rules in Apple’s guidelines (last updated October 16, 2026) shape the sign-up screen:

- **No login wall without account features.** If the account only exists so you can collect an email, people must be able to use the app without it.
- **Personal information only when the feature needs it.** Apps “may not require users to enter personal information to function”, except when it’s directly relevant to the core functionality or required by law. Asking for a name or email is fine when it’s optional and features don’t depend on it (5.1.1(x)).
- **An equivalent login option.** If you use Google Sign-In or another third-party login for the main account, you must also offer a login service that limits data to name and email, lets people hide their email and doesn’t track them for ads without consent (4.8). Sign in with Apple is the usual choice; the guideline lists exceptions, such as apps that use only your own account system.

If people can create an account, they must also be able to delete it in the app. [Check that flow before you submit](/blog/ios-account-deletion-app-review).

## Compare versions by first results, not accounts

Suppose a hypothetical receipt-scanning app tests two first-run flows, each with 1,000 first opens in the same two weeks. The “first result” is a scanned receipt with the total filled in.

| | Sign-up first | Try first, ask to save |
| --- | ---: | ---: |
| First opens | 1,000 | 1,000 |
| Created an account | 520 | 380 |
| Reached a first result | 310 | 640 |
| Second result within 7 days | 150 | 190 |

Sign-up first wins the account count, 520 to 380. But only 31% of people ever scanned a receipt, against 64% when they could try first. And 380 of those 640 people, 59%, created an account once it had something to save. The second-result row moves less, from 15% to 19%, and it’s the one to watch: if people who skipped the sign-up never come back, the extra first results don’t help.

Run both versions at the same time with random assignment. Comparing last month’s sign-up-first users with this month’s try-first users mixes in every other change, from your store listing to the season.

## Ask when the account saves something

Put the ask on the screen right after the first result: “Save this receipt and get it on your other devices.” Then make it work:

- **Keep what they made.** Store the guest result on the device and move it into the account when they sign up. Losing it at that moment is the fastest way to lose them.
- **Let them say no.** “Not now” should keep the result on the device. Ask again when there’s a new reason, such as a second device or a backup.
- **Use the same timing for permissions.** A notification or camera prompt also works better after people see why it helps. [Provisional notifications let you skip the prompt entirely](/blog/ios-provisional-notifications).

Bring your current first-run screens and what the account is used for to [Tim Gabe’s AI mentor to find where the ask belongs](/chat/tim-gabe). If you’re unsure whether your app counts as account-based, ask [the Apple Reviewer AI mentor](/chat/apple-reviewer) with the feature list.
