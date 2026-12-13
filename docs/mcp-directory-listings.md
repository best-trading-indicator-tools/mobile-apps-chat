# MCP and AI connector directory listings

Where the GimmeTheSauce MCP server is listed, how each directory takes submissions, and what is left to do.
Started 3 December 2026 from Nevo David's (Postiz) post on how getting Postiz's connector "listed everywhere" drives subscriptions: https://x.com/wickedguro/status/2128458618349760786.
Rank tracker: https://mcptop.com/server/gimmethesauce (it follows the Claude directory, the ChatGPT plugin directory and the Cursor marketplace).

## The listing (use the same text everywhere)

| Field | Value |
|---|---|
| Name | GimmeTheSauce |
| Developer | David Attias |
| One-line pitch (≤ 80 chars) | Sourced founder advice for app and SaaS makers, with links to the sources |
| Short pitch (≤ 160 chars) | Ask how real app and SaaS founders launched, priced and grew. Sourced notes, subscription benchmarks and App Store rules, free and with no sign-in. |
| Categories | Education & Research; Sales & Marketing; Business / Productivity (pick the closest each directory offers) |
| Tags | founders, startups, mobile apps, SaaS, growth, marketing, paywall, subscriptions, App Store, research |
| Website | https://gimmethesauce.com |
| Setup / docs | https://gimmethesauce.com/connect (tool reference: https://gimmethesauce.com/connect/tools) |
| Support | https://gimmethesauce.com/directory/support |
| Privacy policy | https://gimmethesauce.com/directory/privacy |
| Terms | https://gimmethesauce.com/directory/terms |
| Icon | https://gimmethesauce.com/brand/gimmethesauce-icon.png (512 × 512 PNG) |
| Brand colour | #F97316 |
| Demo video | https://gimmethesauce.com/directory/openai-walkthrough-1.0.1.mp4 |
| Server card | https://gimmethesauce.com/.well-known/mcp/server-card.json |
| Official registry name | `com.gimmethesauce/sauce` (`server.json` at the repo root) |

### Endpoints

| Endpoint | Use it for | Auth | Tools |
|---|---|---|---|
| `https://gimmethesauce.com/mcp/directory` | Strict app directories that review every tool (Claude, ChatGPT and anything that asks for a minimal, read-only scope) | None | `find_mentors`, `search_sources` |
| `https://gimmethesauce.com/mcp` | Open MCP registries and tool marketplaces (Composio, Smithery-style catalogs, agent platforms) | None | 22 read-only tools (see below) |
| `https://gimmethesauce.com/mcp/workspace` | Never submitted on its own; users add it from /connect | OAuth (Supabase, PKCE, dynamic registration) | the public tools + `list_workspace_products`, `save_experiment`, `set_test_checkins`, `record_test_result` |

Transport: Streamable HTTP for all three. No API key. Read-only. Sauce makes no model call: the host's own AI writes the answer.

### Long description

> GimmeTheSauce is a research library of how app and SaaS founders actually launched, priced and grew their products, built from their public posts, videos and interviews, with a link and a date on every source.
>
> Ask your assistant who built a product, what a founder published about a decision (onboarding, paywalls, pricing, creator marketing, launches, paid ads, SEO), or to compare two founders' approaches. GimmeTheSauce returns the matching sources, short summaries and evidence limits, and your assistant writes the answer.
>
> The full server adds dated subscription-app benchmarks (paywall conversion, trial to paid, Meta ads ROAS by category and region), App Store, Google Play and Stripe rules with their official links, real viral app hooks with measured views, onboarding patterns of top apps, a retention diagnosis against published benchmarks and a step-by-step growth course.
>
> Free, read-only, no account or API key. GimmeTheSauce never calls an AI model itself and stores no conversation.

### Tool list

Directory endpoint (`/mcp/directory`):
- `find_mentors`: find a founder by name, product or topic
- `search_sources`: search one founder's public sources for a decision, with links and dates

Full endpoint (`/mcp`), all read-only:
`get_capabilities`, `list_personas`, `get_persona_context`, `search_sources`, `search_product_cases`, `search_marketing_knowledge`, `search_marketing_posts`, `search_visual_knowledge`, `get_review_guidance`, `get_apple_section`, `get_platform_rules`, `get_benchmark_quartiles`, `get_onboarding_benchmarks`, `get_viral_hooks`, `find_app_ideas`, `check_local_pricing`, `diagnose_retention`, `get_roast_checklist`, `get_course`, `list_prompt_examples`, `connect_workspace`, `get_sponsored_footer`.

### Example prompts

- Who built DataFast?
- Find a source on activation from Marc Lou.
- Compare Marc Lou and Pieter Levels on launch decisions using a source from each.
- What paywall conversion should a health app expect in the US? (full endpoint)
- Review my onboarding against what top fitness apps show. (full endpoint)

## Status by directory

Checked and submitted 3 December 2026 (David approved the batch in chat; contact email daveatt.attias@gmail.com).

**Live:** Claude directory, official MCP Registry. **Pending:** Muse, Rakazo, Composio, Perplexity, Grok Bot/Cursor, Gemini/Search waitlist. **Blocked:** ChatGPT (OpenAI upload bug, support case #18934506), and the directories with no route (Anthropic verified, Treg, Manus, OpenBot, Canva, Vercel, HubSpot, Paperclip, Kimi).

| Directory | Status | Date | Link | Next step |
|---|---|---|---|---|
| Claude connectors directory | **Live** (Community badge), `/mcp/directory` | listed 2026-11-02 | https://claude.ai/directory/f317e6b4-5f84-4009-9331-e5e10994f5e1 | Nothing to submit. Climb the ranking by getting people to add it. |
| Anthropic "verified" connector | **Blocked: no application exists.** Anthropic upgrades Community listings on its own. Escalations go to mcp-review@anthropic.com. | 2026-12-03 | https://claude.com/docs/connectors/verification.md | Optional: a short email to mcp-review@anthropic.com once usage grows (needs David's OK to send). |
| ChatGPT plugin directory | **Blocked: known OpenAI bug, support case #18934506 open.** David's individual verification is Approved, but the upload flow doesn't see it and loops back to "You need a verified developer identity" (OpenAI support, Nov 3: "an approved verification may not be available to the upload flow"). Case escalated to a specialist team Nov 18; David followed up Nov 30; Dec 12 answer: approved, but "the upload page did not find a developer identity for the selected project"; no fix, workaround or date. 2026-12-13 test: a brand-new project (`GimmeTheSauce`, in the verified Personal org) hits the same "Complete identity verification" loop, so it isn't tied to the old project. The platform has no self-serve "create organization" option (org switcher lists only Personal; `/create-organization` is 404), and a new org would need its own verification anyway. Same bug reported by ~50 developers on the OpenAI forum; David's reply (2026-12-05, @OpenAI_Support tagged): https://community.openai.com/t/plugin-submission-blocked-despite-approved-individual-verification/1391411/57 The package is built (`node scripts/package-openai-plugin.mjs`). | 2026-12-13 | https://platform.openai.com/plugins | Wait for OpenAI support to fix the case. Then: upload the ZIP, add the domain token at `/.well-known/openai-apps-challenge`, pass the automated checks and submit for review (needs David's yes on the listing text). |
| Official MCP Registry | **Live** as `io.github.best-trading-indicator-tools/gimmethesauce` (`/mcp/directory`) | before 2026-12-03 | https://registry.modelcontextprotocol.io/v0/servers?search=gimmethesauce | Nothing. HubSpot and several small directories copy this registry. |
| Grok Bot / Cursor marketplace | **Submitted, in review** (Grok, Grok Bot, Cursor; `/mcp/directory`; handle `@gimmethesauce`; contact email dattias@adapty.io, since the form refuses Gmail). xAI follows up by email. | 2026-12-03 | https://grok.com/marketplace/submit-a-plugin | Watch dattias@adapty.io for the review email. |
| Perplexity | **Submitted, pending** (Perplexity Connector Submission form, 8 pages: remote MCP `/mcp`, no auth, SVG logo, headline "Look up how real founders grew their apps, with dated, linked sources."). Perplexity only emails if the connector goes live; no progress updates. | 2026-12-03 | https://www.perplexity.ai/help-center/en/articles/2026092501-submit-a-connector-proposal | Wait for Perplexity's email. Users can already add the URL as a custom connector. |
| Meta Muse | **Submitted, pending review** (`/mcp`, Existing MCP, no payments). Slow queue: 2,000+ submissions, onboarded in waves. Account: daveatt.attias@gmail.com. | 2026-12-03 | https://platform.muse.ai/submissions/b96a77ef-6d90-4b13-b0c7-07e5d37b8763/confirmation | Wait for Meta's email. |
| Rakazo | **Submitted, pending review** (GitHub https://github.com/best-trading-indicator-tools/gimmethesauce-mcp; no Rakazo page existed to claim). | 2026-12-03 | https://rakazo.com/plugins/submit/ | Rakazo emails when reviewed. |
| Composio | **Submitted, pending** (Toolkit Partnership application; remote MCP `/mcp`, no auth). | 2026-12-03 | https://composio.dev/partnerships/toolkit | Partnerships team replies by email. |
| Toolradar (software directory, not MCP; first sent 2026-12-04, see `docs/ai-visibility-offsite.md`) | **Resubmitted, being checked.** The editor declined the first version as "too narrow or lightweight". The new text gives the scope in numbers: tagline "Free workbench for app and SaaS founders: 96 sourced AI mentors, 4 roasts (App Store page, paywall, onboarding, hook) and 14 growth calculators, also inside Claude via MCP.", 8 key features, 5 screenshots (`/tool-art/*.png`), platforms Web + API, compared to AppTweak, RevenueCat, Superwall, ChatGPT. | 2026-12-07 | https://toolradar.com/company/submissions | Wait for the email (up to ten business days). Never accept Dupple's paid placements. |
| Treg | **Blocked: no listing route.** Treg resells data APIs; `catalog_request` only records demand. | 2026-12-03 | — | None for now. |
| Manus / "Manusbot" | **Blocked: curated, no public submission.** Manus belongs to Meta now, so the Muse submission is the closest route. "Manusbot" not found. | 2026-12-03 | https://manus.im/docs/integrations/connectors | Covered by Muse. |
| OpenBot | **Blocked: submission is inside the OpenBot desktop app** (Marketplace → Plugins → Submit), not installed here. | 2026-12-03 | https://github.com/nightly-labs/openbot | Install the app and submit there if worth it. |
| Canva | **Blocked: closed.** Canva is not accepting third-party connectors in Canva AI. | 2026-12-03 | https://www.canva.dev/docs/mcp/canva-ai/ | Recheck in 2027. |
| Vercel | **Blocked: not an MCP listing.** The Marketplace takes native integrations built on its API (Pro team). | 2026-12-03 | https://vercel.com/marketplace/program | Not a fit for Sauce. |
| HubSpot Agents | **Blocked: needs user-level auth** with token refresh, a demo video and a security intake; no-auth servers don't qualify. | 2026-12-03 | https://developers.hubspot.com/docs/apps/developer-platform/list-apps/mcp-server-listing-requirements | Possible later with `/mcp/workspace` (OAuth). |
| Paperclip | **Blocked: curated**, the waitlist is for users. | 2026-12-03 | https://docs.paperclip.ing/connectors/ | None. |
| Kimi K3 | **Blocked: no connector directory**; the waitlist is model access, MCP is user-added in Kimi Code. | 2026-12-03 | — | None. |
| Gemini / Google Search connected apps | **Waitlist joined** (ticket submitted: Server-side MCP `/mcp`, Search + Gemini app, Business & CRM, text-only, read-only). Google replies only if selected. | 2026-12-03 | https://connected.google.com/console/help/?apply | If selected: add the `/.well-known/google-connected-apps` file the console issues. |

## Form contents used

Same text for every form; only the fields each form asks for.

- **Grok Bot / Cursor** (grok.com/marketplace/submit-a-plugin): First name David · Last name Attias · Work email dattias@adapty.io · Organization GimmeTheSauce · Handle `gimmethesauce` · MCP server URL https://gimmethesauce.com/mcp/directory · Logo URL https://gimmethesauce.com/brand/gimmethesauce-icon.png · Website https://gimmethesauce.com · What it does: the short pitch · Listed on: Grok Bot, Cursor (Grok when available) · How to test: "No sign-in. Add the URL, then ask: 'Who built DataFast?' (find_mentors returns Marc Lou), 'Find a source on activation from Marc Lou.' (search_sources returns a dated, linked source), 'Compare Marc Lou and Pieter Levels on launch decisions using a source from each.'" · Tested checkbox.
- **Rakazo**: Plugin GitHub URL https://github.com/best-trading-indicator-tools/gimmethesauce-mcp · Rakazo page URL rakazo.com/integrations/gimmethesauce/ · Name GimmeTheSauce · Description: the short pitch · Email (David's choice) · Website https://gimmethesauce.com.
- **Composio** (Composio Toolkit Partnership): Full name David Attias · Work email (David's choice) · Company GimmeTheSauce · Role Founder · Website https://gimmethesauce.com · Description: the long description · Docs https://gimmethesauce.com/connect/tools · Logo URL as above · Technical contact: same email · Surface: Remote MCP server (HTTPS) https://gimmethesauce.com/mcp · Auth: No authentication · Test account: No (none needed) · Approval gating: No · Priority workflows: "Look up how a named founder handled a decision; pull dated subscription benchmarks (paywall conversion, trial to paid) by category; check App Store / Play / Stripe rules with official links."
- **Meta Muse**: name, short and long description, icon (512 × 512), privacy and terms URLs, the five example prompts, "Existing MCP" endpoint https://gimmethesauce.com/mcp, auth "Other: none, public read-only data".
- **Perplexity** (Google Form, signed in as David): company GimmeTheSauce, legal entity David Attias (independent developer), France, contact David · segments small business and developer, three workflows and five example queries · endpoint https://gimmethesauce.com/mcp, docs https://gimmethesauce.com/connect/tools, no auth, Streamable HTTP, protocol 2025-06-18, universal endpoint, 20 s / 16 KiB limits, semver 1.2.0 with 30 days' notice for breaking changes · data: public research notes only, processed in memory, aggregate tool counts only, privacy https://gimmethesauce.com/directory/privacy, trust https://gimmethesauce.com/trust · no sandbox needed (public endpoint), test prompts with expected results, support https://gimmethesauce.com/directory/support · logo: SVG traced from the G icon (uploaded from David's Drive, `gimmethesauce-logo.svg`) · headline: "Look up how real founders grew their apps, with dated, linked sources."
- **Gemini**: waitlist with the same name, pitch and website.


## Ranking on mcptop.com

| Date | Claude directory rank (popularity) | Education category | ChatGPT directory |
|---|---|---|---|
| 2026-12-03 (before) | #9,967 of 14,930 (▼614 in 7 days; popularity score 3,000) | 733rd of 1,022 | not listed |
| 2026-12-03 (after submissions) | unchanged (mcptop snapshots once a day; recheck from 2026-12-04) | unchanged | not listed (blocked on the ID check) |
| 2026-12-05 | #10,282 of 15,514 (▼152 in 24 h, ▼990 in 7 days; popularity score flat at 3,000, trending not ranked) | 752nd of 1,066 | not listed |


Status check 2026-12-05: Muse shows "Submitted" (not yet under review); Rakazo and Perplexity sent receipts only; no Rakazo page, Composio toolkit page or Grok marketplace entry yet; no Google reply.

The slide is the same trend as before the submissions: other connectors are gaining installs while Sauce's stay flat. None of the new directories is live yet, so they can't have moved the rank; recheck once one goes live.
