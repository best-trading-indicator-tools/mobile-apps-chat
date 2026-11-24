# Repository workflow

- Canonical repository: https://github.com/best-trading-indicator-tools/mobile-apps-chat
- Keep this repository private. Do not link to it from public-facing pages or downloadable assets.
- After completing each new feature, run the relevant checks, commit the completed changes and push directly to `main`.
- The **integration check** workflow no longer runs on push, to save Actions minutes. It runs at 13:07 and 22:07 Paris (winter time) and skips when `main` has not changed. So run the relevant checks locally before pushing, and dispatch it (`gh workflow run integration-check.yml --ref main`) only when a result is needed straight away.
- Pushing to `main` deploys automatically: `blog-edition.yml` runs on every push except pushes that change only neutral paths (`docs/**`, `tests/**`, `README.md`, `AGENTS.md`, and the research records the site never reads: `content/RESEARCH_LIBRARY.md`, `content/research/*-provenance.json`, `content/research/handoffs/**`; the list is `NEUTRAL` in `scripts/deploy-guard.mjs`). Its guard step skips pushes that change only knowledge paths (`scripts/knowledge-paths.json`, which includes `src/lib/course-chapters/**`) plus neutral files; the scheduled knowledge index deploys those within about four hours. A push that also changes other code deploys straight away. Every deploy costs Vercel build minutes and storage (November 2026: ~20 deploys a day made the bill), so push once per finished batch of work. A queued run also skips when `main` already has a newer push that deploys. Never dispatch a deploy by hand after a push. Batch the work: commit locally and push once, not after every commit. Dispatch `blog-edition.yml` manually only to redeploy without a new commit, for example when queued articles must go live before midnight Paris.
- **Sauce conversation scenarios** runs daily at 04:29 UTC. A scheduled run skips both suites when only `content/`, the generated knowledge modules in `src/data/`, `public/blog-art/`, `public/research/`, `public/avatars/`, `docs/` or other workflows changed since the last checked revision, and always runs in full on Mondays.
- When a check, workflow or publication is blocked or broken, fix it, commit and push to `main` without asking David first. Report afterwards in a few plain sentences. The budget caps, safety rules and the other rules here still apply.
- Fix errors as soon as you find them, without asking first: failing tests, lint or type errors, broken builds or deploys, failed workflows and bugs you notice in passing, including ones that predate your change. Then run the checks, commit and push. Report what you fixed; never leave a known error for Dave to approve. Ask only when the fix needs a product decision, money, credentials or a destructive action.
- Server code that reads a file from `public/` with a runtime path must write `join(/* turbopackIgnore: true */ process.cwd(), 'public', file)` and list the folder it needs in `outputFileTracingIncludes` (`next.config.ts`). Without the comment the tracer copies all of `public/` (demo videos, speech models) into every such function: in November 2026 five functions carried ~400 MB each and Vercel function storage became the largest line of the bill.
- Never create, open or propose a pull request. Do not force-push or overwrite unrelated work.
- Keep API keys, environment files, deployment credentials and local build artifacts out of commits.
- Jake Castillo requested removal on November 4, 2026. Do not restore his persona, profile, avatar or voice reference in future roster or research updates. The user explicitly approved retaining his attributed public influencer/app-marketing research in the shared marketing knowledge library; preserve its citations and evidence limits without recreating a persona.

## Text chat and voice calls

- Every new GimmeTheSauce text chat feature must also ship in mentor voice calls in the same release. Plan both paths together and verify that the user can get the same result during an active call. Use the call transcript for visual content, clickable sources and actions.

## Adding Sauce knowledge

- Whenever Dave asks to add or update Sauce knowledge, follow `docs/sauce-knowledge-master-prompt.txt`. Do not run live checks after adding knowledge or a persona (Dave, 24 November 2026: routine `knowledge:answers` runs and live chat questions across many batches emptied the DeepSeek balance): no `npm run knowledge:answers`, no regression set, no live chat questions on the site. Verification is the free local checks (`npm run knowledge:check`, `npm run knowledge:quality`) plus the 2–4 new scenarios in `content/research/mentor-quality-baseline.json`; the live tools remain available and run only when Dave explicitly asks. Label the source and its scope, compare its claims with existing shared, mentor and product-case evidence, and report the verdict with links. For any conflict, preserve both positions and suggest a specific next step. Then decide, for every note, whether it updates a course chapter, needs a new chapter or sub-chapter, or stays out of the course (with the reason): run `npm run course:match -- --note=<id>`, follow step 4 of the master prompt, and ship the course change in the same push. Keep the reusable local prompt at `~/.codex/prompts/sauce-knowledge-master-prompt.txt` aligned with the repository copy.

- RevenueCat (18 November 2026, Dave's rule): keep every RevenueCat-sourced note, link and credit in the stored library, but answers never mention RevenueCat. `src/lib/publisher-filter.ts` rewrites what chat, voice calls, MCP tools and the search index see (`src/lib/library-data.ts`, shared notes, product cases), and the prompt says never to name it. New chat-facing data loads must go through that filter. Public pages keep the raw data.

- Hook Roast and /ideas (21 November 2026, Dave's rule): never name or link DarkUGC on their user-facing surfaces (the `/tools/hook-roast` page and report, the `/ideas` pages and their facts, `get_viral_hooks`, `find_app_ideas`, the portable skill, roast prompts): visitors would leave to try it. Video links open the original TikTok or Instagram post. The provenance (video pages, method, limits) stays in `content/research/app-hook-reference.json` and `content/research/app-ideas-darkugc-*.json`; `tests/hook-roast.test.ts` and `tests/ideas.test.ts` check that shown data carries no such name or link.

## Do everything from A to Z

- Dave gave a standing green light: when he asks for something, do the whole job end to end and never hand him steps to do. If this session lacks access (his Mac, `~/.codex/prompts`, his logged-in Chrome, a blocked site), use Remote Control to his computer or message his other Claude sessions (Claude Desktop, Claude Code on his Mac) with a full brief, or any connected tool. Stop only for spending beyond the existing caps, credentials only he can type, or destructive actions, and then say exactly what is blocked. The same rule is in `docs/sauce-knowledge-master-prompt.txt` and `docs/sauce-testing-master-prompt.txt`.

## Recency rule for every persona

- Always, for every persona and every topic: when a mentor's statements conflict over time on the same subject, the most recent dated statement takes priority and is the advice; older ones are kept with their date, marked possibly outdated and cited only as history. This is in `docs/sauce-knowledge-master-prompt.txt`, the chat prompt (`src/lib/prompt.ts`) and the portable skill. Disagreements between different authors still need the context-and-evidence comparison.

## AI provider preference

Use the saved DeepSeek connection by default for Sauce work whenever its model supports the task. Honor an explicitly requested provider or model. If a required capability is unavailable, use a configured model that supports it for that step, then switch back to DeepSeek.

## Live chat testing

- For live GimmeTheSauce chat tests, follow `docs/sauce-testing-master-prompt.txt`. Retry failed turns after a provider 500 or connection interruption before judging the replies. Keep the local copy at `~/.codex/prompts/sauce-testing-master-prompt.txt` aligned.
- When David asks to run the Sauce scenarios, run the saved **Sauce conversation scenarios** workflow on main and follow both jobs to completion. Reproduce failures, fix them, rerun the full batch, and report the run link and any remaining gaps. Use `docs/qa/conversation-scenarios.md` for the scope and real-provider checks.

## Knowledge publication

- Saved research visuals must exclude presenter webcam or stage panels. Preserve complete chart labels, values, axes and source credits; crop a self-contained figure or clean the presenter area, then inspect the saved result. Keep source links, timestamps, evidence limits and any AI-assisted cleanup in provenance.

- The weekly Chrome Grok collector supplies one discovery query per real founder before the hosted verification run. Its handoff is documented in `docs/founder-refresh-actions.md`. The same local run collects YouTube captions with `scripts/weekly-youtube.mts` into `content/research/youtube-captions/` (David, 23 November 2026: mentors whose knowledge comes from YouTube must be synced from YouTube): the hosted job cannot read YouTube itself, so never replace this with a hosted download, cookies or a paid transcript service without asking him. When YouTube blocks caption downloads from his Mac (HTTP 429, it can last hours), read the transcript panel in his Chrome with `scripts/research/youtube-transcript-panel.js`, as he asked on 23 November 2026; see `docs/founder-refresh-actions.md`. Personas whose knowledge comes from Instagram (`"instagram"` in their `meta.json`) are synced from Instagram the same Monday: `scripts/weekly-instagram.mts` lists their new reels from his signed-in Chrome into `content/research/instagram-reels/`, and the hosted run reads each reel's video. Scheduled verification and publication run in `.github/workflows/founder-refresh.yml`: monthly revenue and weekly knowledge, sharing a separate hard $20/month AI/search budget. See `docs/founder-refresh-actions.md`. Keep durable reservations, source-evidence gates and explicit indexing dispatch intact; never recreate duplicate local schedules or silently raise the cap. David's rule (22 November 2026): when the cap defers founders, tell him at once (the run mentions him in issue #1) and never leave them for next week or next month; he raises the `RESEARCH_MONTHLY_CAP_USD` repository variable himself, then the knowledge run is dispatched once in the same week to finish them. When he gives the new amount in chat, set the variable to that amount and dispatch. When a mentor's new notes make its reviewed decision scenarios miss their evidence, the refresh holds only that mentor's notes (`scripts/hold-displaced-notes.mts`), publishes everyone else, mentions David in issue #1 and marks the run failed. Held notes are replayed from the checkpoints only during the same week: fix the ranking (retrieval or the note's wording match, never by loosening the scenario check), then dispatch the knowledge run once that week. To fix a failed refresh, reproduce it offline from the logged status, token counts and schema fields, add a regression test, run `npm run research:check`, then dispatch once. Each dispatch costs Actions minutes and paid research.

- **Ingest The Mobile Takeaway** (`.github/workflows/mobile-takeaway-daily.yml`) runs every weekday at 17:23 UTC (David wants it daily; do not make it weekly again to save Actions minutes). It adds each new newsletter issue to `content/research/mobile-takeaway-daily.json` and dispatches the knowledge index. It makes no paid call. Do not hand-edit that file; fix the parser in `scripts/research/mobile-takeaway.mts` and rerun instead.
- The **Update knowledge index** workflow runs every four hours (minute 41, UTC) and only when a path in `scripts/knowledge-paths.json` changed since the last indexed revision; founder refresh and The Mobile Takeaway dispatch it right after they commit. A knowledge push is therefore live within about four hours. It rebuilds source modules, embeds only changed or new passages, commits derived files directly to `main`, and deploys the knowledge and index together to the existing Sauce project.
- After a knowledge update, report it as pushed and queued for the next index slot; check that slot's run when you report publication. Do not dispatch the index by hand to publish sooner unless David asks for it, and do not race it with a manual index run or deployment. When the list of knowledge paths changes, edit `scripts/knowledge-paths.json`. Code-only changes outside its path filters keep the normal publishing workflow.
- Use `npm run knowledge:check` for a free local coverage check. Routine builds and chats never re-index the library.
- Knowledge performance is tracked in private **Knowledge health** Actions reports and Vercel Logs (`sauce_knowledge_health`). See `docs/knowledge-health.md`; run `npm run knowledge:health` for a free local benchmark. Keep logs numeric and do not add user questions, keys or identifiers.
- For a new mentor or a material evidence change, maintain `content/research/mentor-quality-baseline.json` and the persona's sourced decision principles. Every roster entry needs realistic decision scenarios, supporting sources and explicit evidence limits. Run `npm run knowledge:quality`; the publication workflow checks it too.
- Do not describe index or retrieval coverage as generated-answer quality. The quality report separately records unperformed semantic and answer-model evaluations. Prioritize concrete evidence gaps rather than an arbitrary source count or an unverified popularity ranking.
- On a failed index batch, the workflow retains the working index, caches completed batches for retry, and publishes validated research with keyword fallback. The run is marked failed so the missing semantic coverage is visible. A build, push or deployment failure may prevent publication; verify the actual steps.
- OpenAI credit (David's rule, 23 November 2026): when an OpenAI call fails because the balance is empty (`http-429-credit_balance_exhausted` or `insufficient_quota` in the index report, or a failed `gpt-transcribe` upload in the founder refresh), tell David at once, in one line in French, to activate his API credit at https://platform.openai.com/settings/organization/billing/credit-grants?with_org=org-hXjvRKUj33Ow6fW0ScMn8v6V. His ChatGPT subscription is linked to that API organization and grants API credit that expires at the end of each ChatGPT billing cycle (it renews on the 1st of the month; a scheduled reminder runs on his Mac that day), and he asked to be reminded every time. The index workflow also mentions him in issue #1 when this happens. Rerun the blocked step once after he confirms; do not retry before.
- Retry through `gh workflow run knowledge-index.yml --ref main`, then wait for the run. Keep the $10 monthly budget, pricing expiry and evidence checks intact. Never raise the cap or repeatedly retry a blocked provider call automatically.
- Do not force-push or promote a workflow build after `main` has advanced. Re-run against the current main revision if its concurrency guard stops publication.

## Mac app distribution

- Distribute Sauce Connect for Mac only after Apple notarizes it and the stapled build passes Gatekeeper. Never publish, link or stage a Developer ID–signed build that isn't notarized, even while notarization is pending. Never tell users to bypass Gatekeeper.
- Apple revoked the Developer ID and disabled the membership on 9 November 2026 after an unnotarized preview was distributed. See `packaging/mac/README.md`. Don't sign or publish with the revoked certificate.
- Until a notarized release exists, Mac users connect with the terminal connector. The connection screen shows one command that downloads `public/downloads/sauce-connect.mjs` from the site and runs it with Node, so every deploy updates it. There's no npm package to publish.

## MCP and skill feature parity

- For every feature, check the website, MCP and portable skill together. Reuse canonical persona, research, mode and team data. If a feature depends on browser storage or the host assistant's tools, record that boundary in `get_capabilities` rather than promising unsupported access.
- Define tools in `src/lib/integrations/tools.ts`; MCP and HTTP use that registry. Update `skills/sauce-mentors/SKILL.md` when the workflow changes, run `npm run integrations:sync`, and include `npm run integrations:check` in feature validation. Builds reject stale generated tool references.
- The live service supplies current research and a skill revision. Installed skill files are not silently replaced; direct users to a fresh download for workflow changes.

## Voice-reference quality

- Before preparing a YouTube or podcast voice, read `docs/voice-reference-quality.md`. Use the original speaker’s audio track, never an automatic dub.
- Run `npm run voice:prepare` for accurate trimming and local vocal extraction. Review the cleaned excerpt and a generated reply for music, other speakers, clipped words and separation artifacts before publication. Do not publish a raw music-backed clip as a cloning reference.
- If a usable real recording cannot be found or cleaned adequately, use a clearly labeled generic AI voice. Never present another person’s voice or a generic voice as that founder’s real voice.

## Public launch announcements

- Build every launch or promo video and its post, for any product, with Matt Epstein's earned-attention framework in mind (https://x.com/mattepstein/status/2066664675542999369): a bold claim bigger than the product, the strongest moment in the first seconds, no context gaps (the problem in plain English before the product) and the strongest outcome rather than features. Plan quote-tweet angles and the first hour before posting. Keep claims true and open on the strongest real beat, not a teaser lifted from later. The working checklist is `~/.claude/skills/x-launch-copy/references/earned-attention-launch-framework.md`; the reusable video master prompt is `~/.codex/prompts/product-update-video-master-prompt.txt`.
- Lead with the most important user workflow and show it from setup through the result. Keep calculator inputs and outputs large enough to read in the video.
- Leave blog posts, articles and internal test results out of public launch copy and videos unless David specifically asks to include them.

- Use only public products or fictional examples in launch materials. Keep David’s stealth projects, including their names, visuals and saved chat context, out of every frame and post. Feature AI mentors the X audience recognizes, such as Marc Louvion (ShipFast), Pieter Levels (Photo AI) or Blake Anderson (Cal AI). Avoid Rahul Vohra and Jesse Venticinque as launch examples.
- Describe chat sharing as sending a link to colleagues or friends, like sharing a ChatGPT, Grok or Claude conversation.
- Keep X launch copy all lowercase with no capital letter anywhere (not even "i"), one sentence per line, concise and easy to scan, with a hook a stranger understands on the first read (David, 22 November 2026). Use the approved closing line, lowercase too: “distilled sauce that is actually working to revenuemaxx”. Every Sauce post also says, before its link, that Sauce is 100% free and always will be because advertisers pay and there is no subscription (David, 23 November 2026), for example “sauce is 100% free, and it always will be.” then “no subscription: advertisers pay, not you.”

## Interface styling

- Dave's rule, 20 November 2026: never mention the "3 free replies a day" in user-facing copy (website pages, welcome dialog, MCP capabilities, portable skill, launch materials). Say that Sauce is free and runs on the visitor's own ChatGPT, Claude or Grok plan, or their own API key: two options, presented as either/or, never as steps to combine. On the homepage hero, say "free" once (the headline).

- Always embed each user-facing image and screenshot directly in the final chat response with a short label so David can see every screen without a download.

- For product design, screen critiques, onboarding, paywalls and user-facing interaction changes, apply `.agents/skills/tim-gabe-product-design/SKILL.md`. Claude Code loads an identical copy from `.claude/skills/tim-gabe-product-design/`; update both copies together. Use Tim Gabe’s criteria first and Wyatt Feaster’s compatible examples for implementation details.

- Never add a footer, title strip, credit band, branding bar or similar caption panel to or directly beneath images, videos or other media assets. Keep source attribution in the surrounding conversation or metadata. Preserve text and credits that are part of an original source.
- Before designing or materially changing any website page or landing-page section, read `docs/design/website-design-master-prompt.txt`. It records Dave’s standing “sleek 2026” direction: distinctive product-specific design, disciplined color, concise copy, varied product demonstrations and meaningful animation. Preserve explicitly approved layouts; the prompt records the rejected pastel backgrounds and repeated mockups. Apply a separate rendered desktop/mobile design review before delivery. The reusable local copy is `/Users/dave/.codex/prompts/website-design-master-prompt.txt`; keep it aligned when updating this direction.

- Use opaque, solid backgrounds for cards, buttons, inputs, menus, side panels and modal backdrops. Do not introduce glass effects, translucent fills, backdrop blur or decorative grain.
- Keep the dark palette, clear borders and distinct hover/selected states. Transparent pixels in icons and image assets are fine.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
