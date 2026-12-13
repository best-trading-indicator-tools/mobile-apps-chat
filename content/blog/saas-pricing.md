---
title: "SaaS Pricing: How to Set Your First Price"
summary: "Set SaaS pricing between two numbers: the floor is what one account costs you after payment fees, the ceiling is what your product saves the customer each month; start near a tenth of that value, in three tiers about 2.5 times apart."
date: '2026-12-14'
keyword: saas pricing
audience: SaaS makers
topic: Setting the price level
section: subscriptions
guideNote: "Use this when you know how you will charge but not how much: before a first launch, or when your one plan feels too cheap for big customers and too dear for small ones. Work out your floor and each customer's value before you look at competitors."
imageAlt: "Log-scale bar chart of one hypothetical invoice-reminder SaaS. For three customer types, a tall bar shows the monthly value of time saved ($120, $360 and $1,000) and a short bar inside it shows the price ($15, $39 and $99); a dashed line near the bottom marks the cost floor of about $3 an account."
imageCaption: "A hypothetical price ladder. Each tier sits near a tenth of what that customer saves, far above the cost floor."
related: [saas-pricing-models, annual-discount-cash-versus-contribution]
mentors: [jon-yongfook, jason-fried]
cta: Set the price for your SaaS
prompt: "I’m setting the price for my SaaS. I’ll paste what one account costs me each month, who my customers are, how much time or money the product saves each type of customer, and what they use today instead. Help me find my floor and ceiling, propose three tiers with limits in my customers’ own unit, and tell me what to test first."
faq:
  - question: "How much should I charge for my SaaS?"
    answer: "Charge between your floor (what one account costs you each month, payment fees included) and the value the product creates for that customer each month. A common starting point is around a tenth of that value: a freelancer who saves $120 of time a month can be asked about $15, an agency that saves $1,000 about $99. Then test it on new signups."
  - question: "How many pricing tiers should a SaaS have?"
    answer: "Three is the usual start: one per real type of customer, each limit set in a unit the customer counts, such as invoices, seats or credits. Bannerbear's tiers are $49, $149 and $299 a month and Basecamp's paid plans start at $29 and $79, so each step is about two to three times the one below."
  - question: "Is a cheap SaaS price safer at launch?"
    answer: "Not on the numbers. Stripe's US card fee plus Billing is 3.6% + 30¢ a payment, so with $2 a month of hosting and support a $9 plan loses 29% of its price before anything else, against under 10% at $39. A low price also has to win many more customers to reach the same MRR."
---

**SaaS pricing** is two decisions. The [pricing model](/blog/saas-pricing-models) is what you charge for: a flat fee, seats, tiers or usage. This guide is the other one: how much. Most guides list strategies (cost-plus, competitor-based, value-based) and stop. Here is the order that turns them into a number: find your floor, find each customer’s ceiling, put three tiers between them, then test.

## 1. The floor: what one account costs you

Start with what an account costs you every month, because no price below it works at any volume.

Payment fees come first. Stripe lists 2.9% + 30¢ per successful domestic card payment in the US, and Stripe Billing adds 0.7% of subscription volume: 3.6% + 30¢ on every monthly charge. [Stripe pricing](https://stripe.com/pricing) Add your hosting, email, AI calls and support time per account. In the hypothetical example in this guide, an invoice-reminder tool for freelancers and agencies, that comes to $2 a month.

| Monthly price | Fees (3.6% + 30¢) | Other costs | What one account costs | Share of the price |
| --- | --- | --- | --- | --- |
| $9 | $0.62 | $2.00 | $2.62 | 29% |
| $19 | $0.98 | $2.00 | $2.98 | 16% |
| $39 | $1.70 | $2.00 | $3.70 | 9% |

Check: 0.036 × 9 + 0.30 = $0.62; 0.036 × 19 + 0.30 = $0.98; 0.036 × 39 + 0.30 = $1.70. Then 2.62 ÷ 9 = 29%, 2.98 ÷ 19 = 16%, 3.70 ÷ 39 = 9%.

The fixed 30¢ and the fixed $2 weigh most on small prices. What is left is your [contribution margin](/glossary/contribution-margin) per account: $6.38 at $9 and $35.30 at $39. The $39 price is 4.3 times the $9 one, but it keeps 5.5 times as much per account (35.30 ÷ 6.38 = 5.53). Other processors charge differently; [compare Stripe and its alternatives](/blog/stripe-alternatives-saas-fees) on your own volume.

## 2. The ceiling: what the product is worth to each customer

The ceiling is the money or time your product saves or earns the customer each month. Count it per type of customer, because it is rarely the same for all of them. In the example (all inputs invented to show the method):

| Customer type | Invoices a month | Hours chasing late payments | Value per hour | Monthly value |
| --- | --- | --- | --- | --- |
| Solo freelancer | 10 | 2 | $60 | $120 |
| Small studio | 40 | 6 | $60 | $360 |
| Agency | 150 | 20 | $50 | $1,000 |

Nobody pays the full ceiling: they would gain nothing from buying. A practical starting point is about a tenth of it, which leaves the customer an obvious win. That ratio is a judgment, not a law; move it up when the value is easy to prove (money recovered, hours logged) and down when the customer has to trust you.

Then look at what they use today instead: a spreadsheet, an assistant, a competitor. A price far above their current workaround needs a reason on the page; a price far below it can read as a toy.

## 3. Three tiers between floor and ceiling

Put one tier on each customer type, and set its limit in the unit the customer counts, not in features:

| Tier | Limit | Price | Share of that customer’s value |
| --- | --- | --- | --- |
| Solo | up to 15 invoices a month | $15 | 15 ÷ 120 = 12.5% |
| Studio | up to 60 invoices a month | $39 | 39 ÷ 360 = 10.8% |
| Agency | up to 250 invoices a month | $99 | 99 ÷ 1,000 = 9.9% |

Each step is about 2.5 times the one below (39 ÷ 15 = 2.6; 99 ÷ 39 = 2.5). Real SaaS ladders sit in the same range. Bannerbear, Jon Yongfook’s image and video API, lists Automate at $49 a month for 1,000 API credits, Scale at $149 for 10,000 and Enterprise at $299 for 50,000: steps of 3.0 and 2.0. [Bannerbear pricing](https://www.bannerbear.com/pricing/) Basecamp lists Freelancer at $29 a month for up to 5 users and Pro at $79 for up to 10, a step of 2.7, then Pro Plus at $99 and Pro Unlimited at $199 billed annually. [Basecamp pricing](https://basecamp.com/pricing) (Both pages checked December 13, 2026.)

Now compare the ladder with one simple plan. Take 100 hypothetical paying customers: 60 solo, 30 studios, 10 agencies.

- **Three tiers:** 60 × $15 + 30 × $39 + 10 × $99 = $900 + $1,170 + $990 = **$3,060** [MRR](/glossary/mrr), an [ARPU](/glossary/arpu) of $30.60.
- **One $19 plan:** 100 × $19 = **$1,900**.

To match the ladder, the single plan would need (3,060 − 1,900) ÷ 19 = 61.1, so 62 more paying customers: 62% more signups that pay, from the same traffic. The agencies explain most of the gap: they pay $99 instead of $19 for a product worth $1,000 a month to them.

## 4. Put it on a pricing page

The page has to make the choice obvious in a few seconds:

- **Name each tier after the customer**, not after metals or gems, and say who it is for.
- **Show the limit in their unit**: “up to 60 invoices a month”, and what happens above it (upgrade prompt, overage price or a hard stop).
- **Mark one tier as the default**, the one most of your customers should pick.
- **Offer annual billing** with a discount you have costed: [annual vs monthly pricing](/blog/annual-discount-cash-versus-contribution) shows what the [annual plan discount](/glossary/annual-plan-discount) costs you and what it brings forward.
- **Keep one plan you can live without** (a free tier or a trial). A free plan is a choice of bottom tier, not a pricing model, and it carries the account cost from step 1 with no revenue.

Subscriptions are still the default for a SaaS that delivers value every month. On November 30, 2026, Jon Yongfook called the run of free and one-time-payment indie SaaS launches “troubling”, while saying he understood why, and said his next two products would charge a monthly subscription. [Jon Yongfook on X](https://x.com/yongfook/status/2127332425881866344)

## 5. Test it, and raise it for new customers first

Your first price is a guess with a floor under it. Test it on new signups only: run each price for a fixed period, then compare paid conversions per 100 trials and the first months of [churn](/glossary/churn-rate) by signup cohort, not overall. The [testing price chapter](/course/price/testing-price) of the [pricing course](/course/price) covers how long to run a test and what not to conclude from it, and [what you keep](/course/price/what-you-keep) works through fees and margin.

When the evidence says raise it, change the price for new customers and decide separately what you promised existing ones: [raising a Stripe price for new customers only](/blog/stripe-new-price-existing-subscribers) walks through both paths. To model the ladder with your own retention, use the [Subscription Pricing calculator](/tools/subscription-pricing). Other founders’ pricing questions are in the [subscriptions questions](/questions/topic/subscriptions) and the [bootstrapping questions](/questions/topic/bootstrapping).

Bring your floor, your customer types and what each one saves to the chat: Jon Yongfook’s AI mentor prices Bannerbear in credit tiers, and Jason Fried’s prices Basecamp with no per-user fees. They will push on whether your tiers match real customers.
