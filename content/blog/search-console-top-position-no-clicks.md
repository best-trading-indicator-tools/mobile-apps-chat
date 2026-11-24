---
title: "Your SaaS page ranks near the top of Google but gets no clicks. Should you rewrite the title?"
summary: "Not until zero clicks is unlikely to be chance. If similar pages get clicked on 5% of impressions, 9 impressions with no click happens 63% of the time; you need about 59 before it falls under 5%. Use your own click rate for the position, not a general benchmark."
date: '2026-11-20'
updated: '2026-11-24'
audience: SaaS makers
topic: Search click-through
section: acquisition
guideNote: "Use this when Search Console shows a good average position but no clicks. Work out how many impressions you need before zero clicks means something, then check the title Google actually shows before rewriting."
imageAlt: "A chart of the chance of zero clicks by impressions: at a 5% click rate it falls from 63% at 9 impressions to 21.5% at 30 and under 5% at 59."
imageCaption: "Hypothetical click rates. A page that would normally get clicked can still show zero clicks for dozens of impressions."
related: [which-search-query-deserves-a-new-page, first-paying-customer-from-bing]
mentors: [tibo-maker]
cta: Decide whether a page is ready for a rewrite
prompt: "One of my SaaS pages has a good average position in Search Console but few or no clicks. I’ll paste its impressions, clicks, average position and top queries for 28 days, plus the click rate of my other pages at similar positions. Help me decide whether I have enough data to rewrite its title and summary, and what the rewrite should promise."
---

Wait until zero clicks is unlikely to be chance. A page with 9 impressions and no clicks tells you very little, even at position 5. Work out the click rate your similar pages get, then the number of impressions at which zero clicks would be surprising. Below that number, leave the title alone and keep publishing. If a page has no impressions at all, it may not be indexed yet: [check what the page indexing report says about it](/blog/search-console-crawled-not-indexed).

## Read the three numbers carefully

In Search Console’s Performance report, an impression is your site appearing in search results, a click is someone choosing it, and CTR is clicks divided by impressions. **Average position** is the average position of your topmost result, so a page at 4.7 may sit at 2 for one query and at 9 for another. Look at the queries behind the page before treating 4.7 as one placement. [Google’s Performance report help](https://support.google.com/webmasters/answer/7576553?hl=en)

## Work out when zero clicks means something

If similar pages get clicked on a share *p* of impressions, the chance that *n* impressions bring no click at all is (1 − *p*)ⁿ. Two hypothetical click rates:

| Impressions | Zero-click chance at 5% CTR | At 2% CTR |
| ---: | ---: | ---: |
| 9 | 63.0% | 83.4% |
| 30 | 21.5% | 54.5% |
| 60 | 4.6% | 29.8% |
| 100 | 0.6% | 13.3% |
| 150 | under 0.1% | 4.8% |

At a 5% rate, zero clicks drops under 5% only after about **59** impressions. At 2%, it takes about **149**. Thirty impressions with no click is still a coin flip at 2%.

Get *p* from your own Search Console data: the CTR of your pages at similar average positions, over the same 28 days. A general CTR benchmark mixes sites, brands and result layouts that aren’t yours. This assumes impressions are independent, which isn’t exact: the same person can see the result several times. Treat the threshold as a floor, not a test.

## Check the title Google shows

Once a page passes its threshold with no clicks, search one of its queries and look at the result. Google chooses the title link from several sources and can show something other than your `<title>`. Make the title descriptive and specific to the page, and match the promise to the query. [Google’s title link guidance](https://developers.google.com/search/docs/appearance/title-link)

If the query asks for something the page doesn’t deliver, rewriting the title won’t help. [Decide whether the query deserves its own page](/blog/which-search-query-deserves-a-new-page) instead. And once clicks arrive, [check whether they turn into customers](/blog/first-paying-customer-from-bing) before investing more in that query.

Keep the URL and publication date when you rewrite, and record the date, so you can compare 28 days before and after.

Bring the page’s queries, positions and your CTR at similar positions to [Tibo Maker’s AI mentor to decide on a rewrite](/chat/tibo-maker). Use aggregate Search Console numbers only.
