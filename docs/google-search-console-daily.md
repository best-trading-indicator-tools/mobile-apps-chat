# Daily search-engine check (Dave's Mac, Claude in Chrome)

Bing IndexNow runs from the cloud (`search-indexing.yml`, 23:37 and 11:37 UTC), but neither Google Search Console nor Bing Webmaster Tools is reachable from there yet. This local scheduled task, `gimmethesauce-seo-daily` in the Claude desktop app, runs every day at 08:07 Paris on Dave's Mac using his signed-in Chrome. It submits today's articles, reads the Google and Bing numbers, and adds a dated "Search engines" entry to [the editorial performance log](editorial-performance.md). The daily editorial run reads that log before choosing topics, so this is how search data changes what gets written. It complements the cloud editorial task; it does not replace it.

Chrome and the desktop app must be open. An expired Google or Microsoft session, a CAPTCHA or a modal dialog stops the run until Dave handles it. A missed run catches up once when the Mac wakes.

## What the task does

1. **Context.** Pull `main`, run `npm run blog:queue` (the edition calendar) and read the last entries of `docs/editorial-performance.md`. Note today's released articles (Paris date) from `src/data/blog.generated.json` and check they return HTTP 200 and appear in the live sitemap.
2. **Google Search Console** (property `https://gimmethesauce.com/`; there is no domain property).
   - Sitemaps: status, last read date, discovered pages. Resubmit `sitemap.xml` only if the last read is older than the newest article.
   - URL Inspection for each of today's articles. Request indexing only if it is not already on Google.
   - Page indexing: indexed and not-indexed counts by reason, and the not-indexed `/blog/` URLs. Request indexing for at most 3 not-indexed released articles a day, oldest first, skipping any requested in the last 7 days (see the log).
   - Performance, last 28 days: totals, top 10 queries, top 10 pages, and the same with a `/blog/` page filter.
   - On Mondays, also compare the last 28 days with the previous 28.
3. **Bing Webmaster Tools.**
   - Search Performance totals and top pages/queries; Sitemaps last crawl; IndexNow receipts.
   - URL Inspection of the homepage and one or two recent articles. Until Bing reports the homepage indexed, request indexing of the homepage and submit today's articles plus any released URL not yet submitted through URL Submission (100 a day quota; never resubmit the same URL within 7 days).
4. **Log and adjust.** Add a short dated "Search engines" entry to `docs/editorial-performance.md` with numbers only (no exports), what was submitted, and an adjustment line that applies the decision rules in that file. Commit only that file with a clear message and push to `main` (docs-only changes do not trigger a deploy). If an adjustment needs an article change, write it as a concrete instruction in the entry for the editorial run; do not edit articles from this task.
5. **Report.** Google and Bing numbers versus the previous entry, what was submitted, the adjustment, and anything that failed.

Never change Search Console or Bing settings, users, or verification. Search-engine receipt does not guarantee indexing or ranking.

## Fully unattended alternative

- **Bing:** add a `BING_WEBMASTER_API_KEY` repository secret (Bing Webmaster Tools → Settings → API access). `search-indexing.yml` then prints Bing stats in the cloud. The Mac task still handles URL Inspection and URL Submission.
- **Google:** a Search Console API service account added to the property can read performance data and submit the sitemap from GitHub Actions. It cannot request indexing for individual articles. Set it up only if Dave adds the key as a GitHub secret.
