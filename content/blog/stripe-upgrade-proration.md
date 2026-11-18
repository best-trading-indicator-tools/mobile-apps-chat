---
title: "A customer upgrades mid-month. Should Stripe charge the difference now or at renewal?"
summary: "By default Stripe adds the prorated difference to the next invoice, so the customer gets the bigger plan now and pays later. In a hypothetical $20 to $50 upgrade on day 10 of 30, that difference is $20.00. Charge it now if the upgrade unlocks costly usage."
date: '2026-11-22'
audience: SaaS makers
topic: Plan changes
section: subscriptions
guideNote: "Use this when you let customers switch plans mid-cycle. Decide when an upgrade is paid for and what a downgrade credit does, and test both before customers find the edge cases."
imageAlt: "A $20 to $50 upgrade on day 10 of 30: a $13.33 credit and a $33.33 charge net to $20.00, billed now or added to the next invoice."
imageCaption: "A hypothetical upgrade. The amount is the same either way; the choice is when you collect it."
related: [stripe-new-price-existing-subscribers, saas-failed-payment-after-last-retry]
mentors: [jon-yongfook]
cta: Decide how your plan changes are billed
prompt: "My SaaS lets customers upgrade and downgrade between Stripe plans. I’ll add my plan prices and billing period, what an upgrade unlocks, my current proration_behavior and how downgrades work. Help me choose when to charge for upgrades, how to handle downgrade credits and what to test in a sandbox."
---

Charge upgrades immediately when the bigger plan unlocks something that costs you money, such as more AI usage, more seats or more storage. Otherwise Stripe’s default is fine: the customer gets the new plan now, and the prorated difference appears on their next invoice. Either way, decide it on purpose and tell the customer what they’ll pay and when.

## What Stripe does by default

When a subscription changes price mid-period, Stripe calculates a proration: a credit for the unused time on the old price and a charge for the remaining time on the new one. By default it calculates this down to the second. The `proration_behavior` parameter has three options:

- **create_prorations** (the default) creates the proration items. Positive prorations aren’t billed immediately; they go on the next invoice in most cases.
- **always_invoice** calculates the proration and invoices it right away.
- **none** skips proration for that update.

Negative prorations, from downgrades, aren’t refunded automatically. They become a credit on future invoices. [Stripe’s proration guide](https://docs.stripe.com/billing/subscriptions/prorations)

## Work through one upgrade

Suppose a hypothetical customer pays $20 a month and upgrades to the $50 plan on day 10 of a 30-day period. Twenty days remain.

| Line | Calculation | Amount |
| --- | --- | ---: |
| Credit for unused time on $20 | −$20 × 20 ÷ 30 | −$13.33 |
| Charge for remaining time on $50 | $50 × 20 ÷ 30 | $33.33 |
| **Net proration** | | **$20.00** |

With the default, the customer uses the $50 plan for 20 days and their next invoice is $50 + $20 = $70. With `always_invoice`, they pay $20.00 today and $50 at renewal. If you’d rather start a fresh billing period from the upgrade day, Stripe can reset the billing cycle anchor to now and charge immediately.

## Choose by what the upgrade unlocks

- **Costly usage unlocked right away:** use `always_invoice`, and unlock the bigger limits once that invoice is paid. Twenty days of heavy usage on credit is a real cost if the payment then fails.
- **Seats or features that cost you little:** the default is simpler for the customer. One combined invoice at renewal is easy to understand.
- **Downgrades:** a mid-period downgrade leaves a credit that pays for future invoices. If you’d rather customers keep the higher plan until the period ends, the customer portal can schedule downgrades for the end of the period instead.

Stripe calculates prorations assuming earlier invoices will be paid. If a customer changes plans while an invoice is unpaid, they can be credited for time they never paid for. You can turn prorations off for updates made while the latest invoice is unpaid. When an upgrade invoice fails, [your retry settings decide what happens next](/blog/saas-failed-payment-after-last-retry).

Changing what everyone pays for the same plan is a different decision: [test the new price on new customers and existing subscribers separately](/blog/stripe-new-price-existing-subscribers).

Bring your plan prices and what each plan unlocks to [Jon Yongfook’s AI mentor to decide how to bill plan changes](/chat/jon-yongfook). Use plan names and amounts, not customer details.
