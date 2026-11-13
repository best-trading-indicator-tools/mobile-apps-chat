# Editorial performance log

Private. The daily editorial run reads this before choosing topics, adds one dated entry, and records any adjustment. Keep entries numeric and short. No visitor IDs, message text or private analytics exports.

## Data sources

| Source | What it answers | How it's read |
| --- | --- | --- |
| DataFast | Which blog and tool pages get visitors, from which source (Google, Bing, AI assistants, X), and the `article_view`, `content_mentor_click` and `tool_interacted` goals | `npm run blog:performance` (in the cloud session, prefix `NODE_USE_ENV_PROXY=1` so the proxy injects the token) |
| Bing IndexNow | Whether Bing received new and changed URLs | `search-indexing.yml` job log, twice a day |
| Bing Webmaster Tools | Impressions, clicks, queries, pages and indexed count on Bing | `search-indexing.yml` job log, once the `BING_WEBMASTER_API_KEY` secret exists |
| Google Search Console | Impressions, clicks, queries and indexing on Google | Dave's local Chrome task only (`docs/google-search-console-daily.md`); the cloud has no access |

## Decision rules

Act on evidence, not on one day of noise. Pages under four weeks old are still being discovered.

- **No search entrances yet (median article age under 28 days):** keep the planned mix. Check indexing signals: IndexNow receipts, the sitemap, and Bing or Google indexed counts when available.
- **A page gets search entrances or impressions:** note the page and the queries. Prefer a follow-up that answers the next question in that topic, and improve the page itself if a query isn't answered in its opening.
- **A section gets search entrances while another gets none after four weeks:** shift new articles toward the section that is being found. Keep at least one guide a week in each active section.
- **Many impressions, few clicks (Bing or Google):** rewrite the title and summary of that page for the query. Keep its URL and date and set `updated`.
- **Visitors but no `content_mentor_click` or `tool_interacted`:** check that the inline mentor link sits at the decision point and that the tool link is visible early.
- **AI-assistant referrals (ChatGPT, Perplexity, Claude):** record which page was cited and what kind of answer it gives. Favor that format.

## Log

### 2026-11-13: baseline

- 22 articles released, median age 5 days. 8 queued.
- Last 28 days: 955 site visitors. Sources: X 806, Direct 141, Google 18, Bing 0. Google visitors land on the homepage, `/start` and mentor chats (brand searches).
- Blog and tool pages: about 40 visitors, all from direct or internal links. **Search and AI-assistant entrances to blog or tool pages: 0.**
- Goals, 28 days: `article_view` 22 (7 visitors), `content_mentor_click` 12 (6 visitors), `tool_interacted` 1.
- Bing IndexNow: HTTP 200 every night since November 10 (10, 6 and 10 URLs).
- Adjustment: none yet; too early. Next checks: Bing Webmaster indexed count once the key is added, and Search Console coverage from the Mac task.
