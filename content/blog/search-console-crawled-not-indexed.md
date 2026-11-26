---
title: "Search Console says “Crawled – currently not indexed”. Should your SaaS worry?"
summary: "Only for pages you need in search. Google says it doesn’t index every page, and “Discovered” means it hasn’t crawled yet. In a hypothetical site with 44 unindexed pages, 2 need fixing now, 12 need links or a better opening and 30 shouldn’t be in the sitemap."
date: '2026-11-30'
audience: SaaS makers
topic: Page indexing
section: acquisition
guideNote: "Use this when Search Console’s page indexing report lists pages as crawled or discovered but not indexed. Sort them by whether they matter, fix the important ones first and stop sending Google pages you don’t want in search."
imageAlt: "44 unindexed pages of a hypothetical SaaS sorted into four groups: 2 key product pages to inspect now, 12 guides to link and improve, 20 tag and filter pages and 10 near-duplicate comparisons to drop from the sitemap or merge."
imageCaption: "A hypothetical site. Most of what Google left out was never worth indexing."
related: [search-console-top-position-no-clicks, which-search-query-deserves-a-new-page]
mentors: [ilias-ism]
cta: Sort your unindexed pages
prompt: "My SaaS site has pages Search Console lists as “Crawled – currently not indexed” or “Discovered – currently not indexed”. I’ll paste the URL list with each page’s type, the sitemap it’s in and how many internal links point to it. Help me decide which pages to fix, which to improve or link, and which to remove from the sitemap or merge."
---

Only if the pages are ones you need people to find. Google’s page indexing report says “Crawled – currently not indexed” means Google crawled the page but didn’t index it. Google doesn’t index every page on the web, so this is common and doesn’t necessarily need attention. “Discovered – currently not indexed” means Google found the URL but hasn’t crawled it yet, usually because it rescheduled the crawl to avoid overloading the site. [Google’s page indexing report help](https://support.google.com/webmasters/answer/7440203)

## Sort the pages before you fix anything

Suppose a hypothetical SaaS site has 140 URLs in its sitemap. Search Console shows 96 indexed, 30 discovered and 14 crawled but not indexed. Group the 44 by what they are:

| Group | Discovered | Crawled | What to do |
| --- | ---: | ---: | --- |
| Pricing, product and signup pages | 0 | 2 | Inspect each one now |
| Guides that answer a real search | 8 | 4 | Link from indexed pages, sharpen the opening |
| Tag and filter pages | 14 | 6 | Remove from the sitemap or mark noindex |
| Near-duplicate comparison pages | 8 | 2 | Merge into one stronger page |
| **Total** | **30** | **14** | **44** |

Only 14 of the 44 matter. The other 30 are pages you were asking Google to consider without a good reason.

## Fix the pages that matter

- **Key pages first.** Open each in the URL Inspection tool and check that it isn’t blocked by robots.txt, marked noindex or pointing its canonical at another page. Google suggests this tool for important pages.
- **Guides next.** Add a link where an indexed page already leads the reader to the guide’s question, and make the first paragraph answer it. If a guide gets impressions but no clicks once indexed, [check what the search result is missing](/blog/search-console-top-position-no-clicks).
- **Stop sending the rest.** Google asks you to include the URLs you want in its search results in your sitemap, so list only canonical pages you want found. [Google’s sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- **Merge near-duplicates.** Comparison pages that say the same thing compete with each other; one page per question gives Google one clear page to index. [Check whether a query deserves its own page](/blog/which-search-query-deserves-a-new-page) before you write another.

Requesting indexing through URL Inspection has a quota, and asking again for the same URL won’t get it crawled faster, so spend requests on key pages and new guides, not on tag pages. [Google’s recrawl guide](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

The report itself shows when it was last updated, often a few days ago; live inspection gives a page’s current status.

## Check again in two weeks

Compare the same four groups after two weeks. Key pages should be indexed; guides should move from discovered to crawled to indexed as links reach them; the dropped pages should leave the report. If important pages are still crawled but not indexed after you’ve ruled out technical blocks, the page probably doesn’t yet answer its question better than what Google already has.

Bring your list of unindexed URLs, grouped by page type, to [Ilias Ism’s AI mentor to decide which pages to fix](/chat/ilias-ism).
