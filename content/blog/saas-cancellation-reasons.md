---
title: "“Too expensive” is your top SaaS cancellation reason. Is price the problem?"
summary: "Check whether they still used the product before you cut the price. In a hypothetical month of 60 cancellations, 21 pick “too expensive”, but 13 of them hadn’t used the product in 30 days. 37 of the 60 had stopped using it before they left."
date: '2026-12-02'
audience: SaaS makers
topic: Cancellation reasons
section: subscriptions
guideNote: "Use this when your cancellation survey points at price. Join each reason with recent usage, separate people who stopped using the product from real price objections, and act on each group differently."
imageAlt: "60 hypothetical cancellations by reason, split by use in the last 30 days: 37 had stopped using the product, including 13 of the 21 who chose too expensive; only 8 active customers cited price."
imageCaption: "A hypothetical month. The reason people pick is one signal; whether they still used the product is another."
related: [saas-pause-instead-of-cancel, scheduled-cancellations-vs-churn]
mentors: [dharmesh-shah]
cta: Find out what your cancellations really say
prompt: "My SaaS bills through Stripe and asks for a cancellation reason. I’ll add a month of cancellations with each reason, the plan, how long they paid and whether they used the product in their last 30 days. Help me separate price objections from people who stopped using it and choose what to change for each group."
---

Often not. A cancellation reason is one click at the end of a decision someone made weeks earlier. Before you lower prices or offer discounts, check whether the people who chose “too expensive” were still using the product. If they weren’t, the price was too high for something they had stopped getting value from.

Stripe’s customer portal can ask for a cancellation reason when someone cancels; the option is on by default once cancellation is enabled. The portal can also show the benefits they’ll lose and offer a retention coupon, which is off by default. The reason and any comment are stored on the subscription’s cancellation details, so you can export them with the rest of your billing data. [Stripe’s customer portal settings](https://docs.stripe.com/customer-management/configure-portal)

## Join each reason with recent usage

Suppose a hypothetical SaaS records 60 cancellations in a month. For each, it checks whether the customer used the main feature in their last 30 days before cancelling:

| Reason chosen | Not used in 30 days | Still using it | Total |
| --- | ---: | ---: | ---: |
| Too expensive | 13 | 8 | 21 |
| Unused | 15 | 0 | 15 |
| Missing features | 2 | 7 | 9 |
| Switched service | 1 | 5 | 6 |
| Too complex | 4 | 1 | 5 |
| Other | 2 | 2 | 4 |
| **Total** | **37** | **23** | **60** |

The survey says price is the top reason, 21 of 60. The usage column says something else: **37 of 60** had stopped using the product before they left, including 13 of the 21 who chose price. Only 8 active customers left over price.

## Act on each group

- **Stopped using it (37):** this is an activation and habit problem. Find the step where they stopped, and reach people while they’re still paying: a customer with no use for two weeks is a cancellation you can see coming. A discount at the cancel button mostly pays people to keep something they don’t use.
- **Active and “too expensive” (8):** these are real price objections. Look at their plan and seats before acting. A smaller plan, an annual option or a short, targeted coupon may keep them. [Decide how long the coupon lasts](/blog/stripe-coupon-duration) before you offer one.
- **Active and missing features or switched (12):** read the comments. Two customers naming the same competitor or feature is a lead; one is an anecdote.
- **Leaving for a while:** if comments say “busy season” or “project on hold”, [offer a pause instead of a cancellation](/blog/saas-pause-instead-of-cancel).

Count cancellations by the date they take effect, not the date someone clicked: [scheduled cancellations aren’t churn yet](/blog/scheduled-cancellations-vs-churn) and some are reversed before the period ends.

Bring a month of reasons with plan, tenure and last-use date to [Dharmesh Shah’s AI mentor to decide what to fix first](/chat/dharmesh-shah). Use counts, not customer names.
