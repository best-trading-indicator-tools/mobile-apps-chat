---
title: "App Store Conversion Rate Drop: Check the Traffic Mix"
summary: "App Store conversion rate is downloads divided by unique-device impressions, so it can fall from 10.4% to 7.2% when the traffic mix shifts while every source converts as before."
date: '2026-11-03'
updated: '2026-11-27'
audience: App makers
topic: Store conversion
section: acquisition
guideNote: "Use this when downloads fall after a store-page change. Rebuild the total by traffic source before choosing a screenshot test."
imageAlt: "Orange and blue marbles flow from two tracks into one funnel and weighing pan."
imageCaption: "The combined rate changes when more visitors arrive from a lower-converting source, even if each source performs exactly as before."
related: [free-trials-no-paid-subscribers, reminder-permission-denominator]
mentors: [alex-vech]
cta: Find the source of your missing downloads
prompt: "Help me decide whether to test new store screenshots. I’ll paste unique impressions and downloads by source for two periods, plus any changes to my release, campaigns or store page. Walk me through the mix calculation and suggest one next test."
---

In App Store Connect, **conversion rate** is total downloads and pre-orders divided by unique-device impressions: devices that saw your app for more than a second on the Today, Games, Apps or Search tabs, including product page views. That overall rate can drop while every traffic source converts exactly as before, because more of your impressions now come from a source that converts less. [Apple’s metric definitions](https://developer.apple.com/help/app-store-connect-analytics/reference/metrics-definitions)

Imagine opening App Store Connect on Monday. Downloads are down by 320. You remember changing screenshot two on Wednesday. Before you spend the afternoon reverting it, answer a cheaper question. What would last week’s visitors have done if each source had converted exactly as it did the week before?

## Rebuild the number from two rows

Here’s an illustrative example for one territory, one platform and an app with no pre-orders. Each cell shows unique impressions, then downloads. Assume the source groups in this example do not overlap.

| Source | Week A | Week B | Downloads per impression |
| --- | ---: | ---: | ---: |
| App Store search | 8,000 → 960 | 4,000 → 480 | 12% both weeks |
| App referrer | 2,000 → 80 | 6,000 → 240 | 4% both weeks |
| Overall | 10,000 → 1,040 | 10,000 → 720 | 10.4% → 7.2% |

The share of impressions coming from search halved. Apply the old rates to the new volumes: 4,000 × 12% + 6,000 × 4% = **720 expected downloads**. That matches what happened. The aggregate drop supplies no evidence that screenshot two hurt conversion. It also tells you nothing about whether the extra referral users were worth acquiring.

Use Apple’s definitions when you copy the figures. Its store conversion metric uses unique device impressions as the denominator. Total downloads include redownloads, and pre-orders have their own counting rule. Dividing first-time downloads by product page views answers a different question. [Apple’s metric definitions](https://developer.apple.com/help/app-store-connect-analytics/reference/metrics-definitions) The same care applies when you judge the overall rate against other apps: [compare it with the benchmark that shares its denominator](/blog/app-store-conversion-rate-benchmark), such as your peer group percentiles in App Store Connect, not a published tap-to-download rate.

## Do the comparison on your own app

1. Pick two complete periods of equal length with the same weekdays. Keep territory and platform fixed for the first pass. Note the dates of releases, featuring and campaign launches.
2. In Acquisition, break each period down by source type. Record the numerator and denominator for each row. Keep small sources together if a handful of downloads would reverse your conclusion. [Apple’s acquisition guide](https://developer.apple.com/help/app-store-connect-analytics/acquisition/acquisition/)
3. For each source, multiply this period’s impressions by last period’s rate. Subtract that expected count from the downloads you actually saw. Rank sources by the number of missing downloads, rather than by the biggest percentage swing. A new source has no historical rate. Keep it separate.
4. Check your reconstruction against Apple’s reported total. Unique devices can show up in more than one segment. If the totals do not reconcile, use the rows to locate a change and resist claiming an exact decomposition.

Once the rows reconcile, [review the source mix with Alex Vech’s AI mentor](/chat/alex-vech) before choosing the screenshot to test. Bring the two periods and the release or campaign changes.

## Make the next decision in downloads

Suppose search delivered **360** downloads from those 4,000 impressions instead of 480. That leaves 120 fewer search downloads than the old rate predicts. Now there’s a specific audience to investigate. Look at what search visitors actually see, which terms or markets changed where that information is available, and whether the release changed the promise on the page. To tell whether they stop at the search result or on your page, [compare how many impressions open the product page](/blog/app-store-impressions-vs-product-page-views).

If downloads recover but revenue does not, [check when your trials reach their first billing date](/blog/free-trials-no-paid-subscribers). Store conversion and first payment need separate denominators.

For a paid creator campaign, [model the downloads, subscription revenue and content payback](/tools/views-to-mrr) before buying more views. Use downloads attributed to that content divided by its social views, with a matched measurement period. The App Store impression-to-download percentages above have a different denominator and do not belong in the calculator’s view-to-download field.

If the source is a creator offering a retainer plus revenue share, [compare the payer threshold with a fixed-fee offer](/blog/creator-retainer-revenue-share-break-even). Better store conversion and a cheaper creator contract are different levers; the worked comparison holds customer behavior fixed so you can inspect the terms separately. If that creator’s audience arrives for one specific promise, [test a custom product page that continues it](/blog/app-store-custom-product-page-creator-link).

If the leading explanation is a screenshot, write the hypothesis before designing it. For a receipt scanner, try “show the exported expense report first” against the current opening image. Hold the icon and the other screenshots steady. Apple’s product page optimization report gives you a baseline, estimated lift and confidence for a treatment. A single Monday total gives you none of those controls. [Apple’s product page optimization guide](https://developer.apple.com/app-store/product-page-optimization/)
