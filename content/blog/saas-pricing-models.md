---
title: "SaaS Pricing Models: Which One Fits Your Product"
summary: "The five SaaS pricing models are flat rate, per seat, tiered, usage-based and hybrid: pick the one whose unit grows with the value each customer gets from you."
date: '2026-12-06'
updated: '2026-12-13'
keyword: saas pricing models
audience: SaaS makers
topic: Choosing a pricing model
section: subscriptions
guideNote: "Use this before you put a first price on a SaaS, or when your price feels wrong for both your smallest and largest customers. Price your real customer list under each model and look at who pays what, not only the total."
imageAlt: "Bar chart of one hypothetical customer list priced four ways. Flat $49 charges a 2-seat and a 30-seat account the same $49; per seat charges them $16 and $240; three seat tiers $19 and $249; usage at 4 cents a booking $12 and $240. Monthly totals stay between $1,960 and $2,160."
imageCaption: "A hypothetical 40-account list. The totals barely move between models; what each account pays moves a lot."
related: [annual-discount-cash-versus-contribution, ai-app-heavy-users-usage-cap]
mentors: [jason-fried]
cta: Choose the pricing model for your SaaS
prompt: "I’m choosing a pricing model for my SaaS. I’ll paste my customers or best guesses: team size, how much they use the product each month and what they pay today. Help me price that list as flat rate, per seat, tiers and usage-based, show what my smallest and largest customers would pay under each, and tell me which one fits how my customers get value."
---

There are five SaaS pricing models: **flat rate**, **per seat**, **tiered**, **usage-based** and **hybrid** (a fixed fee plus usage, or prepaid credits). Stripe’s billing docs list the first four as the recurring models it supports, and name fixed fee plus overage, pay as you go and credit burndown as the usage-based variants. [Stripe: recurring pricing models](https://docs.stripe.com/products-prices/pricing-models)

Most guides stop at the definitions. The useful question is which one fits your product, and the fastest way to answer it is to price your own customer list under each model. Totals tend to land close together. What changes is who pays what, and that decides who signs up, who churns and who is underpriced.

## The five models in one table

| Model | The customer pays for | Example | Works when |
| --- | --- | --- | --- |
| Flat rate | One package, whatever the size | Basecamp: “no per-user fees” on every paid plan | Customers are similar in size, or you want the simplest possible sale |
| Per seat | Each user | Most team chat and project tools | Each extra user gets value of their own |
| Tiered | A band of seats, usage or features | Basecamp’s plans cap users at 5, 10, 15 or unlimited | Customers differ in size and you still want a price they can predict |
| Usage-based | What they consume: messages, bookings, API calls | Pay-as-you-go APIs | Use varies a lot between customers and each unit has a real cost to you |
| Hybrid | A fixed fee plus usage, or credits bought upfront | A plan with included credits and overage | You need a floor of predictable revenue and a cost per unit you must cover |

Basecamp is a working example of flat tiers: on December 5, 2026 its page listed Freelancer at $29 a month for up to 5 users, Pro at $79 for up to 10, Pro Plus at $99 for up to 15 and Pro Unlimited at $199 a month billed annually, each with “no per-user fees”. [Basecamp pricing](https://basecamp.com/pricing) Per-seat tools often bill only the seats in use: Slack, for example, bills active members and credits the unused time when a paid member becomes inactive. [Slack’s Fair Billing Policy](https://slack.com/help/articles/218915077-Slacks-Fair-Billing-Policy)

A free plan is not a sixth model. It sits on top of any of them, as the bottom tier.

## Price one customer list five ways

Here is a hypothetical scheduling SaaS with 40 paying accounts. The inputs are invented to show the method; replace them with your own list.

| Accounts | Seats each | Bookings a month each |
| --- | --- | --- |
| 24 small teams | 2 | 300 |
| 12 mid-size teams | 8 | 1,500 |
| 4 large teams | 30 | 6,000 |

That is 264 seats (48 + 96 + 120) and 49,200 bookings a month (7,200 + 18,000 + 24,000).

| Model and price | Small pays | Mid pays | Large pays | Monthly total |
| --- | --- | --- | --- | --- |
| Flat: $49 per account | $49 | $49 | $49 | $1,960 |
| Per seat: $8 a seat | $16 | $64 | $240 | $2,112 |
| Tiers: $19 up to 3 seats, $59 up to 10, $249 above | $19 | $59 | $249 | $2,160 |
| Usage: $0.04 a booking | $12 | $60 | $240 | $1,968 |

Check the totals: 40 × $49 = $1,960; 264 × $8 = $2,112; 24 × $19 + 12 × $59 + 4 × $249 = $456 + $708 + $996 = $2,160; 49,200 × $0.04 = $1,968.

The four totals sit within $200 of each other, so the total [MRR](/glossary/mrr) is not what you are choosing. Read the columns instead:

- **Flat rate** asks a two-person team for $49, three times what per seat would charge them, and asks a 30-person team for the same $49. You lose small teams at signup and leave money on the table with large ones. Flat works when your accounts look alike.
- **Per seat** and **usage** both make the large team pay 15 to 20 times what the small one pays, which matches how much more they get. The difference is predictability: seats change a few times a year, bookings change every month. If the large teams have a slow month, usage revenue falls with it.
- **Tiers** keep the spread of per seat with a price the buyer knows in advance. The cost is the step: an account that grows from 10 to 11 seats jumps from $59 to $249, so set the bands where real teams sit, not at round numbers.

Your [ARPU](/glossary/arpu) is the total divided by 40 in every row, between $49 and $54. Only the split behind it tells you whether the price fits.

## Volume or graduated tiers

Tiered prices per unit come in two kinds, and they bill the same customer differently. In **volume** pricing, every unit is charged at the price of the band the total falls in. In **graduated** pricing, each band’s units are charged at that band’s price and added up. [Stripe: tiered pricing](https://docs.stripe.com/subscriptions/pricing-models/tiered-pricing)

Take seats at $10 for seats 1 to 5, $8 for 6 to 20 and $6 from 21:

| Seats | Volume | Graduated |
| --- | --- | --- |
| 8 | 8 × $8 = $64 | 5 × $10 + 3 × $8 = $74 |
| 20 | 20 × $8 = $160 | 5 × $10 + 15 × $8 = $170 |
| 21 | 21 × $6 = $126 | $170 + $6 = $176 |
| 30 | 30 × $6 = $180 | 5 × $10 + 15 × $8 + 10 × $6 = $230 |

Under volume pricing, the customer who adds a 21st seat pays $34 less than with 20. Some buyers will notice and add a seat to get the lower price; that is fine if you meant it, and a leak if you didn’t. Graduated pricing never goes down when a customer grows.

## How to pick yours

1. **Name the unit of value.** What does a customer get more of when they get more out of your product: people working in it, things processed through it, or neither? That unit is your pricing metric.
2. **Price your real list.** Put your customers, or your best guess of the first fifty, in a sheet and run the four rows above. Look at your smallest and largest accounts, not the total.
3. **Check your costs per unit.** If each booking, message or AI call costs you money, a flat or per-seat price can lose money on your heaviest users. That is the case for usage or a hybrid with included credits; the [AI app usage cap example](/blog/ai-app-heavy-users-usage-cap) shows the same math on a $20 plan.
4. **Prefer what the buyer can predict.** Between two models that fit, choose the one whose invoice the customer can guess before it arrives. Surprise invoices show up later as [churn](/glossary/churn-rate).
5. **Decide monthly and annual separately.** The model is how you charge; the billing period is a different choice, covered in [annual vs monthly pricing](/blog/annual-discount-cash-versus-contribution). To test the numbers with your own retention, use the [Subscription Pricing calculator](/tools/subscription-pricing).

The model tells you what to charge for, not how much. Once it is chosen, [setting the price level](/blog/saas-pricing) starts from what one account costs you and what the product saves each type of customer, then puts three tiers between the two.

The model also shapes [lifetime value](/glossary/ltv): with per seat or usage, an account that grows pays more without a sales conversation; with flat rate, it only pays more if you sell it an upgrade.

## Changing model later

You can change, but existing customers notice every change. On Stripe, a new model means new Prices; keep current subscribers on the old ones until you decide what you promised them. [Raising the price for new customers only](/blog/stripe-new-price-existing-subscribers) walks through both paths. The [pricing steps in the course](/course/price) and its [plan mix chapter](/course/price/plan-mix) cover how to test a price once the model is set, and the [subscriptions questions](/questions/topic/subscriptions) and [bootstrapping questions](/questions/topic/bootstrapping) collect what other makers asked. Whichever model you pick, the payment provider takes its fee out of every price, and a flat 30¢ to 50¢ weighs most on plans under $10: [compare what Stripe and its alternatives charge](/blog/stripe-alternatives-saas-fees) on your own volume.

Bring your customer list to the chat: the mentor below built Basecamp on pricing with no per-user fees, and will push you on whether your customers really differ enough to need anything else.
