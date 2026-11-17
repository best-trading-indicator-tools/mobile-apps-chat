# Editorial performance log

Private. The daily editorial run reads this before choosing topics, adds one dated entry, and records any adjustment. Keep entries numeric and short. No visitor IDs, message text or private analytics exports.

## Data sources

| Source | What it answers | How it's read |
| --- | --- | --- |
| DataFast | Which blog and tool pages get visitors, from which source (Google, Bing, AI assistants, X), and the `article_view`, `content_mentor_click` and `tool_interacted` goals | `npm run blog:performance` (in the cloud session, prefix `NODE_USE_ENV_PROXY=1` so the proxy injects the token) |
| Bing IndexNow | Whether Bing received new and changed URLs | `search-indexing.yml` job log, twice a day |
| Bing Webmaster Tools | Impressions, clicks, queries, pages and indexed count on Bing | `search-indexing.yml` job log, once the `BING_WEBMASTER_API_KEY` secret exists. Until then, and for URL inspection, the daily Mac Chrome task |
| Google Search Console | Impressions, clicks, queries and indexing on Google | Dave's daily Mac Chrome task (`docs/google-search-console-daily.md`), which adds a "Search engines" entry below; the cloud has no access |

## Decision rules

Act on evidence, not on one day of noise. Pages under four weeks old are still being discovered.

- **No search entrances yet (median article age under 28 days):** keep the planned mix. Check indexing signals: IndexNow receipts, the sitemap, and Bing or Google indexed counts when available.
- **A page gets search entrances or impressions:** note the page and the queries. Prefer a follow-up that answers the next question in that topic, and improve the page itself if a query isn't answered in its opening.
- **A section gets search entrances while another gets none after four weeks:** shift new articles toward the section that is being found. Keep at least one guide a week in each active section.
- **Many impressions, few clicks (Bing or Google):** rewrite the title and summary of that page for the query. Keep its URL and date and set `updated`.
- **Visitors but no `content_mentor_click` or `tool_interacted`:** check that the inline mentor link sits at the decision point and that the tool link is visible early.
- **AI-assistant referrals (ChatGPT, Perplexity, Claude):** record which page was cited and what kind of answer it gives. Favor that format.
- **A released article stays "Discovered – currently not indexed" or Search Console shows "Referring page: none detected":** give it a genuine contextual link from an indexed article on the next edition (the normal backlink review, not a forced link). The Mac task requests indexing once.
- **Bing shows "Discovered but not crawled" while IndexNow returns 200:** IndexNow receipt is not a crawl. The Mac task submits new articles through Bing URL Submission (100 URLs a day) until Bing reports indexed pages.

## Log

### 2026-11-13: baseline

- 22 articles released, median age 5 days. 8 queued.
- Last 28 days: 955 site visitors. Sources: X 806, Direct 141, Google 18, Bing 0. Google visitors land on the homepage, `/start` and mentor chats (brand searches).
- Blog and tool pages: about 40 visitors, all from direct or internal links. **Search and AI-assistant entrances to blog or tool pages: 0.**
- Goals, 28 days: `article_view` 22 (7 visitors), `content_mentor_click` 12 (6 visitors), `tool_interacted` 1.
- Bing IndexNow: HTTP 200 every night since November 10 (10, 6 and 10 URLs).
- Adjustment: none yet; too early. Next checks: Bing Webmaster indexed count once the key is added, and Search Console coverage from the Mac task.

### 2026-11-13: search engines (Mac Chrome task, first run)

- Google Search Console (`https://gimmethesauce.com/` URL-prefix property; there is no domain property), last 28 days: 8 clicks, 366 impressions, CTR 2.2%, average position 12. Impressions come almost entirely from founder-name searches landing on `/chat/<slug>` (top: Henry Langmack 15, Dharmesh Shah 10, Matt Moss 8, Ilias Ism 8).
- Blog pages on Google: 12 impressions, 0 clicks, average position 37 (`app-store-conversion-traffic-mix` 5, `google-play-closed-test-tester-left` 4).
- Google indexing: 78 indexed, 25 not indexed (23 "Discovered – currently not indexed", 2 "Crawled – currently not indexed"). Sitemap read Nov 13, 120 URLs. Today's two articles were already indexed the same day. `creator-retainer-revenue-share-break-even` (Google saw no referring page) and `scheduled-cancellations-vs-churn` were not indexed: indexing requested for both.
- Bing: 0 impressions, 0 clicks. Sitemap last read Nov 3 (69 of 120 URLs): resubmitted. IndexNow receipts are fine (276 URLs since Nov 4), but every inspected blog URL is "Discovered but not crawled". The homepage still carries Bing's record of the domain's previous owner: last crawl Nov 8 2024, NOINDEX. The domain was registered on Oct 29 2026; the live site has no noindex. Homepage recrawl requested, and 99 URLs sent through URL Submission (all released articles, topic hubs, `/blog`, `/advertise`, mentor chats A–T). The remaining 20 sitemap URLs go tomorrow.
- Adjustment: none to the topic mix yet. Blog articles are not being found yet; mentor pages are, on founder names. For the next editions, add a contextual link to the two unindexed articles where a reader's next question genuinely leads there.

### 2026-11-14: daily review (cloud)

- 24 articles released, median age 6 days. 6 queued.
- DataFast, last 28 days: 959 site visitors (X 808, Direct 143, Google 18). 21 blog or tool pages had visitors, 55 visitors on those pages. Search and AI-assistant entrances to blog or tool pages: 0. Last 7 days: 170 visitors, 25 on blog or tool pages, still 0 from search.
- Goals, 28 days: `article_view` 22 (7 visitors), `content_mentor_click` 12 (6), `tool_interacted` 1.
- Bing IndexNow (23:37 UTC run): HTTP 200 for 6 URLs, 5 article URLs. Bing Webmaster stats: skipped, no API key yet.
- Adjustment, following the Nov 13 Search Console entry: the only blog impressions were on App Store conversion (5) and Google Play testing (4), so the November 18 app guide answers the next Play question (more testing required before production). The November 8 Play closed-test guide links to it. The November 18 SaaS guide gives the still-unindexed `scheduled-cancellations-vs-churn` a new contextual incoming link. That keeps app-review and subscriptions for a second day in a row; acquisition and activation come back on November 19.

### 2026-11-14: search engines (Mac Chrome task)

- Google Search Console, last 28 days (data still ends Nov 10, unchanged since Nov 13): 8 clicks, 366 impressions, CTR 2.2%, average position 12. Top queries are still founder names (Henry Langmack 15, Dharmesh Shah 10, Matt Moss 8, Ilias Ism 8). Top pages: homepage 3 clicks / 28 impressions; `/chat/david-im` 23, `/chat/henry-langmack` 21 and `/chat/matt-moss` 19 impressions with 0 clicks.
- Blog pages on Google: 12 impressions, 0 clicks, average position 37.1 (`app-store-conversion-traffic-mix` 5, `google-play-closed-test-tester-left` 4, three others 1 each). Blog queries: "app store conversion rate" 3, "app store conversion" 1, "app store conversion tracking" 1, "$60 a month" 1.
- Google indexing: sitemap read Nov 14, 122 URLs, no resubmission. The Pages report still shows 78 indexed / 25 not indexed (23 "Discovered", 2 "Crawled"), but live URL Inspection now finds every not-indexed article on Google: today's two articles, `creator-retainer-revenue-share-break-even` and `scheduled-cancellations-vs-churn` (requested Nov 13), `google-play-halt-staged-rollout` and `vibe-coded-saas-paid-pilot`. The rest of the not-indexed list is mentor chats, topic hubs and utility pages. No indexing requests today.
- Bing: 0 impressions, 0 clicks. Sitemap last crawled Nov 13 (120 URLs). IndexNow: 296 URLs received since Nov 4, today's two articles received at 00:40. The homepage still shows the previous owner's record (last crawl Nov 8 2024, NOINDEX). Its recrawl was requested Nov 13, so it was not requested again. `stripe-checkout-session-timeout-retry` is still "Discovered but not crawled". URL Submission: 22 URLs accepted (today's two articles, the last 4 mentor chats after `tobi-lutke`, and 16 tool, directory and utility pages). Every sitemap URL has now been submitted once; quota used 22/100.
- Adjustment: blog search demand so far is "app store conversion rate". For the next edition, `app-store-conversion-traffic-mix` should answer that query in its first two sentences: what the App Store conversion rate measures (product page views to first-time downloads in App Store Connect) and why the overall rate can drop while each source holds. Keep its URL and date and set `updated`. Give the next App Store guide a contextual link to it. No topic-mix change while the median article age is under 28 days. For Bing, submit only new articles from tomorrow on, and request the homepage recrawl again on Nov 16 if it still shows the 2024 NOINDEX record.

### 2026-11-15: daily review (cloud)

- 26 articles released, median age 6 days. 6 queued.
- DataFast, last 28 days: 972 site visitors (X 815, Direct 149, Google 18). 56 visitors on blog or tool pages. Search and AI-assistant entrances to blog or tool pages: still 0 (also 0 in the last 7 days).
- Goals, 28 days: `article_view` 22 (7 visitors), `content_mentor_click` 12 (6), `tool_interacted` 1.
- Adjustment, following the Nov 14 search-engine entry: `app-store-conversion-traffic-mix` now answers "app store conversion rate" in its first two sentences, using Apple's definition (total downloads and pre-orders divided by unique-device impressions, which include product page views). The Nov 14 note said "product page views to first-time downloads"; that is not Apple's metric. The summary was updated too, and the URL, title and date are unchanged, with `updated: 2026-11-15`. The November 19 App Store guide splits that rate into conversion and page open rate and links back to it. The page in turn links forward at its "what search visitors see" step. Acquisition and activation return as planned.

### 2026-11-15: search engines (Mac Chrome task)

- Google Search Console, last 28 days (data now runs to Nov 13): 9 clicks, 411 impressions, CTR 2.2%, average position 11.9 (Nov 14: 8 / 366 / 2.2% / 12). Top queries are still founder names (Henry Langmack 16, Dharmesh Shah 11, Matt Moss 8, Ilias Ism 8, Jacob Rodri 7, Sarah Perl 6). Top pages: homepage 3 clicks / 31 impressions; `/chat/alex-slater` 1 / 17; `/chat/nikita-bier`, `/chat/alexxgrowth`, `/chat/oliver-brocato`, `/chat/nicole` and `/start` 1 click each; `/chat/henry-langmack` 24 and `/chat/david-im` 23 impressions with 0 clicks.
- Blog pages on Google: 24 impressions, 0 clicks, average position 22.9 (Nov 14: 12 impressions, position 37.1). `google-play-closed-test-tester-left` 9 impressions at position 4.7, `app-store-conversion-traffic-mix` 7 at 53.9, `local-social-app-match-density` 4 at 15.2, four others 1 each. Blog queries: "sharetribe" 3 (position 10.7), "app store conversion rate" 3 (56.7), "halt rollout google play" 1 (8.0), "$60 a month" 1, "app store conversion" 1, "app store conversion tracking" 1.
- Google indexing: sitemap read Nov 15, 124 URLs, no resubmission. Today's two articles (`app-store-phased-release-pause`, `saas-referral-credit-trigger`) were already on Google at 08:15. The Pages report is unchanged at 78 indexed / 25 not indexed (23 "Discovered", 2 "Crawled"); its only blog URLs are `creator-retainer-revenue-share-break-even` and `scheduled-cancellations-vs-churn`, and live URL Inspection finds both on Google. No indexing requests today.
- Bing: 0 impressions, 0 clicks (data to Nov 12). Sitemap last crawled Nov 13, 69 URLs discovered in the sitemap row. IndexNow: 304 URLs received since Nov 4; today's two articles received at 00:39. The homepage still shows the previous owner's record (last crawl Nov 8 2024, NOINDEX); recrawl was requested Nov 13, so not again today. `stripe-checkout-session-timeout-retry` is still "Discovered but not crawled". URL Submission: today's two articles accepted (2/100).
- Adjustment: app-review is the section Google is finding first. `google-play-closed-test-tester-left` reaches position 4.7 with 0 clicks on 9 impressions; that is too few to rewrite, so leave its title alone and check on Nov 22. If it passes 30 impressions with no click, rewrite the title and summary around the tester-count question and set `updated`. `google-play-halt-staged-rollout` got its first query ("halt rollout google play", position 8): make sure the Nov 18 Play guide links to it in context. "app store conversion rate" is still at position 57; the Nov 15 rewrite has not been recrawled, so do not change that page again before Nov 22. "sharetribe" on `local-social-app-match-density` is a brand search; no follow-up. No topic-mix change while the median article age is under 28 days. For Bing, request the homepage recrawl again on Nov 16 if it still shows the 2024 NOINDEX record, and submit only new articles.

### 2026-11-16: daily review (cloud)

- 28 articles released, median age 7 days. 6 queued.
- DataFast, last 28 days: 990 site visitors (X 822, Direct 160, Google 18). 57 visitors on blog or tool pages. Search and AI-assistant entrances to blog or tool pages: still 0. Last 7 days: 150 visitors, 13 on blog or tool pages.
- Goals, 28 days: `article_view` 22 (7 visitors), `content_mentor_click` 12 (6), `tool_interacted` 1.
- Bing IndexNow (23:38 UTC run): HTTP 200 for 11 URLs, 6 article URLs. Bing Webmaster stats: skipped, no API key yet.
- Adjustments, following the Nov 15 search-engine entry:
  - App-review is the section Google finds first, so the November 20 app guide covers Google Play's internal, closed and open tracks. It links to the closed-test guide (position 4.7), the production-access guide and the halted-rollout guide. The closed-test guide now links forward to it.
  - The November 18 Play production guide now links in context to `google-play-halt-staged-rollout`, which got its first query.
  - `app-store-conversion-traffic-mix` left alone until Nov 22, as planned.
  - Threshold check: the Nov 15 rule "30 impressions with no click, then rewrite" is too early. At a 5% expected CTR, 30 impressions bring zero clicks 21.5% of the time; under 5% needs about 59 impressions (about 149 at 2%). Use the site's own CTR for pages at similar average positions and rewrite only past that threshold. The November 20 SaaS guide explains the calculation.

### 2026-11-16: search engines (Mac Chrome task)

- Google Search Console, last 28 days (data still ends Nov 13, unchanged since Nov 15): 9 clicks, 411 impressions, CTR 2.2%, average position 11.9. Top queries are still founder names (Henry Langmack 16, Dharmesh Shah 11, Matt Moss 8, Ilias Ism 8, Jacob Rodri 7, Sarah Perl 6, Lino Leighton 5, "developer marketing" 5). Top pages: homepage 3 clicks / 31 impressions; `/chat/alex-slater` 1 / 17; `/chat/nikita-bier`, `/chat/alexxgrowth`, `/chat/oliver-brocato`, `/chat/nicole`, `/start` and one research source-notes page 1 click each; `/chat/henry-langmack` 24 and `/chat/david-im` 23 impressions with 0 clicks. Monday comparison: no data before Nov 2, so the previous 28 days are empty.
- Blog pages on Google: 24 impressions, 0 clicks, average position 22.9, same as Nov 15 (`google-play-closed-test-tester-left` 9, `app-store-conversion-traffic-mix` 7, `local-social-app-match-density` 4, four others 1 each). Blog queries unchanged: "sharetribe" 3, "app store conversion rate" 3, "halt rollout google play" 1, "$60 a month" 1, "app store conversion" 1, "app store conversion tracking" 1.
- Google indexing: sitemap read Nov 16, 127 URLs, no resubmission. Today's two articles (`app-store-custom-product-page-creator-link`, `saas-email-confirmation-drop-off`) were already on Google at 08:10. Pages report (last update Nov 13): 86 indexed / 33 not indexed (31 "Discovered", 2 "Crawled"); Nov 15: 78 / 25. Not-indexed blog articles: `first-ten-users-no-marketing-budget` (Nov 8, live inspection "URL is unknown to Google", no referring page), `app-store-screenshot-majority-check` (Nov 9, "Discovered", no referring page) and `stripe-new-price-existing-subscribers` (Nov 9, "unknown to Google", no referring page). Indexing requested for all three today. The rest of the list is mentor chats, two topic hubs and utility pages.
- Bing: 0 impressions, 0 clicks (data to Nov 13). Sitemap last crawled Nov 13, 69 URLs in the sitemap row (189 discovered across 2 known sitemaps). IndexNow: 307 URLs received since Nov 4; today's two articles received at 00:39. The homepage still shows the previous owner's record (last crawl Nov 8 2024, NOINDEX): indexing requested again today (previous request Nov 13). `app-store-phased-release-pause` (Nov 15) is "Discovered but not crawled". URL Submission: today's two articles and `/chat/mubbu` (new in the sitemap, never submitted) accepted; quota used 4/100 with the homepage.
- Adjustment: no topic-mix change; median article age is still under 28 days and Google's blog data has not moved since Nov 15. Google reports no referring page for the three unindexed articles even though indexed guides already link to them, so add one more genuine contextual link each from an upcoming edition, only where the reader's next question leads there: the November 19 App Store guide (`app-store-impressions-vs-product-page-views`) to `app-store-screenshot-majority-check` at the step where screenshots decide the product-page conversion; the November 18 SaaS guide (`saas-pause-instead-of-cancel`) or November 17 (`saas-failed-payment-after-last-retry`) to `stripe-new-price-existing-subscribers` where a price change for existing subscribers comes up; and an acquisition guide in the next queued edition to `first-ten-users-no-marketing-budget`. Keep `app-store-conversion-traffic-mix` and `google-play-closed-test-tester-left` unchanged until Nov 22, as planned. The queue ends on November 20: November 21 onward has 0 of 2 articles. For Bing, keep requesting the homepage every 3 days while it shows the 2024 NOINDEX record (next: Nov 19) and submit only new URLs.

### 2026-11-16: SEO/GEO release submissions (Mac Chrome, after deploy of 2d5a8ae)

- Released founder profiles on all 76 `/chat/*` pages (new titles and descriptions), `/llms.txt`, glossary (27), playbooks (10), apps (46), comparisons (4), `/revenue-index`, `/methodology`, `/press`. Live sitemap: 221 URLs (was 127). See `docs/seo-geo-peptiq-lessons.md`.
- Google: sitemap resubmitted. Indexing requested for `/revenue-index`, `/glossary`, `/playbooks`, `/apps`, and a recrawl for `/chat/henry-langmack` and `/chat/david-im` (impressions with 0 clicks under the old "Chat with" title). Quota exceeded at `/vs`, so it was not requested; request it with the next free slots.
- Bing: sitemap resubmitted (processing). URL Submission: all 94 new URLs accepted; quota used 98/100 today.
- IndexNow (`search-indexing.yml` dispatched): HTTP 200 for 206 changed URLs, checkpoint saved.
- Next: from Nov 22, compare clicks and CTR on `/chat/*` pages against the Nov 16 baseline (Henry Langmack 24 impressions, David Im 23, 0 clicks). The four calculators release on Nov 17, 19, 21 and 23; submit each on its release day.
- Later on Nov 16: shared site header/footer released on every public page, plus a new `/security` page (Security & privacy) and `/.well-known/security.txt`. Bing URL Submission: `/security` and `/trust` accepted (quota 100/100 used). IndexNow dispatched for all changed pages. Google's indexing quota was still exhausted, so **request indexing for `/security` and `/vs` on Nov 17** before any other URL.
- Evening of Nov 16: released `/benchmarks` (11 metric pages + 8 category pages), `/questions` (267 sourced answers), `/templates` (5 niche-aware templates), `/debates` (7), `/about`, `/changelog`, MCP install pages `/connect/{claude-code,codex,cursor,vscode,claude,chatgpt,gemini-cli,opencode}` and `/connect/tools`, plus `/llms-full.txt`, `/data/*.csv|json` and `/.well-known/mcp/server-card.json`. All are in the sitemap; IndexNow covers them after deploy. **On Nov 17, after `/security` and `/vs`, request Google indexing in this order:** `/benchmarks`, `/questions`, `/templates`, `/benchmarks/paywall-conversion-rate`, `/benchmarks/meta-ads`, `/connect/tools`, `/about`, then the remaining hubs as quota allows. Bing URL Submission on Nov 17: the same hubs plus the 11 metric pages. Leave the 267 question pages to the sitemap; don't spend manual quota on them. Also released later on Nov 16: `/paywalls` plus 15 niche galleries (`/paywalls/{niche}`, 331 Adapty paywalls + 8 SaaS pricing pages); IndexNow dispatched. **On Nov 17 add `/paywalls`, `/paywalls/health-fitness`, `/paywalls/finance` and `/paywalls/education` to the Google request list after `/templates`.** Night of Nov 16: added `/vs/grok`, `/vs/claude` and `/vs/gemini` (7 comparisons in all). **On Nov 17, request Google indexing for them right after `/vs`,** and add them to Bing URL Submission. Also released that night: `/benchmarks/check` (benchmark checker), `/trends` (weekly themes from The Mobile Takeaway notes), `/growth-iq` plus 3 quiz tracks with a public leaderboard, and `/connect/antigravity`. **On Nov 17, request Google indexing for `/benchmarks/check`, `/growth-iq` and `/trends` after the `/vs` pages**; add all four to Bing URL Submission. Score cards under `/growth-iq/p/` are noindex by design.

### 2026-11-17: daily review (cloud)

- 30 articles released. 6 queued before today's edition.
- DataFast: unavailable. Since Nov 17 the API answers HTTP 403 "Your account does not have API access" for the connected token, so `npm run blog:performance` fails. Dave needs to check API access in the DataFast dashboard. Until then this review relies on the Mac task's Search Console and Bing entries.
- Bing IndexNow (23:39 UTC run): HTTP 200 for 464 URLs, 6 article URLs (the jump is the Nov 16 SEO/GEO release). Bing Webmaster stats: skipped, no API key yet.
- Adjustments, following the Nov 16 search-engine entry:
  - The queued Nov 19 App Store guide now links to `app-store-screenshot-majority-check` where a new screenshot set is the fix.
  - The queued Nov 18 pause guide now links to `stripe-new-price-existing-subscribers` where price is the cancellation reason.
  - The new Nov 21 acquisition guide (Show HN) links to `first-ten-users-no-marketing-budget` at the "have users before you launch" step.
  - Sections vary again: the app guide is subscriptions (introductory offer types) and the SaaS guide is acquisition. `app-store-conversion-traffic-mix` and `google-play-closed-test-tester-left` are left unchanged until Nov 22.
