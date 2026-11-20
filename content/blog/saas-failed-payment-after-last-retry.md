---
title: "A SaaS renewal failed. What should Stripe do after the last retry?"
summary: "Choose cancel, unpaid or past-due before you need it, and tie access to each status. In a hypothetical month of 80 failed $49 renewals, 44 recover within Stripe’s default two-week retries and 6 return later. Leaving the rest past-due would bill 30 people $1,470 every month."
date: '2026-11-17'
updated: '2026-11-20'
audience: SaaS makers
topic: Failed payments
section: subscriptions
guideNote: "Use this when you set up failed-payment handling in Stripe. Pick the status after the final retry, decide when access stops, and make it easy for late payers to come back."
imageAlt: "80 failed renewals: 44 recover within two weeks of retries, 6 pay later after losing access and 30 never pay."
imageCaption: "A hypothetical month on a $49 plan. The setting after the last retry decides how the 6 late payers come back and what happens to the 30 who don’t."
related: [stripe-trial-without-card-end-behavior, scheduled-cancellations-vs-churn]
mentors: [dharmesh-shah]
cta: Set up your failed-payment path
prompt: "My SaaS bills monthly through Stripe. I’ll add how many renewals fail a month, how many recover during retries and how many come back later, my retry settings, what happens after the last retry, and which subscription statuses keep access. Help me choose the final status, the access rule and the messages that bring customers back."
---

Mark the subscription **unpaid** after the last retry, and revoke access at that point. The customer keeps their account and history, and paying the open invoice brings them back to the same subscription. Choose **cancel** if you want every lost subscription closed. Avoid leaving it **past-due** indefinitely: Stripe keeps creating invoices and charging the card each period. [Stripe’s retry settings](https://docs.stripe.com/billing/revenue-recovery/smart-retries)

## What Stripe does by default

When a renewal fails, the subscription becomes `past_due` and Stripe retries the payment. For new accounts, Smart Retries is on by default and retries up to 8 times within 2 weeks. You can choose a window of 1 week, 2 weeks, 3 weeks, 1 month or 2 months.

After the last retry, your failed-payment settings decide what happens:

- **Cancel** moves the subscription to `canceled`, which is final. A returning customer needs a new subscription.
- **Unpaid** keeps the subscription. It continues to create invoices, as drafts, but Stripe stops trying to charge. Stripe’s guidance is to revoke access at this point.
- **Past-due** leaves it `past_due`. Invoices keep being created and charged according to your retry settings.

[Stripe’s subscription statuses](https://docs.stripe.com/billing/subscriptions/overview)

## Follow one month of failures

Suppose a hypothetical SaaS charges $49 a month and 80 renewals fail in October. During the two weeks of retries, Stripe recovers 34 of them and 10 customers update their card after your email. That’s **44 of 80, 55%**. In the 30 days after access ends, 6 more come back and pay. The other 30 never do.

| After the last retry | The 6 who come back | The 30 who never pay |
| --- | --- | --- |
| Cancel | Start a new subscription | 30 closed subscriptions |
| Unpaid | Pay the open invoice and resume | 30 unpaid subscriptions with draft invoices |
| Past-due | Update their card; new invoices keep being charged | 30 × $49 = $1,470 of new invoices every month |

Under past-due, those $1,470 are invoices, not revenue. They keep growing each month, and so does the number of people who may be charged long after they stopped using the product.

Whether an unpaid customer must settle every old invoice or only the latest depends on your subscription settings. Check that before you write the “pay to resume” message.

## Tie access to the status

Decide how long a `past_due` customer keeps access during the retries. Keeping it for the two weeks avoids locking out the 44 who recover. It also gives the 30 non-payers two free weeks. Stop access at `unpaid` or `canceled`. Company customers who pay by invoice reach the same statuses after their due date; [set up their invoice billing](/blog/stripe-invoice-net-30-b2b) with the same rule. Show a page that keeps their data, states the amount due and links to update the card.

Listen for `invoice.payment_failed` and subscription status changes, and verify webhook signatures. An App Store app has a different mechanism for the same problem: [Apple’s billing grace period](/blog/app-store-billing-grace-period-length). If your trials start without a card, [decide what happens when they end](/blog/stripe-trial-without-card-end-behavior) using the same statuses.

When you report churn, count failed payments separately from people who cancel. [Separate the request from the end of paid access](/blog/scheduled-cancellations-vs-churn).

Bring your failure counts, retry settings and access rules to [Dharmesh Shah’s AI mentor to plan the win-back messages](/chat/dharmesh-shah). Use counts, not customer details.
