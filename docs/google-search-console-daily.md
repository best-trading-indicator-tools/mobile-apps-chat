# Daily search-engine check (Dave's Mac, Claude in Chrome)

Bing IndexNow runs from the cloud (`search-indexing.yml`, 23:37 and 11:37 UTC), but neither Google Search Console nor Bing Webmaster Tools is reachable from there yet. This local scheduled task, `gimmethesauce-seo-daily` in the Claude desktop app, runs every day at 08:07 Paris on Dave's Mac using his signed-in Chrome. It submits today's articles, reads the Google and Bing numbers, and adds a dated "Search engines" entry to [the editorial performance log](editorial-performance.md). The daily editorial run reads that log before choosing topics, so this is how search data changes what gets written. It complements the cloud editorial task; it does not replace it.

In Dave's Chrome, the default Google account has no access to the Search Console property: open it with `?authuser=daveatt.attias%40gmail.com`. Two Chrome instances can be connected, and the Yandex session may live only in the second one (`list_connected_browsers`, `select_browser`).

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
3b. **Yandex Webmaster** (site verified Nov 18 by `public/yandex_ee7197915c893e67.html`; keep that file). Read the search and indexed-page totals, add `sitemap.xml` once the Sitemap tool accepts input again, and send up to 10 URLs a day to Reindex pages: today's articles first, then important pages not sent before. Login is Yandex ID through Google (daveatt.attias@gmail.com); the Google button opens a popup the task cannot drive, so a signed-out session is reported as "Needs Dave".
4. **Errors and fixes.** Run `npm run seo:health`, a free crawl of every live sitemap URL. It checks status codes, redirects, noindex, canonical, robots.txt, duplicate titles and descriptions, and broken internal links. It also counts the internal links into every sitemap page, leaving out the header and footer menus: a page no other page links to is a warning, and pages linked from a single page are listed under "LINKED FROM ONE PAGE ONLY" (those are the pages Google leaves at "Discovered – currently not indexed"). It fetches `/` and `/blog` a second time with Bingbot's user agent, because Bingbot, Yandex and social previews get a separately rendered `<head>` (on Nov 28, 2026 theirs gave the homepage the canonical `/index`, which kept it out of Bing). Then read what the engines report:
   - Google: the Pages report (each error reason and its example URLs), sitemap errors, and the Enhancements and structured-data errors.
   - Bing: sitemap errors, Site Explorer errors, and Recommendations.

   Sort each issue into one of three groups.
   - **Fix in code:** a sitemap URL that returns 404, redirects or carries noindex; a broken internal link; a moved page that needs a permanent redirect; a wrong or duplicate canonical; a duplicate or missing title or description; a structured-data error; a sitemap page that no page, or only one page, links to (add a link from a related page: see `relatedApps`, `moreIdeas` and `founderAppProfile` for the pattern, and `tests/internal-links.test.ts`). Fix at the source (the page, its metadata, `src/app/sitemap.ts`, `scripts/build-search-sitemap.mjs`, or `redirects()` in `next.config.ts`), never in generated files.
   - **Expected:** private pages with noindex. Old 2024 URLs from the domain's previous owner returning 404, unless a current page matches and the URL still has links. A "Page with redirect" that is intentional.
   - **Editorial:** "Discovered" or "Crawled – currently not indexed" articles. Handle them through the indexing requests above and the adjustment line.

   Fix at most 5 issues a run. Add a regression test where one fits, then run:
   - `npx tsc --noEmit`
   - `npm test`
   - `npm run integrations:check`
   - eslint on the changed files
   - `npm run blog:links` if a blog source changed

   Push the fixes together with the log entry, in one push to `main`, which deploys. Wait for that commit's deploy, then rerun `npm run seo:health`. Click "Validate fix" in Google for each fixed reason, and submit the fixed URLs in Bing URL Submission.

   If a check fails or the fix is unclear, discard that change and log it as "Needs Dave". Never delete or unpublish a page, add noindex to silence an error, rewrite article text, or touch knowledge files from this task.
4b. **New searches.** Run `npm run blog:keywords -- "<query>" …` on every Google or Bing query with 5 or more impressions in the 28-day view. Save the ones reported "not measured yet" with `npm run blog:research -- add search-console "<query>" …` and list them in the log entry under "Queries to measure". The editorial run measures them in its [keyword research round](seo-keyword-research.md). Do not edit `content/seo-keywords.json` from this task.
5. **Log and adjust.** Add a short dated "Search engines" entry to `docs/editorial-performance.md` with numbers only (no exports), what was submitted, and an adjustment line that applies the decision rules in that file. Commit it with any fixes from step 4 and push once to `main` (a docs-only push does not deploy). If an adjustment needs an article change, write it as a concrete instruction in the entry for the editorial run; do not edit articles from this task.
6. **Report.** Google and Bing numbers versus the previous entry, what was submitted, errors found and fixed, the adjustment, and anything that failed.

Never change Search Console or Bing settings, users, or verification. Search-engine receipt does not guarantee indexing or ranking.

## Fully unattended alternative

- **Bing:** add a `BING_WEBMASTER_API_KEY` repository secret (Bing Webmaster Tools → Settings → API access). `search-indexing.yml` then prints Bing stats in the cloud. The Mac task still handles URL Inspection and URL Submission.
- **Google:** a Search Console API service account added to the property can read performance data and submit the sitemap from GitHub Actions. It cannot request indexing for individual articles. Set it up only if Dave adds the key as a GitHub secret.
