---
title: "App Store conversion rate or product page views: which number tells you what to fix?"
summary: "Apple’s conversion rate divides downloads by impressions, so it mixes your search listing with your product page. Add the share of impressions that open the page. In a hypothetical Search week, conversion rises from 7.5% to 8.6% while page opens stay near 12%."
date: '2026-11-19'
updated: '2026-11-23'
audience: App makers
topic: Store conversion
section: acquisition
guideNote: "Use this when your App Store conversion rate moves and you don’t know whether to change the listing people see in search results or the product page itself. Split one source into two ratios before testing either."
imageAlt: "Two weeks of App Store Search traffic: conversion rises from 7.5% to 8.6% while the share of impressions opening the product page stays at 12.5% and 12.0%."
imageCaption: "A hypothetical app. Downloads rose without more page opens, which points at what people see before they open the page."
related: [app-store-conversion-traffic-mix, app-store-screenshot-test-relative-lift]
mentors: [alex-vech]
cta: Find which part of your listing to test
prompt: "My App Store conversion rate changed. I’ll paste one traffic source’s unique impressions, unique product page views and total downloads for two comparable weeks, plus what I changed in my icon, name, subtitle, screenshots or keywords. Help me read the two ratios and choose one test. Don’t treat downloads per page view as a strict funnel."
---

Apple’s **conversion rate** is total downloads and pre-orders divided by unique-device impressions. An impression counts anywhere your app is shown for more than a second on the Today, Games, Apps or Search tabs, including your product page. So the rate mixes two things: what people see before they open your page, and the page itself. Track a second number next to it: the share of impressions that open the product page. [Apple’s metric definitions](https://developer.apple.com/help/app-store-connect-analytics/reference/metrics-definitions)

## Split one source into two ratios

Use one traffic source at a time, because [a change in source mix can move the overall rate](/blog/app-store-conversion-traffic-mix) on its own. For that source, take unique-device impressions, unique-device product page views and total downloads from App Analytics, then compute:

- **Conversion rate:** total downloads ÷ unique impressions. This is Apple’s number.
- **Page open rate:** unique product page views ÷ unique impressions. This is your own diagnostic.

Downloads per page view is tempting, but it isn’t a funnel step. In search results people can tap Get without opening your page. Read it as a hint, not a rate you can test against.

## Compare two weeks of Search traffic

Suppose a hypothetical habit app changes its first screenshot, which also appears in search results. Here are two comparable weeks of App Store Search traffic:

| Search source | Unique impressions | Unique page views | Total downloads | Conversion | Page open rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Week 1 | 20,000 | 2,500 | 1,500 | 7.5% | 12.5% |
| Week 2 | 20,400 | 2,450 | 1,750 | 8.6% | 12.0% |

Conversion rose by 1.1 points, but slightly fewer people opened the page. The extra downloads didn’t come through the page; more people downloaded straight from the search result. That is consistent with the change being visible in the result itself. One week is still not a test: check that keyword rankings and campaigns stayed the same.

## Choose what to work on

| What you see | Where to look |
| --- | --- |
| Conversion falls and the page open rate falls | What shows before the page: icon, name, subtitle, first screenshots, or [search terms bringing the wrong audience](/blog/app-store-keyword-field) |
| Conversion falls, page open rate holds | The page: the rest of the screenshots, the preview video, ratings and the description |
| Both hold, but downloads fall | Fewer impressions: rankings, featuring, campaigns or [in-app events](/blog/app-store-in-app-events) |

Once you know which part to change, test it. If the change is a new set of screenshots, [check that most images in each set still show the app in use](/blog/app-store-screenshot-majority-check) before you submit it. Changes to your default product page can go through product page optimization, and [a relative lift needs checking before you apply it](/blog/app-store-screenshot-test-relative-lift).

Bring your two weeks of numbers for one source to [Alex Vech’s AI mentor to pick the next test](/chat/alex-vech). Use aggregate counts only.
