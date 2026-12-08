---
title: "Mobile App Monetization Strategies: Ads, Subs or Both"
summary: "The main mobile app monetization strategies are subscriptions, ads, one-time purchases and a hybrid of ads for free users plus a subscription; for 10,000 active users, a subscription beats ads only while each user's monthly ad views times eCPM stay under what the subscription nets per user, $8.85 eCPM at 16 views a month in the worked example."
date: '2026-12-09'
keyword: app monetization
audience: App makers
topic: Monetization models
section: subscriptions
guideNote: "Use this before you choose how a mobile app will make money, or when you wonder whether to add ads to a subscription app. Put your own active users, ad views, eCPM, conversion and price into the two per-user formulas, then pick the model that nets more per active user."
imageAlt: "Bar chart of net monthly revenue from 10,000 active users in a hypothetical app: ads only $1,280, subscription only $1,416, hybrid with ads for non-subscribers $2,645, and the hybrid at $2,475 if ads cut subscribers from 4% to 3.5%."
imageCaption: "A hypothetical app with 10,000 monthly active users. The subscription is netted after Apple's 15% Small Business Program commission; the ad figure is what AdMob would report as earnings. Drawn by Sauce."
related: [free-trials-no-paid-subscribers, ios-us-web-checkout-link]
mentors: [adapty-subscriptions, adam-lyttle]
cta: Choose how your app makes money
prompt: "I’m choosing how my mobile app makes money. I’ll paste my monthly active users, how many times a month an average user opens it, my ad eCPM if I run ads, my trial-to-paid or purchase conversion, my price and plan length, and whether I’m in Apple’s Small Business Program. Help me compare ads, a subscription, a one-time unlock and a hybrid on my own numbers, and tell me what to test first."
faq:
  - question: "What is the best way to monetize a mobile app?"
    answer: "It depends on how often people use the app and how much the result is worth to them. Compare two per-user numbers: monthly ad views times eCPM divided by 1,000, and subscriber share times monthly price times what the store leaves you. Apps used daily for a long time can earn well from ads; apps that deliver a clear result tend to net more from a subscription. Many apps run both."
  - question: "How much does Apple take from a subscription?"
    answer: "Apple pays you 70% of each billing cycle in a subscriber's first year and 85% after one year of paid service. Developers in the App Store Small Business Program, for those with up to $1 million in proceeds in the prior calendar year, receive 85% from the start."
  - question: "Should a subscription app also show ads?"
    answer: "Only to people who don't pay, and only if the ads don't push away more subscribers than they earn. In the worked example, ads for non-subscribers added $1,229 a month, and the hybrid still beat a subscription alone even when ads cut subscribers from 4% to 3.5% of active users. Measure the subscriber share before and after, not just ad earnings."
  - question: "What is eCPM in app ads?"
    answer: "eCPM is the revenue you earn per 1,000 ad impressions. Google AdMob calculates it as total earnings divided by impressions, times 1,000. Multiply it by an average user's monthly ad views and divide by 1,000 to get ad revenue per active user."
---

**Mobile app monetization** comes down to four strategies: a **subscription**, **ads**, **one-time purchases** (a paid unlock or consumables), and a **hybrid** that shows ads to free users and sells a subscription that removes them. Lists of "12 ways to monetize your app" add sponsorships, data and merchandise, but a small app almost always picks from these four.

The useful question is not which model is best in general. It is which one nets more **per active user** in your app. This guide gives the two formulas and runs them on one example.

## The four strategies and when each fits

| Strategy | You earn from | Fits when | Watch out for |
| --- | --- | --- | --- |
| Subscription | A small share of users, every month or year | The app delivers a result people want again: progress, savings, content, a tool they use for work | Few users pay; a trial that doesn't show the result converts poorly |
| Ads | Every user, per impression | People open the app often and for a long time, and most would never pay | Low revenue per user; ads in the wrong place drive people away |
| One-time purchase | New users who buy once | A single job done well, a pro unlock, or consumables such as credits | Revenue stops when new installs stop |
| Hybrid | Ads from free users, a subscription from payers | A large free audience and a paid tier worth having | Ads can lower the subscription conversion |

One thing changes the numbers on iOS: **the store fee**. Apple pays you 70% of each subscription billing cycle during a subscriber's first year and 85% after a year of paid service. [Apple: auto-renewable subscriptions](https://developer.apple.com/app-store/subscriptions/) Members of the [Small Business Program](/glossary/small-business-program), developers with up to $1 million in proceeds in the prior calendar year, pay a 15% commission on paid apps and in-app purchases and receive 85% of a subscription from the first payment. [Apple: App Store Small Business Program](https://developer.apple.com/app-store/small-business-program/) Google Play charges 15% on auto-renewing subscriptions; in the US it is listed since June 30, 2026 as a 10% service fee plus a 5% billing fee. [Google Play Console Help: service fees](https://support.google.com/googleplay/android-developer/answer/112622) The [App Store fees](/glossary/app-store-fees) entry keeps the details. Ad networks pay you after their own cut, so an ad figure in your AdMob report is already net.

## The two numbers to compare

**Ad revenue per active user a month** = ad impressions per user a month × [eCPM](/glossary/cpm) ÷ 1,000.

Google AdMob defines eCPM as total earnings divided by impressions, times 1,000: what you earn per thousand impressions. [AdMob glossary](https://support.google.com/admob/table/16327896?hl=en)

**Subscription revenue per active user a month** = share of active users who subscribe × monthly price × what the store leaves you.

For an annual plan, the monthly price is the yearly price ÷ 12. Both formulas give a figure per active user, like [ARPU](/glossary/arpu), so you can compare them directly.

## A worked example: 10,000 active users

A hypothetical habit app has **10,000 monthly active users**. The inputs below are illustrative; replace them with your own.

- **Ads only.** An average user opens the app 8 days a month and sees 2 interstitials each time: 16 impressions. At an $8 eCPM: 16 × $8 ÷ 1,000 = **$0.128 per user**, or **$1,280 a month**.
- **Subscription only.** 4 in 100 active users hold a $49.99 annual plan: 400 subscribers. 400 × $49.99 ÷ 12 = $1,666.33 a month before the store fee; at 85% (Small Business Program) that is **$1,416.38 a month**, or $0.142 per user. Without the program, in subscribers' first year at 70%, it would be $1,166.43.
- **Hybrid.** The 400 subscribers see no ads; the other 9,600 users do. Ads: 9,600 × $0.128 = $1,228.80. Total with the subscription: **$2,645.18 a month**.

![Bar chart of net monthly revenue from 10,000 active users: ads only $1,280, subscription only $1,416, hybrid $2,645, hybrid $2,475 if subscribers fall to 3.5%.](/blog-art/mobile-app-monetization-strategies.webp)

**The break-even eCPM.** Ads earn as much as this subscription per user when 16 × eCPM ÷ 1,000 = $0.1416, so at an eCPM of **$8.85**. Below it the subscription wins; above it, or with more ad views per user, ads win. Your break-even depends on your own views per user, conversion and price, which is why the same model can be right for one app and wrong for the next.

**The risk in the hybrid.** Ads can make the free version worse and the paid one less needed, or they can push people to pay to remove them. Suppose they cut subscribers from 4% to 3.5% of active users. Then 350 subscribers net 350 × $49.99 ÷ 12 × 0.85 = $1,239.34, and 9,650 free users earn $1,235.20 in ads: **$2,474.54**, still above either model alone in this example. The hybrid stops beating the subscription alone only if ads leave about 40 subscribers out of 10,000, a collapse you would see in the first week. What you should measure is the subscriber share before and after you turn ads on, not just ad earnings.

## One-time purchases

A one-time unlock earns only from new installs. If the same app got 3,000 new installs a month and 2% bought a $14.99 lifetime unlock, that would be 60 × $14.99 × 0.85 = **$764.49 a month**, and it would fall to zero the month installs stop. It fits a tool that does one job well, where a subscription would feel like a tax. Consumable credits fit apps with a real cost per use, such as AI generations; the [usage cap guide for AI apps](/blog/ai-app-heavy-users-usage-cap) shows how heavy users can eat a flat subscription.

## How to choose

1. **Count usage first.** From your analytics, take monthly active users, opens per user and the share who come back next month. An app opened twice a month will never earn much from ads.
2. **Estimate the subscription side honestly.** Use your real [trial-to-paid conversion](/glossary/trial-to-paid-conversion), not a benchmark. If trials start but nobody pays, [check the trial before you change the model](/blog/free-trials-no-paid-subscribers).
3. **Run both formulas** on your numbers and find your break-even eCPM.
4. **Pick the plan lengths.** An annual plan brings cash up front at a discount; [the annual discount guide](/blog/annual-discount-cash-versus-contribution) shows what it costs you.
5. **If you add ads, keep them away from payers** and from the moment the app delivers its result, and watch the subscriber share for two to four weeks.

On iOS in the US you can also link to a web checkout from the app, which changes what the store leaves you; [the US web checkout guide](/blog/ios-us-web-checkout-link) covers the rules.

Other makers' questions about pricing and paywalls are collected in the [paywall questions](/questions/topic/paywalls) and the [subscription questions](/questions/topic/subscriptions), and the [paywall steps in the course](/course/paywall) cover where and how to ask for the payment.

Bring your active users, opens per user, eCPM, conversion and price to [the Adapty Subscriptions Expert's AI mentor to compare the models on your numbers](/chat/adapty-subscriptions). Use totals, not user data.
