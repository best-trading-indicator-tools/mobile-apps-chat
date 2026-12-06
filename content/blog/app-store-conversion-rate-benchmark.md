---
title: "App Store Conversion Rate Benchmarks: Which Number to Use"
summary: "Compare your App Store conversion rate with the 25th, 50th and 75th percentiles of your peer group in App Store Connect's Benchmarks, because published figures such as the 61.25% median Apple Ads conversion count taps, not impressions."
date: '2026-12-04'
audience: App makers
topic: Store conversion
section: acquisition
guideNote: "Use this before you call your App Store conversion rate good or bad. Find the benchmark that shares your denominator, then decide whether the gap is worth a store page test."
imageAlt: "Three rulers measure the same 1,000 App Store search ad impressions: 97 taps, 62 downloads per impression, and 62 downloads out of 97 taps, which reads as 64%."
imageCaption: "The same ad group gives a 6% or a 64% conversion rate depending on the denominator. Figures from Adapty's Apple Ads 2026 medians for ad groups without a custom product page, rounded."
related: [app-store-conversion-traffic-mix, app-store-impressions-vs-product-page-views]
mentors: [alex-vech, thomas-petit]
cta: Check your store conversion against the right benchmark
prompt: "I want to know whether my App Store conversion rate is good. I'll paste my conversion rate and where it sits against my peer group percentiles in App Store Connect, my impressions and downloads by source for the last 30 days, and my Apple Ads tap-through and conversion if I run ads. Help me pick the benchmark that matches each number and decide whether a store page test is worth it."
---

There is no single good App Store conversion rate. The fair benchmark is already in your account: App Store Connect's **Benchmarks** page shows the 25th, 50th and 75th percentile conversion rate of apps like yours, grouped by category, business model and download volume. [Apple's peer group benchmarks](https://developer.apple.com/help/app-store-connect-analytics/benchmarks/peer-group-benchmarks/) Most numbers you find online measure something else. Apple Ads reports, for example, divide downloads by **taps**, so a median of 61% says nothing about a store page that converts 4% of its impressions.

## What Apple's conversion rate divides

In App Store Connect, [conversion rate](/glossary/app-store-conversion-rate) is total downloads and pre-orders divided by unique device impressions. An impression is a device that saw your app for more than a second on the Today, Games, Apps or Search tabs, including product page views. [Apple's metric definitions](https://developer.apple.com/help/app-store-connect-analytics/reference/metrics-definitions) Most of those impressions never become a page view, so this rate sits far below any rate measured from taps or page views, and it moves with your traffic mix. A week with more browse impressions can lower it while every source converts as before; [rebuild the total by source before you test anything](/blog/app-store-conversion-traffic-mix).

## Find your peer group benchmark

1. In App Store Connect, open the app, then the **Analytics** tab.
2. In the sidebar, click **Benchmarks**. The page opens on your primary category and business model (free, freemium or paid) for the most recent week.
3. Read where your conversion rate sits against the 25th, 50th and 75th percentiles. Click **View Trends** to see 26 weeks, refine the group by download volume, and change **Compare To** to draw another percentile.
4. If your group is too small to show a value, pick a subcategory, your secondary category or **All Categories**.

Apple builds these values with differential privacy, adds noise to each data point and uses only users who agreed to share analytics with developers. Apple calls them directional. Treat a one-week move across a percentile line as noise and look at the trend instead. The same page benchmarks Day 1, Day 7 and Day 28 retention and Day 35 download-to-paid conversion, which tell you whether the downloads were worth having.

## Published numbers and their denominators

The most detailed public figures come from paid search. Adapty's 2026 Apple Ads report gives 2025 medians from more than 8,000 apps that ran ads through its tool. [Adapty, Apple Ads for subscription apps 2026](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=33)

| Published figure | Divides | Value |
| --- | --- | ---: |
| Apple Ads tap-through rate, ad groups without a custom product page | taps by ad impressions | 9.72% |
| Apple Ads conversion rate, same ad groups | downloads by taps | 63.91% |
| Apple Ads conversion rate, median of 59 niches | downloads by taps | 61.25% |
| Apple Ads conversion rate, range across niches | downloads by taps | 28.9% to 77.9% |
| Downloads per ad impression, same ad groups | downloads by ad impressions | 9.72% × 63.91% = 6.2% |

Only the last row has impressions underneath, and those are search ad impressions on a keyword someone typed, the best traffic you can buy. An organic conversion rate that also counts browse impressions should sit well below it. Ad groups with a [custom product page](/glossary/custom-product-page) showed 10.90% tap-through and 70.05% conversion, about 76 downloads per 1,000 impressions instead of 62. [Adapty, page 20](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf#page=20) Those are different apps with and without such pages, so the gap is not a measured effect of building one.

## Turn a gap into downloads

Suppose a hypothetical scanner app's Apple Ads ad group had 20,000 impressions, 1,900 taps and 1,100 downloads last month. Tap-through is 1,900 / 20,000 = **9.5%**, conversion 1,100 / 1,900 = **57.9%**, and downloads per impression 1,100 / 20,000 = 5.5%. At the 61.25% niche median, the same taps would give 1,900 × 61.25% = 1,164 downloads: **64 more a month**. Compare with your own niche when the report lists it, not with the whole store: a PDF reader median of 77.9% and a 28.9% floor are both real medians.

Sixty-four downloads is the size of the prize, not a promise. Before you design a test, check what the people who tap actually see: whether the first screenshot matches the keyword, and whether search visitors [stop at the result or on your page](/blog/app-store-impressions-vs-product-page-views). For organic traffic, Apple's [product page optimization](/glossary/product-page-optimization) tests give you a baseline, an estimated lift and a confidence level for one changed element. [Apple's product page optimization guide](https://developer.apple.com/app-store/product-page-optimization/)

If you run Apple Ads, bring the ad group's taps, downloads and keywords to [Thomas Petit's AI mentor to judge the conversion gap](/chat/thomas-petit) before you change the page. The [Apple Ads chapter of the course](/course/paid/apple-ads) covers the keyword side, and [the page that converts](/course/app-store/page-that-converts) covers the store side. If you have not run Apple Ads yet, start with [what a tap is worth and how to structure a first campaign](/blog/apple-search-ads-first-campaign).

## Decide what to do with your percentile

- **Under the 25th percentile for several weeks:** check the traffic mix and the [cost per install](/glossary/cost-per-install) of each source first. If search traffic converts badly too, the page or the keyword fit is the lead suspect.
- **Between the 25th and 75th:** a page test can help, but price, trial and first-week retention usually move revenue more. Check Day 35 download-to-paid on the same Benchmarks page.
- **Above the 75th:** your page is not the bottleneck. Spend the effort on reaching more people with the same intent.

The [SEO, GEO and ASO playbook](/playbooks/seo-and-aso) collects the store page advice from every mentor, and [maker questions by topic](/questions) show how other founders handled the same numbers. Then bring your percentile, your source rows and the change you plan to [Alex Vech's AI mentor to pick the store test](/chat/alex-vech).
