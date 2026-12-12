---
title: "What Is a Good ROAS for an App: The Day-7 Target"
summary: "A good ROAS beats your break-even: about 118% over your payback window for an app paying a 15% store fee, which can mean 47% by day 7 against a 39% Meta median."
date: '2026-12-11'
updated: '2026-12-12'
keyword: what is a good roas
audience: App makers
topic: Judging paid ads
section: acquisition
guideNote: "Use this when an ad dashboard shows a ROAS and you don't know whether to scale, wait or cut. Work out your break-even ROAS after store fees, turn it into a day-7 target with your own cohorts, then compare it with the medians for your category and country."
imageAlt: "Bar chart of the median day-7 ROAS on Meta ads by app category in Adapty's Q3 2026 report: Education 87%, Productivity 69%, Lifestyle 62%, Health & Fitness 54%, all apps 39%, Photo & Video 19%, Utilities 17%, Reference 16%, with a dashed line at 47% marking the day-7 target from the worked example."
imageCaption: "Median day-7 gross ROAS of Meta campaigns by App Store category, from Adapty's Meta Ads for subscription apps 2026 report (Q3 2026, page 22). The 47% line is this note's illustrative target, not a benchmark. Drawn by Sauce."
related: [apple-search-ads-first-campaign, mobile-app-monetization-strategies]
mentors: [thomas-petit]
cta: Set the ROAS target for your app's ads
prompt: "I run paid ads for my subscription app. I'll paste my store fee, my plans and prices, what my ad cohorts earned by day 7, day 30 and, if I have it, day 365, and the ROAS my campaigns show now. Help me work out my break-even ROAS, the day-7 target that matches it, and which campaigns to scale, wait on or cut."
faq:
  - question: "What is a good ROAS for ecommerce?"
    answer: "A good ROAS for a store is one above 1 divided by your gross margin. At a 40% margin, break-even is 2.5, so a 2.5 ROAS only pays for the products and the ads; anything above it is profit before fixed costs."
  - question: "Is a ROAS below 100% always bad for an app?"
    answer: "No. A subscription app earns most of a cohort's revenue after the first week, so a day-7 ROAS below 100% is normal. In Adapty's Q3 2026 Meta data the median app got 39% of its spend back in seven days. What matters is whether the cohort passes your break-even within your payback window."
  - question: "What is a good day-7 ROAS for a subscription app?"
    answer: "Your break-even ROAS divided by how many times its first-week revenue a cohort earns over your payback window. With a 15% store fee and a cohort that earns 2.5 times its first week in 12 months, that is 1.176 ÷ 2.5, about 47%."
---

A good ROAS is one that beats your break-even ROAS within the time you can wait for the money to come back. There is no single good number: a store with a 40% margin needs 2.5, a subscription app paying a 15% store fee needs about 1.18 over its whole payback window, and what that means on a day-7 dashboard depends on how much of a cohort's revenue arrives after the first week. This note gives the formula, a worked example for an app, and the medians from Adapty's 2026 report on Meta ads to check your target against.

## The short version: compare ROAS with break-even

[ROAS](/glossary/roas) is attributed revenue divided by ad spend. A ROAS of 1.5 (or 150%) means $1,500 of revenue for $1,000 of ads. Most guides answer "what is a good ROAS" with a rule of thumb, often 3 or 4 to 1. That rule was made for online stores, and even there it hides the only question that matters: how much of each revenue dollar is left to pay for the ad?

**Break-even ROAS = 1 ÷ the share of revenue you keep after the costs that grow with each sale.**

- An online store with a 40% gross margin keeps 40 cents per dollar: break-even ROAS = 1 ÷ 0.40 = **2.5**.
- An app keeps what the store leaves after its fee. At 15%, 1 ÷ 0.85 = **1.176**, about 118%. At 30%, 1 ÷ 0.70 = **1.43**.

Apple charges 15% to developers in its [Small Business Program](https://developer.apple.com/app-store/small-business-program/) (under $1 million of proceeds a year) and 30% otherwise. Google Play's [service fees page](https://support.google.com/googleplay/android-developer/answer/112622) lists 15% on auto-renewing subscriptions, but Google is rolling out a new fee table with a separate billing fee, so check the current rate for your country. The [app store fees](/glossary/app-store-fees) entry keeps both examples. If your app also pays for AI usage or servers per user, use your [contribution margin](/glossary/contribution-margin) instead of the store fee alone.

For an app, the catch is time. A store collects the margin on the day of the sale. A subscription app collects it month after month, so a campaign that will pass 118% in a year can show 40% in its first week.

## Turn break-even into a day-7 target

You can't wait a year to judge every campaign, so you need a target for the number your dashboard shows early, usually day 7. Divide your break-even by your own **cohort multiple**:

**Cohort multiple = gross revenue of a cohort over your payback window ÷ its gross revenue in the first 7 days.**

**Day-7 target = break-even ROAS ÷ cohort multiple.**

Measure the multiple on install [cohorts](/glossary/cohort) from paid campaigns that are old enough to have lived the whole window. If you want ads to pay back within 12 months, use cohorts that are at least 12 months old.

## Worked example

This example is illustrative. A meditation app on iOS sells mostly annual plans after a 3-day trial, pays Apple 15% and wants every ad dollar back within 12 months.

1. **Break-even ROAS over 12 months:** 1 ÷ 0.85 = 1.176.
2. **Cohort multiple:** its paid cohorts from a year ago brought in $10,000 of gross revenue in their first 7 days and $25,000 after 12 months. 25,000 ÷ 10,000 = 2.5.
3. **Day-7 target:** 1.176 ÷ 2.5 = 0.47, so **47%**.

Check it: $3,000 of spend at 47.06% brings $1,412 of gross revenue in week one. Times 2.5 is $3,530 over the year, and after Apple's 15% the app keeps $3,000.50, the cost of the ads. At 47% the campaign breaks even; it doesn't make money yet.

If you want each ad dollar to come back as $1.30 within the year, the target becomes 1.30 ÷ 0.85 ÷ 2.5 = **61%**.

The multiple changes the answer more than anything else:

| Revenue pattern | Cohort multiple (illustrative) | Day-7 target at a 15% fee |
| --- | ---: | ---: |
| Annual plans, trial ends in week one, few renewals in the window | 1.6 | 1.176 ÷ 1.6 = 74% |
| Annual plans with monthly plans mixed in | 2.5 | 1.176 ÷ 2.5 = 47% |
| Weekly plans that renew all year | 6 | 1.176 ÷ 6 = 20% |

So a 30% day-7 ROAS can be a loss for an app that sells annual plans up front and a winner for an app that sells weekly plans. Copying someone else's target without their revenue pattern is how a profitable campaign gets cut or a losing one gets scaled.

No cohort a year old yet? Use the longest window you have (day 30 or day 90), say which window your target covers, and treat it as a guess you'll update. The [ROAS calculator](/tools/roas-calculator) does the break-even step for any margin, and the [LTV](/glossary/ltv) and [payback period](/glossary/payback-period) entries show how churn stretches the wait.

## What apps actually get on Meta: medians from 2026

Adapty's report [Meta Ads for subscription apps 2026](https://adapty.io/meta-ads-benchmarks/assets/meta-ads-subscription-apps-q3-2026.pdf) covers Meta campaigns of about 5,000 subscription apps connected to Adapty, July to September 2026. Its day-7 ROAS is gross revenue in the 7 days after install divided by spend (page 3), so compare it with a gross target like the one above.

**All apps (page 19):** median day-7 ROAS 39%, with a P25 of 12% and a P75 of 83%. The median app paid $64.93 per paying user in the first week.

**By category (page 22):**

| App Store category | Median day-7 ROAS | Cost per paying user |
| --- | ---: | ---: |
| Education | 87% | $40.32 |
| Productivity | 69% | $41.53 |
| Lifestyle | 62% | $39.56 |
| Health & Fitness | 54% | $24.33 |
| Photo & Video | 19% | $79.68 |
| Utilities | 17% | $67.13 |
| Reference | 16% | $46.24 |

**By country (page 26):** the Netherlands (133%), Norway (130%) and Portugal (122%) paid back the ads within the first week, while the US returned 33%, 26th of the 27 countries with enough data, ahead of only Australia (29%).

**By optimization event (page 21):** campaigns optimized for a Subscribe event returned 75% in week one, Start Trial 45% and Purchase 34%.

Read these as context, not as your target. They are medians of apps that may sell different plans at different prices, so their cohort multiples differ from yours. A Health & Fitness app at 54% can still lose money if it sells annual plans paid up front, and a Utilities app at 17% can be fine with weekly plans that renew. The useful comparison is your own day-7 ROAS against your own target, then the median to see whether the gap is your funnel or your category.

## What to do with the number

- **Above target:** the campaign pays back within your window. Raise the budget in steps and watch whether day-7 ROAS holds as spend grows.
- **Between your target and about half of it:** wait for the day-30 number before cutting, unless the cost per paying user is well above what the median app in your category pays.
- **Far below target for two weeks of spend:** cut it or change the creative, the country or the Meta optimization event. If you test creator videos, judge [each UGC ad on its own cost per trial](/blog/ugc-ads-for-apps) rather than on the campaign's blend. The US often looks worst on day 7 because reach costs the most there; test whether a cheaper country passes your target before you conclude the app can't run ads.
- **Recheck the multiple each quarter.** A price change, a new trial length or a new plan changes it, and with it every target.

More answers on bids, budgets and creatives are in the [paid acquisition questions](/questions/topic/paid-acquisition), and the [subscription questions](/questions/topic/subscriptions) cover how plans and renewals shape revenue. The [paid growth course step](/course/paid) puts ROAS next to CAC and payback, and the [Apple Search Ads first-campaign guide](/blog/apple-search-ads-first-campaign) applies the same reasoning to the price of a tap.

Bring your store fee, your plans and your day-7, day-30 and day-365 cohort revenue to [Thomas Petit's AI mentor to set the ROAS target your campaigns should beat](/chat/thomas-petit). Counts and totals are enough; leave out user IDs.
