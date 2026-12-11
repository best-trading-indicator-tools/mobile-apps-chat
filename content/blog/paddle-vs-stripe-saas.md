---
title: "Paddle vs Stripe for SaaS: Fees, Tax and Who Wins"
summary: "Paddle vs Stripe: on $10K a month of $20 plans Stripe costs $130 less but leaves tax filing to you; Paddle wins above $34 when nearly all buyers are abroad."
date: '2026-12-12'
keyword: paddle vs stripe
audience: SaaS makers
topic: Payment providers
section: subscriptions
guideNote: "Use this when you have narrowed the payment choice to Paddle or Stripe for a SaaS. Price both on your own plan price and share of foreign customers, then decide whether the difference pays for filing sales tax and VAT yourself."
imageAlt: "Chart of the fee per payment for Paddle and for Stripe with Billing and Tax at plan prices from $10 to $100: with 40% foreign cards Stripe stays cheaper at every price, with all cards foreign the lines cross at $33."
imageCaption: "Fee per payment for a US-based SaaS, using each provider's listed rates (Paddle checked December 11, 2026; Stripe December 7 and 11). Plain Stripe leaves registering and filing tax to you. Drawn by Sauce."
related: [stripe-alternatives-saas-fees, saas-pricing-models]
mentors: [marc-louvion]
cta: Decide between Paddle and Stripe
prompt: "I run a SaaS and I’m deciding between Paddle and Stripe. I’ll paste my plan prices, monthly payments, the share of customers outside my country, whether they pay in another currency, and where I’m registered for sales tax or VAT. Work out the fee gap on my numbers and tell me whether it covers doing tax myself."
faq:
  - question: "Is Paddle more expensive than Stripe?"
    answer: "Usually yes on the headline rate: Paddle lists 5% + 50¢ per checkout transaction, Stripe 2.9% + 30¢ for US cards. On $10,000 a month of $20 plans with 40% foreign cards, Paddle comes to $750 and Stripe with Billing and Tax to $620. But Stripe adds 1.5% for international cards, so when nearly all buyers are abroad and the plan is above about $34, Paddle's fee is lower."
  - question: "Does Stripe file sales tax for you?"
    answer: "Stripe Tax calculates and collects tax for 0.5% of each transaction where you are registered, but you register and file yourself or with a partner. Stripe's Tax Complete plan adds registrations and filings for a monthly fee. Paddle, as merchant of record, collects tax and submits the returns itself."
  - question: "Can I move from Paddle to Stripe later?"
    answer: "Paddle says there is no lock-in period and your data can be migrated to another provider. Plan for saved cards, renewal dates, coupons and webhooks, which all have to be recreated or moved, and for the tax registrations you will need once Paddle no longer sells in your place."
---

**Paddle vs Stripe** is not a comparison of two payment processors. Stripe charges your customer's card for you. Paddle **sells your product** to the customer as the merchant of record: it charges the card, collects sales tax and VAT, files and pays it, handles chargebacks and answers billing questions, then pays you the rest. That is why Paddle's fee is higher, and why the right question is whether the difference pays for doing those jobs yourself.

This guide prices both on one SaaS, then shows the two cases where the usual answer flips. If you're still choosing among more providers (Polar, Dodo, Creem, Stripe's own Managed Payments, or leaving Lemon Squeezy), start with [the full comparison of Stripe alternatives](/blog/stripe-alternatives-saas-fees).

## What each one charges

| | Paddle | Stripe |
| --- | --- | --- |
| Card fee | 5% + 50¢ per checkout transaction | 2.9% + 30¢ for US cards |
| Foreign cards | Included | +1.5%, and +1% if the currency is converted |
| Subscriptions | Included | [Billing](https://stripe.com/billing/pricing): 0.7% of billed volume |
| Sales tax and VAT | Collected, filed and paid by Paddle | [Stripe Tax](https://stripe.com/tax/pricing): 0.5% per transaction where you're registered; you file, or pay for Tax Complete |
| Chargebacks, buyer support | Included | Yours, with a fee per dispute |
| Cheap plans | Custom pricing on request under $10 | Same rate |

Paddle's rates are from [its pricing page](https://www.paddle.com/pricing) on December 11, 2026, which also says there is no monthly fee and no lock-in period. Stripe's US card rates are [its pricing page](https://stripe.com/pricing) on December 7; Billing and Tax rates were checked again on December 11. Stripe's rates depend on where your account is: an account in France lists 1.5% + €0.25 for standard European cards and 3.15% + €0.25 for international ones, plus 2% when currency is converted.

## The gap on $10,000 a month

Take a hypothetical US-based SaaS with **500 customers on a $20 monthly plan**: $10,000 of [MRR](/glossary/mrr), 500 payments a month, 200 of them (40%, so $4,000) on cards issued outside the US, all paying in dollars. Assume you're registered wherever you owe tax, so Stripe Tax applies to all of it.

- **Paddle:** 5% × $10,000 = $500, plus 50¢ × 500 = $250. Total **$750**.
- **Stripe:** 2.9% × $10,000 = $290, plus 30¢ × 500 = $150, plus 1.5% × $4,000 = $60 for the foreign cards, plus Billing 0.7% × $10,000 = $70, plus Tax 0.5% × $10,000 = $50. Total **$620**.

Stripe is **$130 a month cheaper, $1,560 a year**. Per payment, that is $1.50 against $1.24.

The $130 is your budget for everything Paddle would have done: registering in each place you owe tax, filing the returns on time, fighting disputes and answering billing emails. Stripe's own Tax Complete plan, which adds registrations and filings, starts at €80 a month on a one-year contract on its European pricing page: at this size, most of the gap. If you sell only where you already file, or below the thresholds that make you register, the gap is $180 (no Stripe Tax) and Stripe is the clear choice.

## When Paddle is the cheaper one

Stripe's foreign-card surcharge is a percentage, and Paddle's flat 50¢ weighs less as the price rises. Put both on one payment of price P with a share *i* of foreign cards:

- Paddle: 5% × P + 50¢
- Stripe with Billing and Tax: (4.1% + 1.5% × *i*) × P + 30¢

Paddle wins when (1.5% × *i* − 0.9%) × P is more than 20¢. With 40% foreign cards that never happens: Stripe stays cheaper at every price. With 60% it is a tie on the percentage, so Stripe still wins by the 20¢. With **80% foreign cards Paddle wins above $67**, and with **all cards foreign, above $33**.

| Plan price | Foreign cards | Paddle | Stripe + Billing + Tax | Cheaper |
| ---: | ---: | ---: | ---: | --- |
| $20 | 40% | $1.50 | $1.24 | Stripe by 26¢ |
| $49 | 40% | $2.95 | $2.60 | Stripe by 35¢ |
| $49 | 80% | $2.95 | $2.90 | Stripe by 5¢ |
| $100 | 100% | $5.50 | $5.90 | Paddle by 40¢ |
| $100 | 100%, converted | $5.50 | $6.90 | Paddle by $1.40 |

The last line matters if you charge foreign customers in their own currency: Stripe's extra 1% for conversion pushes it above Paddle even sooner. A non-US founder selling mostly to Americans is the mirror case, so redo the arithmetic with your own account's rates.

## What the fee does not show

- **Who sells to the customer.** With Paddle, the receipt and the card statement name Paddle, and Paddle sets the checkout rules. Some B2B buyers ask for an invoice from your company; check that Paddle's invoices work for your largest customers.
- **Tax work you keep with Stripe.** In the EU, a seller can register in one country through the [VAT One Stop Shop](https://vat-one-stop-shop.ec.europa.eu/index_en) and declare VAT on services to consumers in every member state there; an EU-based seller under the €10,000 EU-wide threshold may charge its home VAT instead. US states each set their own rules. Someone has to track this every quarter.
- **Failed renewals.** Both retry failed cards, but the emails, the [past-due](/glossary/past-due) rules and the access your app grants come from different events. A missed [webhook](/glossary/webhook) turns into [involuntary churn](/glossary/involuntary-churn) either way.
- **Switching later.** Saved cards, renewal dates, [proration](/glossary/proration) and coupons all have to move or be recreated, so the provider you start with tends to stay. Paddle says your data can be migrated; leaving it means holding your own tax registrations from that day.

## Which one to pick

- **Pick Stripe** if most customers are in your own country or region, your plans are under about $35, or you already file sales tax or VAT. On $10,000 a month you keep $130 to $180 more.
- **Pick Paddle** if most customers are abroad and your plans cost more than the break-even price above, or if you sell to consumers in many countries and don't want to register and file anywhere. At $10,000 a month, $130 rarely pays for an accountant who files in several countries.
- **Recheck at each milestone.** Paddle offers custom pricing for high volume; Stripe's Billing and Tax have monthly plans. Price both again at $50,000 a month.

Other founders' billing questions are in the [subscriptions questions](/questions/topic/subscriptions) and the [bootstrapping questions](/questions/topic/bootstrapping), and the [pricing steps in the course](/course/price) cover the price itself; [SaaS pricing models](/blog/saas-pricing-models) helps if the plan price is still open.

Bring your plan prices, payments a month, share of foreign customers and where you're registered for tax to [Marc Louvion’s AI mentor to decide between Paddle and Stripe](/chat/marc-louvion). Use totals, not customer names.
