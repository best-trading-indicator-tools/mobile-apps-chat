---
title: "Free trial, pay as you go or pay up front: which App Store intro offer should your app use?"
summary: "Compare offers per paywall view, over the same six months, and count who is still paying at the end. In a hypothetical example a one-week trial and a $2.99 pay-as-you-go offer collect almost the same cash, but the discount keeps 62 subscribers against 43."
date: '2026-11-21'
updated: '2026-11-24'
audience: App makers
topic: Introductory offers
section: subscriptions
guideNote: "Use this before choosing or changing an App Store introductory offer. Compare cash and remaining subscribers per paywall view over the same horizon, and plan around the one-offer-per-group rule."
imageAlt: "Two offers per 1,000 paywall views over six months: a free trial collects $3,576 and keeps 43 subscribers; pay as you go collects $3,518 and keeps 62."
imageCaption: "A hypothetical $9.99 monthly plan, gross of App Store commission. Similar cash, different subscriber bases at month six."
related: [free-trials-no-paid-subscribers, annual-discount-cash-versus-contribution]
mentors: [adapty]
cta: Pick an intro offer you can measure
prompt: "My iOS app has an auto-renewable subscription. I’ll add the plan price and length, my current introductory offer, paywall views, offer starts and how many people pay each month afterward. Help me compare free trial, pay as you go and pay up front over the same six months and plan a fair comparison. Don’t compare offers by trial starts alone."
---

Pick the offer that leaves you with the most paying subscribers and cash per paywall view over the same horizon, not the one with the most starts. A free trial usually gets more people to start; a discount can keep more of them. You only find out by counting both, from the same denominator, for long enough to see the full price.

## What Apple offers

An introductory offer is a free trial or a discounted price for the first period of an auto-renewable subscription. It shows on your product page for eligible people. There are three types:

- **Free trial:** for a monthly plan, 3 days, 1 or 2 weeks, or 1, 2, 3 or 6 months, or 1 year.
- **Pay as you go:** a discounted price each period, for a monthly plan from 1 to 12 months.
- **Pay up front:** one discounted payment that covers 1, 2, 3 or 6 months, or 1 year.

Each person can redeem only **one introductory offer per subscription group**, even if you set offers on several products. Once created, an offer can’t be edited, only deleted and replaced. You can have one current and one future offer per storefront. [Apple’s introductory offer guide](https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-introductory-offers-for-auto-renewable-subscriptions)

## Compare per paywall view, over six months

Suppose a hypothetical app sells a $9.99 monthly plan. Per 1,000 paywall views:

- With a **one-week free trial**, 300 start and 90 pay in month one.
- With **pay as you go at $2.99 for three months**, 200 start and pay $2.99 in month one; the full price starts in month four.

| Month | 1 | 2 | 3 | 4 | 5 | 6 | Cash, months 1 to 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Free trial, paying at $9.99 | 90 | 68 | 58 | 52 | 47 | 43 | 358 × $9.99 = **$3,576** |
| Pay as you go, paying | 200 | 150 | 125 | 80 | 68 | 62 | 475 × $2.99 + 210 × $9.99 = **$3,518** |

Cash is gross, before the App Store commission; in the US, [a web checkout link changes what you keep per sale](/blog/ios-us-web-checkout-link) if enough buyers finish it. After six months the two offers are $58 apart, but the discount still has **62** paying subscribers against **43**. If those keep renewing at the same rate, the discount pulls ahead from month seven. With fewer months of data, the free trial looks better than it is.

Measure from paywall views, not offer starts. A trial with 300 starts and a discount with 200 aren’t comparable on their own; per 1,000 views they are. Count first payments only after the trial or discount period has actually ended. [Separate unfinished trials from real outcomes](/blog/free-trials-no-paid-subscribers) before you call a trial a failure.

## Plan the test around eligibility

Because eligibility is per subscription group, a person who used a trial can’t later take your discount in the same group. Compare offers by storefront or by period rather than switching one person between them, and keep the price, paywall and traffic sources the same. People who already subscribed and left are a separate audience: [a win-back offer](/blog/app-store-win-back-offer) targets them.

If the real question is whether to sell annual plans, that’s a different trade-off: [compare cash up front with contribution over the year](/blog/annual-discount-cash-versus-contribution).

Bring your paywall views, offer starts and monthly payers to the [Adapty Paywall Roaster to choose the next offer to test](/chat/adapty). Use counts, not user IDs.
