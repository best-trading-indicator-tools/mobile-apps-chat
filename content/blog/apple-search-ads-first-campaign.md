---
title: "Apple Search Ads: How to Run Your First Campaign"
summary: "Apple Search Ads, now called Apple Ads, sells the top of App Store search results by the tap; for a new app, start in Advanced with exact-match brand, category and competitor campaigns plus one low-bid discovery campaign, and bid no more than a tap is worth to you, because in the US Adapty's 2025 data shows about $67 of spend per paying subscriber."
date: '2026-12-07'
keyword: apple search ads
audience: App makers
topic: Paid search on the App Store
section: acquisition
guideNote: "Use this before you spend your first dollar, or the free $100 credit, on Apple Ads. Work out what a tap is worth to you, then set up a structure that shows you which searches pay."
imageAlt: "Bar chart of paying subscribers bought with $1,000 of Apple Ads in eight countries, from Adapty's 2026 report: Paraguay and Costa Rica 76, Brazil 65, Switzerland 39, Australia 33, United Kingdom 19, United States 15, China 8, each with its spend per download."
imageCaption: "The same $1,000 buys 15 paying subscribers in the US and 65 in Brazil, before local prices are taken into account. Figures from Adapty's report on 2025 Apple Ads data; drawn by Sauce."
related: [app-store-conversion-rate-benchmark, app-store-custom-product-page-creator-link]
mentors: [thomas-petit]
cta: Plan your first Apple Ads campaign
prompt: "I’m about to start Apple Ads for my iOS app. I’ll paste my app’s category, the countries I sell in, my price, how many installs become paying users and what a paying user brings me in the first year. Help me work out the most I can pay per tap in each country, the keywords for my brand, category and competitor campaigns, and the daily budget to start with."
---

**Apple Search Ads** is the ad system that puts your app at the top of App Store search results. Apple now calls it **Apple Ads**: its site, sign-in and help pages use the new name, but people still search for the old one. On December 6, 2026 Apple's own pages said three things a new advertiser should know: you pay per tap in Advanced or per install in Basic, new accounts get a $100 credit, and ads at the top of search results convert taps into downloads at over 60% on average. [Apple: ads on the App Store](https://ads.apple.com/app-store)

That last number makes Apple Ads look like an easy win. It is not, for a simple reason: the people searching for your category are also the people every competitor wants, so the price of a tap reflects what the best-funded apps in your niche can afford. This guide sets up a first campaign the way it pays off for a small app: decide what a tap is worth to you, then build a structure that tells you which searches earn it back.

## Basic or Advanced

Apple sells two products. Apple's comparison page lists the differences. [Apple: compare Apple Ads solutions](https://ads.apple.com/app-store/help/apple-ads-basic/0001-compare-apple-ads-solutions)

| | Apple Ads Basic | Apple Ads Advanced |
| --- | --- | --- |
| You pay for | Each install (CPI), at a max you set | Each tap (CPT), at a max you set |
| Placements | Search results only | Today tab, Search tab, search results, product pages |
| Keywords | None: Apple matches your ad | You choose keywords and match types |
| Data | A dashboard; no keyword data | Keywords, search terms, reports and the Platform API |
| Budget limit | Up to $10,000 a month per app, 50 apps | No maximum |

Basic is quicker to start, but it never shows you which searches brought your installs, so you cannot learn which words are worth paying for. The [Apple Ads chapter of the course](/course/paid/apple-ads), built from Thomas Petit's public playbook, starts in Advanced for that reason. Use Basic only if you have no time to check a campaign each week.

## Work out what a tap is worth first

The question to answer before any setting is the most you can pay for a tap and still get the money back. It needs three numbers:

- **Value of a paying user**: what one paying subscriber brings you, after Apple's fee, over the period you are willing to wait. Use the first year if you are not sure. This is the conservative version of [LTV](/glossary/ltv).
- **Payers per download**: how many installs become paying users.
- **Downloads per tap**: how many taps become installs. Adapty's median for ad groups without a [custom product page](/glossary/custom-product-page) is 63.91%. [Adapty, Apple Ads for subscription apps 2026](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=20)

**Most you can pay per tap = value of a paying user × payers per download × downloads per tap.**

Here is a worked example. The $40 value is illustrative; the two rates are US medians from Adapty's report on 2025 data from more than 8,000 apps. In the US, $1,000 of Apple Ads bought 15 paying subscribers at $2.51 per download. [Adapty, page 12](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=12) That is $1,000 / $2.51 = 398 downloads, so 15 / 398 = 3.77% of downloads became payers.

- Most you can pay per download, your break-even [cost per install](/glossary/cost-per-install): $40 × 3.77% = **$1.51**
- Most you can pay per tap: $1.51 × 63.91% = **$0.96**

The average US tap in the same report cost $1.576. [Adapty, page 28](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=28) At a $40 subscriber, you can afford about 61% of what the average advertiser pays. At those medians, a US subscriber has to bring about $67 ($1,000 / 15) before the average campaign breaks even. Replace every number with your own: payers per download depends on your paywall and price far more than on the ad.

## Pick your first country by cost per subscriber

The cheapest download is not the best one. Adapty's figures for the subscribers $1,000 buys show how far countries spread:

| Country | Spend per download | Paying subscribers per $1,000 | Spend per subscriber |
| --- | --- | --- | --- |
| Paraguay | $0.33 | 76 | $13 |
| Brazil | $0.41 | 65 | $15 |
| Australia | $1.89 | 33 | $30 |
| United Kingdom | $2.02 | 19 | $53 |
| United States | $2.51 | 15 | $67 |
| Nepal | $0.21 | 3 | $333 |

Source: [Adapty, page 12](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=12); spend per subscriber is $1,000 divided by the subscriber count, rounded.

Subscriber counts ignore price: a Brazilian subscriber usually pays less than an American one, so compare spend per subscriber with what a subscriber pays you in that country. Start where that gap is widest and where your app is localized. One campaign per country keeps the numbers readable.

## The structure for a first campaign

Set up four search results campaigns in Advanced, one country at a time. This is the structure the course chapter draws from Thomas Petit's work; Apple's own advice, to put the highest bids on important exact match keywords and moderate bids on new queries, points the same way. [Apple: considerations for keyword bids](https://ads.apple.com/app-store/help/bids-and-budget/0076-considerations-for-keyword-bids)

1. **Brand**, exact match: your app's name and its misspellings, at a low bid. Most of these people would have installed anyway, so report this campaign apart from the others or it will flatter your results.
2. **Category**, exact match: the words someone types when they need what your app does, such as "habit tracker". This is where the money is made or lost.
3. **Competitor**, exact match: the names of the apps you replace. Expect lower conversion: the searcher asked for something else.
4. **Discovery**, broad match with Search Match on, at your lowest bid. It finds the search terms you did not think of.

Two Apple settings matter here. Exact match keywords go in square brackets, like [habit tracker], and still match close variants such as misspellings and word order; broad match, the default, also reaches related terms and competitor names. [Apple: keyword match types](https://ads.apple.com/app-store/help/keywords/0059-understand-keyword-match-types) Search Match finds searches from your App Store metadata and similar apps without any keywords. [Apple: Search Match](https://ads.apple.com/app-store/help/campaigns/0006-understand-search-match) To keep discovery from buying the same searches twice, add every exact keyword from campaigns 1-3 as a negative keyword in discovery. [Apple: negative keywords](https://ads.apple.com/app-store/help/keywords/0060-use-negative-keywords)

The keywords you put in category campaigns are often the same words that belong in your title, subtitle and [keyword field](/blog/app-store-keyword-field): paid and organic search share one vocabulary.

## Bids and budget for the first month

- **Start bids below your break-even.** In the example, bid $0.60 to $0.80 on category keywords against a $0.96 ceiling, so early losses stay small while data comes in. Brand bids can sit lower.
- **Set a daily budget you can lose.** Apple says a campaign may spend more than its daily budget on a busy day but no more than the daily budget × 30.4 over a month: $10 a day means at most $304. [Apple: Maximize Conversions](https://ads.apple.com/app-store/help/campaigns/0095-maximize-conversions)
- **Use the $100 credit as a keyword test, not a verdict.** Apple applies it once to a new account linked to App Store Connect, for a developer with an app on sale. [Apple: promo credit](https://ads.apple.com/app-store/help/billing/0032-apple-ads-promo-credit) At US medians, $100 buys about 40 downloads and 1.5 paying subscribers; in Brazil about 244 downloads and 6.5 subscribers. That is enough to see which keywords get taps and installs, not enough to judge revenue.
- **Leave Maximize Conversions for later.** It sets bids automatically against a target cost per install, with Search Match required. It optimizes installs, not paying users, so test it as a separate discovery source once your manual campaigns have data.

## What to check each week

Look at each category and competitor keyword: taps, installs, trial starts and, once the cohort is a few weeks old, paying users. Compare its average cost per tap, not your bid, with its break-even. Raise bids a little on keywords that pay back and still get few impressions; lower or pause the ones that bring taps and no payers. Move search terms that convert in discovery into the exact match campaigns.

Judge return on spend ([ROAS](/glossary/roas)) on cohorts old enough to have renewed, because young cohorts understate value. The [payback period](/glossary/payback-period) tells you how long that money is tied up. If your page converts poorly, the ad pays for it on every tap: the [App Store conversion benchmarks guide](/blog/app-store-conversion-rate-benchmark) shows how to tell whether the gap is the page.

Other makers' questions on bids, budgets and channels are in the [paid acquisition questions](/questions/topic/paid-acquisition), and the store side is in [SEO and ASO questions](/questions/topic/seo-and-aso).

Bring your price, payers per download and countries to the chat: the mentor below has run and audited Apple Ads accounts since the channel launched, and will push you on the break-even bid before you raise anything.
