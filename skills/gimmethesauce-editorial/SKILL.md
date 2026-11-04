---
name: gimmethesauce-editorial
description: Run or improve the GimmeTheSauce editorial desk, its maker articles and internal linking. Use for daily blog editions, existing-article revisions, mentor guide connections and publication checks in the private mobile-apps-chat repository. Not a general SEO audit or founder-research workflow.
---

# GimmeTheSauce editorial

Read the current repository's `AGENTS.md` and `docs/blog-editorial.md` before working. The latter is the canonical editorial and release procedure; follow its current version rather than a stale copy of this skill. Use Europe/Paris dates.

The private repository is `best-trading-indicator-tools/mobile-apps-chat`. An existing checkout is `/Users/dave/Documents/ChatGPT/character AI but for mobile app makers/work/integration-privacy-2026-11-01`. Inspect current `origin/main`, the publication calendar, git history, active workflows and deployment before writing. Use a clean checkout in a path without spaces for builds. Never expose private repository URLs, user examples, analytics, credentials or chat content in an article. Keep the separate founder research budget untouched.

Choose a specific buyer question and answer it early. Check published and queued subjects to avoid duplicates. Match the format to the decision and verify primary sources, examples, arithmetic and caveats. Use reply-target lists as leads only; a drafted promotional reply is not evidence of a funnel's cause. Follow the documented original cover and review requirements for new posts.

For each new or revised article, perform all five internal-linking checks:

- Add a descriptive contextual link only where another guide answers the next question.
- Revisit older posts for a useful incoming link. Review the exact paragraph and destination; do not force a backlink or a reciprocal pair.
- Verify current mentor expertise and the published guide link on the mentor's public introduction. Canonical data also feeds MCP and the portable mentor skill.
- Add an inline task-specific AI mentor invitation when useful, retaining the final CTA and editable unsent draft.
- Maintain the article's topic section, decision note and topic introduction. Hubs require two distinct published guides; never fill a thin topic just to unlock it.

Run `npm run blog:links`; inspect incoming body links separately from related navigation. Review the new release date with `node scripts/audit-blog-links.mjs --date YYYY-MM-DD`. Check that future links, pages, covers, mentor cards and sitemap entries remain embargoed. Preserve permanent URLs and original publication dates; use `updated` for a real substantive revision after publication.

Complete relevant tests and the production build. Commit reviewed changes and push directly to `main`; never create a pull request. Use the documented guarded `blog-edition.yml` workflow and supervise it through completion, recovering a superseded run from current main. Verify the live article, contextual links, mentor draft, topic guide and sitemap. Confirm the post-release Bing receipt and submit the changed sitemap once per changed edition in the verified Google property, avoiding duplicate submissions for identical releases. Distinguish search submission from actual indexing.

Report the useful live links, queue coverage and unresolved issues. Separately state whether changes were committed and pushed, with the commit hash and remote branch. Keep this repository copy and the installed local skill in sync when changing this workflow.
