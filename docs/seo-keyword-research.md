# Keyword research round

Dave's rule, December 4, 2026: before an article is written, a process looks at what people search (Google Keyword Planner, Google Trends, autocomplete, Reddit, Quora), and articles are written from that. This is the process. Its output is [`content/seo-keywords.json`](../content/seo-keywords.json), the only list an article may be written from ([Demand first](blog-editorial.md#demand-first-since-december-4-2026)).

**When.** Every Monday, and any day `npm run blog:keywords` reports fewer than 14 open article keywords. The 06:30 editorial task runs it before choosing the article. One round takes about 20 minutes.

**Two lists.** [`docs/seo-keyword-candidates.json`](seo-keyword-candidates.json) holds phrases seen somewhere and not measured yet. `content/seo-keywords.json` holds measured keywords. Use `npm run blog:research` for both; never edit either by hand.

## The round

1. **Seeds.** Take 10 seeds: the topics of the last week's best Search Console queries, the open keyword families (`npm run blog:keywords`), and two topics the site has not covered. Seeds are short product words a maker would type ("app monetization", "saas pricing"), not article titles.

2. **Google Keyword Planner** (Dave's Chrome, his Google Ads account, already signed in; free). Open `https://ads.google.com/aw/keywordplanner/home`, then **Discover new keywords**. Set the location to **United States** and the language to **English** (they default to France and French). Enter the 10 seeds and get results. The table is sorted by monthly searches and shows ranges, because no campaign runs: `10-100`, `100-1K`, `1K-10K`, `10K-100K`. Read every idea at `100-1K` or more (a few hundred rows, 100 per page; the rows load as you scroll). Save the ones a maker would search:
   `npm run blog:research -- add keyword-planner --google=1K-10K "phrase" "phrase"`
   Ignore the "three month change" and "YoY change" columns: with ranges they only show -90% or +900%. Never create a campaign, change billing or change an account setting. Do not download the CSV; read the table. Each lookup leaves a draft named "Plan from <date>" in the account's plan list: it runs nothing and costs nothing, leave it.

3. **Other places people ask.** Each one only proposes phrases; none proves volume.
   - **Autocomplete:** `npm run blog:research -- suggest "seed" "seed"` prints what Google completes after each seed. Most lines are off topic (jobs, agencies, other countries). Save the useful ones with `add autocomplete "phrase"`.
   - **Quora** (Dave's Chrome, signed in): `https://www.quora.com/search?q=<seed>&type=question`. A question with many answers and followers is a real question. Save its search wording, with the counts: `add quora --signal="119 answers, 361 followers" "best app marketing strategies"`.
   - **Reddit:** `npm run blog:research -- reddit` lists the month's most discussed posts of r/SaaS, r/startups, r/SideProject, r/iOSProgramming, r/microsaas, r/AppBusiness and r/indiehackers (other subreddits as arguments, `--days=30`, `--top=15`). It reads Arctic Shift, a free public archive of Reddit posts: no key, no account, no cost. reddit.com itself is refused in Claude in Chrome and refuses direct requests; do not work around that. Look for the question that comes back in several subreddits and save its search wording: `add reddit --signal="r/startups 89 comments" "how to get first users"`. Never a paid connector (Dave, Dec 4 2026: research goes through his Chrome, Computer Use or free APIs).
   - **Hacker News:** `npm run blog:research -- hn "seed"` lists Ask HN questions of the last two years by points (free Algolia search). Thin for app marketing; useful for SaaS and developer tools. `add hn --signal="120 points" "phrase"`.
   - **Search Console and Bing** (the 08:07 SEO task, step 4b): queries with impressions that no page answers. `add search-console "phrase"`.

4. **Google's range for the phrases from step 3.** In Keyword Planner, **Get search volume and forecasts**, paste the phrases (comma separated), then set the location to United States on the result page (it opens on France). Record each range: `add <source> --google=100-1K "phrase"`. A phrase Google shows at `10-100` or does not know is recorded as measured and set aside: `measure article "phrase" - - --google=10-100`.

5. **Google Trends** (Dave's Chrome): compare up to five candidates on `https://trends.google.com/trends/explore?geo=US&date=today 12-m&q=a,b,c`. Use it to rank candidates of the same range and to see a rising or falling line. Its "related queries" are mostly noise for these topics, so do not take keywords from them. Compare several terms at once: a single-term lookup uses one of the ten free lookups of the Glimpse extension.

6. **Volume and difficulty**, from free sources only (Dave, Dec 4 2026: Keyword Planner, Trends, Quora and Reddit are free, so no paid keyword database). Volume is the lower bound of Google's Keyword Planner range. Difficulty is judged by opening Google's first page for the phrase: forums, small blogs or pages that do not answer the search mean the keyword is winnable; only large brands means skip. For the 30 to 50 strongest candidates (`npm run blog:research` lists them, strongest first), record each one:
   `npm run blog:research -- measure article "saas marketing strategy" 210 7`
   Kinds are `article`, `tool` (a calculator or a roast tool), `glossary`, `page` (an existing section such as `/ideas`, with `--target=/ideas`) and `mentor` (`--target=/chat/<slug>`). The command sets `open` when the keyword clears the bar (50 searches a month, difficulty 30 or less) and `skip` otherwise. Write `-` for a number the database does not know.
   - **Numbers recorded before this rule** (259 keywords measured on Dec 4, 2026 with a keyword database) keep their volume and difficulty. That database understated broad phrases ("app ideas" 70, "cpm calculator" 10, where Keyword Planner shows `1K-10K` and `10K-100K`), so Google's lower bound counts as the volume when it is higher.
   - **Recording without a difficulty.** A candidate with a Google range of `100-1K` or more is recorded `measure article "phrase" - - --google=100-1K` after the first-page check above; when only large brands rank, add `--skip`.

7. **One page per search.** Before recording a keyword as open, look for a keyword that asks the same thing in other words ("app monetization", "mobile app monetization", "how to monetize an app"). Keep the easiest one open, and record the others with `--skip --note="Answered by the … article"`, naming in the open keyword's note the wording the title must contain. A keyword an existing page already answers is recorded `live` with `--target`.

8. **Drop** what a maker would never search or what the site should not answer: `npm run blog:research -- drop "phrase"`.

Commit both files with the day's article. The candidates file is under `docs/`, so a research-only commit does not deploy.

## What the first round found (December 4, 2026)

- Keyword Planner returned 3,531 ideas for ten seeds, 328 of them at 100 searches a month or more. The largest pocket near the site's subject is ideas: "app ideas" and "startup ideas" at `1K-10K`, with dozens of variants at `100-1K`. Google Trends agrees: over twelve months "app ideas" averages 56 against 5 for "saas ideas" and 3 to 4 for "app store optimization" and "ugc ads".
- Calculators carry the largest single searches: "cpm calculator" `10K-100K`, "calculate roas" 2,400, "roas calculator" `1K-10K`, "stripe fees calculator" `1K-10K`.
- Names have demand the database missed: "roy lee cluely" `1K-10K`; "marc lou", "connor burd", "blake anderson cal ai", "cal ai revenue" and "cluely revenue" at `100-1K`. The mentor pages already earn most of the site's impressions.
- Of 166 phrases the database had set aside, not known or left open without a Google range, Google showed 36 at `100-1K` or more and 95 at `10-100`; 35 it did not know either.
