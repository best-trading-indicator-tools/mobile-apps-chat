---
title: "Should your Stripe coupon last once, a few months or forever?"
summary: "Price the duration before you share the code. In a hypothetical launch where 100 customers redeem 40% off a $30 plan, the first-year discount is $1,200 for once, $3,252 for 3 months and about $8,610 for forever, and forever never stops."
date: '2026-11-28'
audience: SaaS makers
topic: Discount coupons
section: subscriptions
guideNote: "Use this before you create a launch or retention coupon in Stripe. Compare what each duration costs over a year, check how it behaves on annual plans and decide what you can keep promising."
imageAlt: "First-year discount for 100 customers who redeem 40% off a $30 monthly plan with 10% monthly cancellations: $1,200 once, $3,252 for 3 months and about $8,610 forever."
imageCaption: "A hypothetical launch coupon. The same 40% off costs seven times more when it never ends."
related: [annual-discount-cash-versus-contribution, saas-pause-instead-of-cancel]
mentors: [marc-louvion]
cta: Choose a coupon you can afford to keep
prompt: "My SaaS bills subscriptions through Stripe. I’ll add my plan prices and intervals, the discount I want to offer, who it’s for, expected redemptions and my monthly cancellation rate. Help me choose the coupon duration, estimate its first-year cost and set the redemption limits before I share the code."
---

Usually for a fixed number of months, long enough to get someone past the first decision to keep paying, and short enough that you can afford it. In Stripe, a coupon’s duration decides how long the discount stays on a subscription after it’s redeemed: **once** discounts the first invoice only, **repeating** discounts every invoice for the number of months you set, and **forever** discounts every invoice indefinitely. [Stripe’s coupon guide](https://docs.stripe.com/billing/subscriptions/coupons)

## Know what you can’t take back

- **Deleting a coupon doesn’t end it.** Deletion stops new redemptions, but subscriptions and invoices that already have the discount keep it.
- **An expiration date only limits redemption.** A forever coupon with an expiration date still discounts forever for everyone who redeemed it before that date.
- **A repeating coupon can cover a whole year.** The months count from when the coupon is first applied. On an annual plan whose first invoice falls in that window, the discount applies to the entire year. A 3-month, 40% coupon on a $300 annual plan gives away $120, not three months’ worth.

## Price each duration for one year

Suppose a hypothetical SaaS charges $30 a month and shares a launch code for 40% off, so each discounted invoice is $12 cheaper. 100 customers redeem it, and 10% of paying customers cancel each month: 100 invoices in month 1, 90 in month 2, 81 in month 3, and so on.

| Duration | Discounted invoices in year one | First-year discount |
| --- | ---: | ---: |
| Once | 100 | $1,200 |
| Repeating, 3 months | 100 + 90 + 81 = 271 | $3,252 |
| Forever | about 718 | **about $8,610** |

The forever coupon also keeps going. In month 12, about 31 of those customers still pay $18 instead of $30, and they will for as long as they stay. It gives away 40% of everything this cohort ever pays you.

These numbers assume the same cancellations for every duration. In practice, watch the first full-price invoice: if a repeating coupon brings a spike of cancellations in month 4, the discount bought you three months, not customers. Compare that month’s cancellations with customers who paid full price from the start.

## Set the limits before you share the code

Choose the duration and percentage first, then add redemption limits: an expiration date, a maximum number of redemptions, or a promotion code restricted to first-time customers. For annual plans, either use a separate coupon or accept that a repeating one discounts the full first year. If you’re weighing a discount on the annual plan itself, [compare its cash with contribution over the year](/blog/annual-discount-cash-versus-contribution).

The same logic applies to discounts offered at cancellation. A forever retention coupon is a permanent price cut for the people who asked; [a pause may fit people who are leaving for a while](/blog/saas-pause-instead-of-cancel).

Bring your plan prices, the discount and your monthly cancellations to [Marc Louvion’s AI mentor to set up the launch offer](/chat/marc-louvion). Use counts, not customer names.
