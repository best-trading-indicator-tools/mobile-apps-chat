---
title: "Free Trials but No Paid Subscribers: What to Check First"
summary: "First count how many trials reached their first billing date, then separate the people who never saw the offer, those who declined renewal and payments still in retry."
date: '2026-11-04'
updated: '2026-11-27'
audience: App makers
topic: Trial conversion
section: subscriptions
guideNote: "Use this before changing a paywall because revenue is zero. Account for trial maturity, offer exposure and payment state first."
imageAlt: "An amber hourglass beside an open, empty cash box and an admission ticket."
imageCaption: "An empty cash box has a different meaning before the first billing date than it does after a renewal attempt."
related: [scheduled-cancellations-vs-churn]
mentors: [adapty-subscriptions]
cta: Trace your first seven trials
prompt: "I’ll share my trial length, the number of eligible users who saw the offer, and anonymized counts for trials still running, renewals disabled, billing retries and first payments. Help me identify which step I can diagnose and one change worth testing."
---

Seven trial starts out of 350 users is 2%. That calculation answers a narrow question, and only if the seven belong to those same 350. It tells you nothing yet about how many people saw your paywall or whether anyone has had a chance to pay. Before changing the price, try to account for all seven trials.

## Put the first billing date beside each trial

Take the seven production trial starts from one store and one offer. For each, record the start, expected first charge, renewal setting and latest store-confirmed transaction or billing status. Use anonymous IDs internally. Keep test purchases separate. A free trial can grant paid-tier access before collecting any money. Apple charges at the end of the trial, and a failed renewal can enter billing retry. [Apple’s subscription billing guide](https://developer.apple.com/documentation/StoreKit/handling-subscriptions-billing)

Consider this illustrative split. Five of the seven trials are still running. Of the two that reached their first billing date, one ended with renewal turned off and the other entered retry. Today’s ledger should show zero successful first payments. Five people have no payment outcome yet, and the retry could still recover. Calling this “0% conversion from seven completed trials” would put five unfinished observations in the denominator. Whether the subscriber in retry keeps access meanwhile depends on your billing grace period. [Compare grace-period lengths against the days your recoveries actually take](/blog/app-store-billing-grace-period-length).

A different finding calls for a different fix. If the store shows a successful first paid transaction and your dashboard says zero, reconcile that transaction’s product, date range, environment and reporting delay before editing a single screen. For cohort comparisons, give trial starts the same follow-up time. RevenueCat’s trial conversion reporting groups trials by start date. [RevenueCat’s chart definitions](https://www.revenuecat.com/docs/dashboard-and-metrics/charts)

## Check who actually saw the offer

Suppose only 70 of the 350 people were eligible and saw the offer. If all seven starters came from those 70, then 7/70, or 10%, started a trial after seeing it. The overall user-to-trial rate is still 2%. Before calling either figure good or bad, look at why 280 users never entered the comparison. Some may already subscribe, some may have abandoned setup, and some may simply have had no reason to use the paid feature.

Pick one recent path through the app and follow it on a clean device. Does the user reach the thing they came for? When the offer appears, can they tell what the trial unlocks, what it costs afterward and when billing starts? Does the production purchase complete, and is the entitlement available afterward? Record the first step that fails.

If fewer suitable users are reaching the app in the first place, [rebuild the store conversion rate by traffic source](/blog/app-store-conversion-traffic-mix) before blaming the paywall. That check addresses acquisition, not whether an individual trial should have paid.

You can [sort your seven outcomes with the Adapty Subscriptions AI mentor](/chat/adapty-subscriptions). Bring anonymous counts and billing dates rather than customer records.

## Pick the fix your seven rows support

| What you find | What to do next |
| --- | --- |
| Most first charges are still in the future | Set a review date after the trials mature. Check whether users reach the promised benefit during the trial. |
| Users saw the offer but purchase attempts failed | Reproduce the purchase path and reconcile store events with your analytics. |
| Mature trials ended with renewal disabled | Ask a few users what they wanted to accomplish and where they stopped. Compare their answers with actual feature use. |
| Payments are in retry | Check billing state and recovery separately from voluntary cancellation. |
| The store collected money that your dashboard missed | Fix reporting and recheck the same transactions before judging conversion. |

If your paid feature promises useful reminders, [measure completed tasks after the reminders come due](/blog/reminder-permission-denominator). Permission acceptance alone cannot tell you whether a trial user received that benefit.

For subscribers who already paid, [separate a cancellation request from the end of paid access](/blog/scheduled-cancellations-vs-churn) before counting a lost customer. Billing providers use different states, so map this distinction to your own store’s events and access rules.

With seven trials, one additional payer changes a seven-person rate by about 14 percentage points. That is enough reason to look at individual outcomes before declaring a winning paywall. The useful result of this exercise is a short list of things you can explain and one uncertainty your next batch of trials can resolve.

Once you have a mature trial-to-paid rate, [test what it changes in a revenue forecast](/tools/views-to-mrr). Keep the download-to-trial rate separate, enter your trial length and compare a conservative case with your measured case. The calculator’s category benchmark is an iOS trial-to-paid reference; it cannot tell you whether these seven trials should already have paid. When you have a full month of paywall viewers, [compare your 30-day view-to-paid rate by region](/blog/paywall-conversion-rate-benchmark) to see whether the paywall itself trails similar apps.

If a paid campaign acquired those trials, [check cash recovery for that same customer group](/tools/ads-to-payback). Include the delay before first billing and the delay before money reaches your account. A promising trial rate does not fund next month’s ad bill.
