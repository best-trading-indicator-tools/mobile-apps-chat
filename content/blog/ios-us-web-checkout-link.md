---
title: "Should your iOS app link US users to a web checkout?"
summary: "Apple’s guidelines now let US storefront apps link to other ways to pay. Whether it pays depends on how many buyers you keep: on a hypothetical $9.99 plan, web checkout nets $9.40 against $8.49, so it must keep about 90% of your in-app buyers to come out ahead."
date: '2026-11-28'
audience: App makers
topic: Web checkout links
section: app-review
guideNote: "Use this before adding a web checkout button to a US iOS paywall. Check what Apple’s guidelines allow, work out the break-even share of buyers and test the link next to in-app purchase."
imageAlt: "Net revenue per 1,000 US paywall views on a hypothetical $9.99 plan: in-app purchase $424.50 from 50 buyers; web checkout $376.00 with 40 buyers and $432.40 with 46; break-even at about 45 web buyers."
imageCaption: "A hypothetical $9.99 monthly plan. The web keeps more of each sale, so the question is how many buyers make it through."
related: [app-store-introductory-offer-type, stripe-checkout-session-timeout-retry]
mentors: [jake-mor]
cta: Decide whether to add a web checkout link
prompt: "My iOS app sells a subscription with in-app purchase and has US users. I’ll add the plan price, my App Store commission rate, paywall views and purchases for the US storefront, and how I would take payment on the web. Help me work out the break-even share of buyers and design a test of a web checkout link next to in-app purchase."
---

Only if the link keeps enough of your buyers. Apple’s App Review Guidelines say the rule against buttons, external links and other calls to action that point to other ways of paying doesn’t apply to the **United States storefront**, and that US apps don’t need an entitlement to include them. In every other storefront the rule still applies, apart from specific regions where Apple grants link entitlements. [Apple’s App Review Guidelines, 3.1.1(a) and 3.1.3](https://developer.apple.com/app-store/review/guidelines/)

## Know what changes for each sale

With in-app purchase, Apple takes its commission. Members of the App Store Small Business Program, developers with up to $1 million in proceeds the prior calendar year, pay 15%. [Apple’s Small Business Program](https://developer.apple.com/app-store/small-business-program/) On the web, a card processor such as Stripe charges 2.9% + 30¢ per successful US card payment. [Stripe’s pricing](https://stripe.com/pricing)

On a hypothetical $9.99 monthly plan:

- **In-app purchase at 15%:** $9.99 − $1.50 = **$8.49**.
- **Web checkout:** $9.99 − ($0.29 + $0.30) = **$9.40**.

The web keeps $0.91 more per sale. But the buyer leaves your app, opens a browser, types or autofills a card and comes back. Some won’t finish. You also take on what Apple handled: sales tax, refunds, cancellations and restoring access on a new device.

## Find the break-even share of buyers

Suppose 1,000 US paywall views turn into 50 in-app purchases.

| Path | Buyers per 1,000 views | Net per sale | Net revenue |
| --- | ---: | ---: | ---: |
| In-app purchase | 50 | $8.49 | **$424.50** |
| Web checkout, 40 buyers | 40 | $9.40 | $376.00 |
| Web checkout, 46 buyers | 46 | $9.40 | $432.40 |

The break-even point is $424.50 ÷ $9.40 ≈ **45.2 buyers**, or about 90% of the in-app buyers. Lose more than 1 in 10 on the way to the browser and the web link earns less, before any tax or support cost. If you pay Apple’s standard 30% instead, the in-app net drops to $6.99, and the web needs only about 74% of your buyers.

## Test the link next to in-app purchase

Keep in-app purchase and add the web link as a second option, for US users only. Compare net revenue per paywall view for two or three weeks, not the number of buyers. Make sure the person who pays on the web is signed in to the same account in the app, so their purchase unlocks it without a support email. If they bounce between the browser and your checkout, [a short checkout session can expire before they come back](/blog/stripe-checkout-session-timeout-retry).

Offer changes still matter more than where people pay: [compare your introductory offer by paywall view](/blog/app-store-introductory-offer-type) before you split the paywall.

Bring your US paywall views, purchases and commission rate to [Jake Mor’s AI mentor to design the web checkout test](/chat/jake-mor). Use counts, not user IDs.
