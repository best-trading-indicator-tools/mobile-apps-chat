---
title: "Stripe Alternatives for SaaS: What $10K a Month Costs"
summary: "The main Stripe alternatives for SaaS are merchants of record like Paddle, Polar and Dodo: they file sales tax and VAT for you, at $590 to $920 a month on $10K."
date: '2026-12-08'
updated: '2026-12-11'
keyword: stripe alternatives
audience: SaaS makers
topic: Payment providers
section: subscriptions
guideNote: "Use this before you pick or switch a payment provider for a SaaS, for example because Lemon Squeezy stops processing payments on March 31, 2027. Price each option on your own volume, then decide whether you want to file sales tax and VAT yourself."
imageAlt: "Bar chart of monthly fees on $10,000 of $20 subscriptions with 40% non-US cards: Stripe with Billing $570, Creem $590, Polar Pro $660, Dodo Payments $710, Paddle $750, Stripe Managed Payments $920; Stripe alone leaves tax filing to the seller."
imageCaption: "A hypothetical SaaS at $10,000 a month. Every option but plain Stripe is a merchant of record that files the tax for you. Rates from each provider's pricing page on December 7, 2026; drawn by Sauce."
related: [stripe-coupon-duration, stripe-upgrade-proration]
mentors: [marc-louvion]
cta: Choose your payment provider
prompt: "I run a SaaS and I’m choosing a payment provider. I’ll paste my monthly revenue, my plan prices, how many payments a month, the share of customers outside my country, and where I’m registered for sales tax or VAT. Help me compare Stripe with a merchant of record such as Paddle, Polar or Stripe Managed Payments on my own numbers, and tell me what a switch would break."
faq:
  - question: "What is the cheapest Stripe alternative for SaaS?"
    answer: "On $10,000 a month of $20 subscriptions with 40% of cards from outside the US, Creem's listed 3.9% + 40¢ came to $590 a month and Polar's Pro plan to $660, the lowest of the merchants of record compared here. Plain Stripe with Billing came to $570, but then you register for and file sales tax and VAT yourself."
  - question: "What is a merchant of record?"
    answer: "A merchant of record is the company that legally sells your product to the customer. It charges the card, calculates and collects sales tax and VAT, files and pays it, and handles refunds and chargebacks, then pays you what is left. Paddle, Polar, Dodo Payments, Creem, Lemon Squeezy and Stripe Managed Payments work this way; plain Stripe does not."
  - question: "What replaces Lemon Squeezy?"
    answer: "Lemon Squeezy stops processing payments, renewals included, on March 31, 2027, and points eligible stores to Stripe Managed Payments, with a 1.5% promotional fee through December 1, 2027 for those who migrate. Stores that are not eligible must move to another provider; Lemon Squeezy recommends starting by mid-January 2027."
---

**Stripe alternatives** for a SaaS fall into two groups. A few are other payment processors, like Stripe itself: they charge the card and leave the rest to you. Most of the ones makers ask about are **merchants of record**: Paddle, Polar, Dodo Payments, Creem, Lemon Squeezy and now Stripe's own Managed Payments. A merchant of record sells your product to the customer in its own name, so it also calculates, collects, files and pays sales tax and VAT, and takes the chargebacks. You pay for that in a higher fee.

So the real choice is not Stripe or not Stripe. It is: do you want to handle tax yourself for a lower fee, or pay a few points more for someone else to do it? This guide prices that on one worked example.

## Why so many makers are searching now

Lemon Squeezy, a merchant of record that Stripe bought in 2024, stopped taking new sign-ups on November 16, 2026 and **stops processing transactions, subscription renewals included, on March 31, 2027**. It points eligible stores to Stripe Managed Payments, with a promotional fee of 1.5% through December 1, 2027 for those who migrate; stores that aren't eligible must move to another provider. It recommends starting the move by mid-January 2027. [Lemon Squeezy migration guide](https://docs.lemonsqueezy.com/migration)

If you sell license keys, check where they go: Managed Payments is built around Stripe Checkout and Payment Links, and subscriptions created outside them aren't supported. [Stripe: Managed Payments docs](https://docs.stripe.com/payments/managed-payments)

## What each one charges

The listed rates on December 7, 2026, for US cards. Each provider adds extras for some payments; the ones that matter for a SaaS are in the last column.

| Provider | Type | Fee per payment | Extras that apply to a SaaS |
| --- | --- | ---: | --- |
| [Stripe](https://stripe.com/pricing) | Processor | 2.9% + 30¢ | +1.5% international cards, +1% if currency is converted; [Billing](https://stripe.com/billing/pricing) 0.7% of subscription volume; [Tax](https://stripe.com/tax/pricing) 0.5% where you are registered |
| [Stripe Managed Payments](https://stripe.com/managed-payments) | Merchant of record | Stripe's fees + 3.5% | Billing charged separately |
| [Paddle](https://www.paddle.com/pricing) | Merchant of record | 5% + 50¢ | Bespoke pricing on request under $10 |
| [Polar](https://polar.sh/docs/merchant-of-record/fees) | Merchant of record | 5% + 50¢ free; 3.8% + 40¢ at $20/month | +1.5% non-US cards; $15 per dispute |
| [Dodo Payments](https://dodopayments.com/pricing) | Merchant of record | 4% + 40¢ | +1.5% non-US; +0.5% subscriptions |
| [Creem](https://www.creem.io/pricing) | Merchant of record | 3.9% + 40¢ | Says no international card fee |

Polar's larger plans go lower (3.6% + 35¢ at $100 a month, 3.4% + 30¢ at $400), and organizations created before May 27, 2026 keep an older 4% + 40¢ rate plus 0.5% on subscriptions.

## Price them on $10,000 a month

Take a hypothetical SaaS with **500 subscribers on a $20 monthly plan**: $10,000 of [MRR](/glossary/mrr), 500 payments a month, and 200 of those customers (40%, so $4,000 of volume) paying with cards issued outside the US. Everyone pays in dollars, so no currency conversion.

Plain Stripe: 2.9% of $10,000 is $290, plus 30¢ × 500 = $150, plus 1.5% of the $4,000 international volume = $60. That is $500 for the cards. Billing adds 0.7% of $10,000 = $70. Total **$570**, before Stripe Tax, which charges 0.5% only in the places where you register.

| Option | Monthly fees | Share of revenue | Per year |
| --- | ---: | ---: | ---: |
| Stripe + Billing (tax is yours) | $570 | 5.7% | $6,840 |
| Creem | $590 | 5.9% | $7,080 |
| Polar Pro ($20 plan included) | $660 | 6.6% | $7,920 |
| Dodo Payments | $710 | 7.1% | $8,520 |
| Stripe Managed Payments, Lemon Squeezy promo rate | $720 | 7.2% | $8,640 |
| Paddle | $750 | 7.5% | $9,000 |
| Polar Starter (free plan) | $810 | 8.1% | $9,720 |
| Stripe Managed Payments | $920 | 9.2% | $11,040 |

The arithmetic for the others: Creem 3.9% × $10,000 + 40¢ × 500 = $390 + $200. Polar Pro $380 + $200 + $60 international + the $20 plan. Dodo $400 + $200 + $60 international + 0.5% × $10,000 = $50 for subscriptions. Paddle $500 + $250. Managed Payments adds 3.5% × $10,000 = $350 to Stripe's $570, or $150 at the 1.5% promo.

So the gap between doing tax yourself and handing it off ranges from **$20 a month** (Creem) to **$350** (Managed Payments at full price). That gap is the price of not registering, collecting and filing sales tax and VAT in every place you owe it, and of not fighting chargebacks yourself.

## Small prices change the order

The flat part of each fee hurts a cheap plan. On a single $5 payment from a US card:

- Stripe + Billing: 2.9% + 30¢ + 0.7% = 48¢, or 9.6%
- Creem: 3.9% + 40¢ = 60¢, or 11.9%
- Paddle: 5% + 50¢ = 75¢, or 15%

If your plans are under $10, ask Paddle for its bespoke pricing first, and consider an annual plan: one $50 payment carries the flat fee once instead of twelve times. If you're still choosing the plans themselves, start with [SaaS pricing models](/blog/saas-pricing-models).

## What a switch breaks

Switching provider is not a settings change. Before you move, list what lives in the old one:

- **Saved cards.** Customers may have to enter their card again; the ones who don't will fail at the next renewal and become [involuntary churn](/glossary/involuntary-churn). Ask both providers whether they can transfer card data, and plan an email for those who must re-enter it.
- **Renewal dates and mid-cycle changes.** Upgrades, downgrades and [proration](/glossary/proration) follow each provider's own rules. Recreate your plans and check one upgrade end to end.
- **Coupons.** A forever or repeating discount has to be recreated on the new side, or you change the price you promised. [How each Stripe coupon duration behaves](/blog/stripe-coupon-duration) is the list to check.
- **Webhooks and access.** Your app grants and removes access from payment events. Every [webhook](/glossary/webhook) you listen to has a different name and payload elsewhere, including the [past-due](/glossary/past-due) state.
- **License keys and files**, if you sell them: they do not move by themselves.

## Which one to pick

- **Stay on Stripe** if you sell mostly where you already handle sales tax and VAT yourself, or you will do it with Stripe Tax and your accountant: it is the cheapest and the most flexible.
- **Pick a merchant of record** if you sell to consumers in many countries and don't want to register and file in each of them. At $10,000 a month the cheapest listed rates cost $20 to $90 more than Stripe; check payout fees, refunds and dispute fees too, since they aren't in the headline rate.
- **Down to Paddle or Stripe:** [the plan price at which Paddle becomes the cheaper one](/blog/paddle-vs-stripe-saas) depends on your share of foreign cards; with 40% of them, Stripe stays cheaper at every price.
- **Coming from Lemon Squeezy:** Managed Payments at 1.5% costs $150 a month more than plain Stripe on this example until December 1, 2027, then $350. Compare that with the cheapest merchant of record that supports what you sell before the mid-January start date.

Other makers' billing questions are collected in the [subscriptions questions](/questions/topic/subscriptions) and the [bootstrapping questions](/questions/topic/bootstrapping), and the [pricing steps in the course](/course/price) cover the price itself.

Bring your monthly revenue, payment count, share of non-US customers and where you're registered for tax to [Marc Louvion’s AI mentor to choose a provider](/chat/marc-louvion). Use totals, not customer names.
