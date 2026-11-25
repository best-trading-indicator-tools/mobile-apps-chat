---
title: "Should your SaaS let customers pause instead of cancel?"
summary: "Offer a pause to people who expect to come back, and count it as neither saved nor lost until it ends. In a hypothetical month, 12 of 40 people on the cancel page pause; 7 later resume and pay. Watch whether people who would have kept paying start pausing too."
date: '2026-11-18'
updated: '2026-11-25'
audience: SaaS makers
topic: Subscription pauses
section: subscriptions
guideNote: "Use this before adding a pause option to your cancellation flow. Set up the pause in Stripe, decide what access a paused customer keeps, and track pauses separately from active and cancelled customers."
imageAlt: "40 people reach the cancellation page: 28 cancel and 12 pause. Of the 12, 7 resume and pay $29 and 5 cancel when the pause ends."
imageCaption: "A hypothetical month on a $29 plan. A pause is only a save once the customer resumes and pays."
related: [scheduled-cancellations-vs-churn, saas-failed-payment-after-last-retry]
mentors: [jason-fried]
cta: Design a pause option you can measure
prompt: "I’m thinking of letting customers pause their SaaS subscription instead of cancelling. I’ll add my price, monthly cancellation attempts, the reasons they give, how many would pause and resume in my estimate or data, and what access a paused customer should keep. Help me choose pause lengths, the access rule and the numbers to track. Don’t assume every pause is a saved customer."
---

Offer a pause when the reason for leaving is temporary: a seasonal business, a project on hold, a long trip. Count a pause as **neither saved nor lost** until it ends. It becomes a save only when the customer resumes and pays. Also watch whether people who would have kept paying start using the pause as a free month. A pause aimed at those customers costs you revenue.

## How a pause works in Stripe

Pausing a Stripe subscription moves it to `paused`. Stripe stops creating invoices and advancing billing periods until it resumes. By default, the customer is credited for the unused time in the current period. Stripe doesn’t control access to your product: you must remove access when the `customer.subscription.paused` webhook arrives and restore it when the subscription resumes. [Stripe’s pause guide](https://docs.stripe.com/billing/subscriptions/pause)

You can let customers pause from the customer portal for durations you choose. The default is one month; you can offer up to five durations. The subscription resumes automatically at the end. In live mode, a customer can pause each subscription once every 12 months. The subscription must use flexible billing mode and charge automatically, and it can’t be trialing or scheduled to cancel. [Stripe’s portal pause settings](https://docs.stripe.com/customer-management/pause-subscriptions)

If you want customers to **keep access** while you stop charging them, that’s a different feature: pausing payment collection leaves the subscription active.

## Follow one month of cancellations

Suppose a hypothetical SaaS charges $29 a month. In November, 40 people reach the cancellation page, which now offers a one- or three-month pause. Twelve pause; 28 cancel.

When their pauses end, 7 resume and pay. The other 5 cancel at the end of their pause.

| Measure | Calculation | Result |
| --- | --- | ---: |
| Cancellation attempts that pause | 12 ÷ 40 | 30% |
| Pauses that resume and pay | 7 ÷ 12 | 58% |
| Monthly revenue back after resuming | 7 × $29 | $203 |
| Revenue paused meanwhile | 12 × $29 | $348 a month |

The $203 is only an improvement if those 7 would otherwise have cancelled. Some of them might have stayed and paid through the pause months. Compare the rate of cancellation attempts per 100 active customers before and after you add the pause. If attempts rise, people may be pausing who were never leaving.

## Count pauses in their own column

Report paused customers separately from active subscribers and from churn. A paused subscription brings in no revenue, but it isn’t lost yet either. When a paused customer cancels at the end, record when their last paid period ended. [Separate the request from the end of paid access](/blog/scheduled-cancellations-vs-churn) the same way you do for scheduled cancellations.

Keep failed payments out of this flow. A customer whose card failed isn’t choosing to leave; [handle those with your retry settings](/blog/saas-failed-payment-after-last-retry).

## Start with one reason

Use your cancellation reasons to decide who sees the pause, after [checking whether the people behind each reason were still using the product](/blog/saas-cancellation-reasons). Offer it to people who choose “I’ll be back later” or similar, not to everyone who says the product is too expensive. If price is the most common reason, [changing what existing subscribers pay](/blog/stripe-new-price-existing-subscribers) is a separate decision. If you offer a discount instead, [decide how long the Stripe coupon lasts](/blog/stripe-coupon-duration) before you promise it. Keep durations short: one and three months are enough to learn from. Show the resume date and what happens to their data during the pause.

Bring your cancellation reasons and counts to [Jason Fried’s AI mentor to decide who should see a pause](/chat/jason-fried). Use counts, not customer names.
