---
name: gimmethesauce-editorial
description: Run or improve the GimmeTheSauce editorial desk, its maker articles and internal linking. Use for daily blog editions, existing-article revisions, mentor guide connections and publication checks in the private mobile-apps-chat repository. Not a general SEO audit or founder-research workflow.
---

# GimmeTheSauce editorial

Read the current repository's `AGENTS.md` and `docs/blog-editorial.md` before working. The latter is the canonical editorial and release procedure; follow its current version rather than a stale copy of this skill. Use Europe/Paris dates.

The private repository is `best-trading-indicator-tools/mobile-apps-chat`. An existing checkout is `/Users/dave/Documents/ChatGPT/character AI but for mobile app makers/work/integration-privacy-2026-11-01`. Inspect current `origin/main`, the publication calendar, git history, active workflows and deployment before writing. Use a clean checkout in a path without spaces for builds. Never expose private repository URLs, user examples, analytics, credentials or chat content in an article. Keep the separate founder research budget untouched.

Publish exactly one original, reviewed article every Paris calendar day, including weekends (since November 27, 2026), alternating app and SaaS topics. Check today and the next four dates with `npm run blog:queue`; fill the earliest empty date with one article. A revision does not fill a slot. Verify the live post and report any missing slot.

Demand first (since December 4, 2026; `docs/blog-editorial.md`, "Demand first"): run `npm run blog:keywords` and write for an open `article` keyword from `content/seo-keywords.json` (at least 50 US searches a month, difficulty 30 or less). Add `keyword:` to the front matter and set that keyword to `"status": "live"` with `"target": "/blog/<slug>"` in the same commit; the build refuses an article dated December 5, 2026 or later without one. Keywords come from the research round in `docs/seo-keyword-research.md` (Google Keyword Planner, Google Trends, autocomplete, Quora, Reddit, Search Console; every Monday and when fewer than 14 open article keywords remain): `npm run blog:research` keeps the candidates and records measurements. A candidate is never a reason to write. Name the keyword and its monthly searches in the commit message. The title contains that keyword, stays under about 60 characters and is not a question; the summary answers in one sentence. Link 3–5 `/glossary` terms, 2–3 `/questions` pages (topic hubs once they exist) and the matching `/course` module. Follow `docs/seo-overhaul.md` for the open SEO backlog. Preserve all source, visual, embargo and deployment checks for each article.

Choose a specific buyer question and answer it early. Check published and queued subjects to avoid duplicates. Match the format to the decision and verify primary sources, examples, arithmetic and caveats. Use reply-target lists as leads only; a drafted promotional reply is not evidence of a funnel's cause. Follow the documented original cover and review requirements for new posts.

For each new or revised article, perform all five internal-linking checks:

- Add a descriptive contextual link only where another guide answers the next question.
- Revisit older posts for a useful incoming link. Review the exact paragraph and destination; do not force a backlink or a reciprocal pair.
- Verify mentor expertise, the public chat destination and the editable article draft. Check released guide links in `get_persona_context.fieldNotes` and their absence before release. The chat introduction deliberately omits editorial recommendations.
- Add an inline task-specific AI mentor invitation when useful, retaining the final CTA and editable unsent draft.
- Maintain the article's topic section, decision note and topic introduction. Hubs require two distinct published guides; never fill a thin topic just to unlock it.

Run `npm run blog:links`; inspect incoming body links separately from related navigation. Review the new release date with `node scripts/audit-blog-links.mjs --date YYYY-MM-DD`. Check that future links, pages, covers, mentor tool results and sitemap entries remain embargoed. Preserve permanent URLs and original publication dates; use `updated` for a real substantive revision after publication.

For useful calculator or demonstration opportunities, follow the canonical tool, metric and hypothetical-example rules. Distinguish the two Adapty reports, dates, denominators and gross/net revenue bases; current primary definitions take precedence over older imported summary wording. Prepare a concise, channel-specific distribution draft with an original takeaway, checked example and released canonical URL; preparation does not authorize sending posts, replies or messages.

Start each daily edition with `npm run blog:performance` and the latest Bing receipts, log the result in `docs/editorial-performance.md` and apply its decision rules before choosing topics. Use the existing daily automation for the documented weekly Search Console/content-goal review and monthly fixed buyer-question citation check. Check local memory for the current week/month before repeating work. Sparse data warrants waiting. Record only observed AI citations; no paid API workaround or founder-research spending. Improve a useful existing answer when evidence supports it, preserving its URL and original date. Keep raw analytics private. Distinguish views, mentor clicks, first submissions, completed replies and continued conversations, with the documented measurement limits.

Complete relevant tests and the production build. Commit reviewed changes and push directly to `main`; never create a pull request. The push to `main` starts the guarded `blog-edition.yml` deploy automatically (do not dispatch it again); supervise that run through completion, recovering a superseded run from current main. Verify the live article, contextual links, mentor draft, topic guide and sitemap. Confirm the Bing receipt from the scheduled search run after the article's release (just after midnight Paris or at midday UTC) and submit the changed sitemap once per changed edition in the verified Google property, avoiding duplicate submissions for identical releases. Distinguish search submission from actual indexing.

Report the useful live links, queue coverage and unresolved issues. Separately state whether changes were committed and pushed, with the commit hash and remote branch. Keep this repository copy and the installed local skill in sync when changing this workflow.

For coordinated calculator launches, follow the canonical scheduled-tool rules in `docs/blog-editorial.md`: release the tool and companion together, preserve the one-article-a-day limit, inspect both sides of the date boundary and keep future routes, covers, menu entries, public tools and sitemap entries withheld. Use a private local clock for preview; no production bypass. Prepared distribution drafts remain unsent until the user names the destination and action.
