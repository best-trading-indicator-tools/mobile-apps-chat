---
title: "Should your iOS app run a win-back offer for lapsed subscribers?"
summary: "Yes, if you count the people who would have come back anyway. In a hypothetical group of 2,000 eligible lapsed subscribers, a $4.99 offer brings back 80, but 16 would have returned at full price, costing $240 in discounts."
date: '2026-11-26'
audience: App makers
topic: Win-back offers
section: subscriptions
guideNote: "Use this before setting up an App Store win-back offer. Choose who is eligible, estimate how many would return without the discount, and judge the offer by the extra subscribers it brings back."
imageAlt: "Of 2,000 eligible lapsed subscribers, 80 redeem a win-back offer; 16 would have returned anyway, so 64 are extra, and the discount given to the 16 costs $240."
imageCaption: "A hypothetical offer of $4.99 a month for three months on a $9.99 plan. The baseline return rate decides how much of the result is real."
related: [app-store-introductory-offer-type, app-store-billing-grace-period-length]
mentors: [adapty-subscriptions]
cta: Plan a win-back offer you can measure
prompt: "My iOS app has auto-renewable subscriptions. I’ll add the plan price, how many subscribers lapsed and when, how long they had paid, and how many lapsed subscribers come back each quarter without any offer. Help me choose the eligibility rules, offer type and price, and how to measure the extra subscribers it brings back."
---

Run one if many people leave after paying for a while, and judge it by the subscribers who would not have come back otherwise. Apple shows a win-back offer to eligible lapsed subscribers on their Manage Subscriptions page and in your app, and may also feature it on the App Store. Some of those people would have resubscribed at full price anyway. Count them, or the offer will look better than it is. [Apple’s win-back offer guide](https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-win-back-offers)

## Choose who is eligible

Win-back offers are set per subscription product. A customer is eligible only for their most recently lapsed product in each subscription group. You define eligibility with three settings:

- **Minimum paid duration:** how long they must have paid, from 1 to 24 months, or 3, 4 or 5 years.
- **Time since last subscribed:** a range from 1 to 24 months, for example only people who lapsed 2 to 6 months ago.
- **Wait between offers:** optionally, 2 to 24 months before the same person can redeem the offer again.

The offer can be free, pay as you go or pay up front. It must run at least 3 days, can start no earlier than tomorrow, and you can’t change its price once created. Up to 5 offers can run per storefront for a subscription at a time; when offers overlap, Apple picks which one to show.

## Count the people who would have come back

Suppose a hypothetical app has 2,000 lapsed subscribers who paid for at least 3 months and left 2 to 6 months ago. Without any offer, 0.8% of a group like this comes back each quarter at the full $9.99. The win-back offer is $4.99 a month for three months.

| Measure | Calculation | Result |
| --- | --- | ---: |
| Redeemed the offer in a quarter | 2,000 × 4% | 80 |
| Would have returned anyway | 2,000 × 0.8% | 16 |
| Extra subscribers | 80 − 16 | **64** |
| Discount given to those 16 | 16 × ($9.99 − $4.99) × 3 | **$240** |

The offer brings back 64 people who weren’t coming back. If enough of them stay after the three months, that is worth far more than $240. If the baseline were 3%, 60 of the 80 would have returned anyway, and the offer would mostly be a discount for people already on their way back.

Get the baseline from your own data: lapsed subscribers in the same eligibility window who resubscribed in a quarter before you ran any offer. Then compare the offer period with it, for the same window and storefronts.

## Keep the first offer narrow

Start with people who paid for a while and left recently. They know the app and are the most likely to return. Leave people who lapsed after a week alone: they never found the value. For new subscribers, the trade-off is different, so [compare introductory offer types separately](/blog/app-store-introductory-offer-type). If many lapses are failed payments rather than choices, [a billing grace period](/blog/app-store-billing-grace-period-length) recovers them before they’re ever lapsed.

Bring your lapsed counts, baseline return rate and offer idea to the [Adapty Subscriptions Expert to set the eligibility rules](/chat/adapty-subscriptions). Use counts, not user IDs.
