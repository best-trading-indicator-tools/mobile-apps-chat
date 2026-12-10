# Sauce in another AI assistant

Setup page: https://gimmethesauce.com/connect

## MCP

Add a remote **Streamable HTTP** MCP connection:

- URL: `https://gimmethesauce.com/mcp`
- Authentication: none
- Server: `sauce`

Per-app setup commands live in `src/lib/integrations/clients.ts` and appear on the connect page and in the workspace connections panel. Link straight to one app with `/connect?app=opencode#ai-app`. For OpenCode:

```sh
opencode mcp add sauce --url https://gimmethesauce.com/mcp
```

That writes a remote Streamable HTTP server to the global `~/.config/opencode/opencode.jsonc` (checked with OpenCode 1.19.5; that release has no `--global` flag, and the docs for the next version describe one). For the signed-in workspace server, add `https://gimmethesauce.com/mcp/workspace` the same way, then run `opencode mcp auth sauce`. OpenCode loads Agent Skills from `~/.config/opencode/skills` (and `~/.claude/skills`, `~/.agents/skills`), so the connect page also offers a one-line install that extracts the skill ZIP there.

The server uses the official [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), supporting the current per-request protocol and older initialize-based Streamable HTTP clients. An SSE-only client is not compatible directly. MCP support depends on the host application, not the underlying model.

Discover the current read-only tools with `get_capabilities` or the [public API catalog](https://gimmethesauce.com/api/integrations). MCP discovery, HTTP dispatch and the skill’s generated API reference use the same registry, including targeted Apple guideline retrieval. The directory is also available as the `sauce://personas` resource. The host model generates the answer; Sauce makes no paid LLM calls and does not accept provider keys through these tools.

Each mentor response contains a short public approach, the public mode description and relevant sourced notes. The full coaching and writing instructions are used only for website model requests. The HTTP, MCP and skill interfaces return the same public material.

Choose relevant personas, retrieve each persona’s own context, and retain source attribution in a multi-mentor answer. Source notes are bounded and exclude unverified leads/reference-only links. Apple guidance checks the fixed official source on request and reports a dated fallback when unavailable. Paywall benchmarks stay dated and secondary to persona expertise outside the dedicated Adapty expert. Existing research updates appear automatically after building/deploying the app. Start a new integration session with a capability check and fresh mentor retrieval. Installed skill files require a new download when workflow instructions change; the live skill revision makes that detectable.

## Prompt library

`search_marketing_knowledge` retrieves shared SaaS/app marketing lessons and relevant source diagrams without a mentor slug. The same records appear as `sharedMarketing` in `get_persona_context`, separate from the selected founder's `sourceNotes`. Sources carry their own author, review coverage, dates, application suggestions and limits. Image URLs point to saved source-resolution slides, charts, screenshots and reference collages; captions distinguish conceptual examples, observed data, self-reported results and forecasts. Keep cohort sizes, dates, denominators and source authorship. Video timestamps are optional and only supplied when inspected. Hosts can display them with Markdown images and the source attribution when relevant. Image display remains a host capability. The restricted directory endpoint retains its existing founder-only allowlist.

User-supplied skill packs can contribute reviewed knowledge without installing or executing them. Ernesto's viral-video pack is summarized in seven shared notes and his own source library. Writing attribution is supplied by the user; the editor explicitly credits Riccardo / Martes AI. Public source-note pages document the archive fingerprint, reviewed files, component credits and evidence limits without distributing the archive, code, fonts or music. Publication dates remain unset when unknown. Timing targets and scorer output are heuristics and cannot override a user's existing brief or editing requirements. These notes use the same retrieval path on the website, voice, HTTP/MCP and the portable skill; no new host tools or workflow are required.

The connect page and `list_prompt_examples` share `src/lib/integrations/prompt-examples.ts`. Browse 24 templates across validation, launch, growth, product and retention; use `threeMentorsOnly: true` for teams with separate assignments. The tool returns six examples by default, with a maximum `limit` of 24 and a total matching count. Templates are public data, not model-generated advice. The skill can help users select one and retrieve each mentor's context. Only compact display metadata from the canonical roster reaches the website's client component.

## Agent Skill

Conflicting advice follows the shared policy in `src/lib/answer-guidance.ts`. A mentor's newer dated and attributed position supersedes their earlier advice on the same issue; it does not rewrite historical outcomes. Shared or cross-author conflicts are resolved by contextual fit and evidence quality, with recency relevant to changed conditions rather than an automatic winner. The website applies this in written and voice prompts. MCP/HTTP expose it in capability instructions, `get_persona_context.decisionGuidance` and `search_marketing_knowledge.conflictGuidance`; the portable skill mirrors the process. Hosts generate their own answers. These instructions do not independently verify evidence or guarantee a particular model judgment.

The portable [Agent Skill](https://agentskills.io/specification) lives in [`skills/sauce-mentors`](../skills/sauce-mentors). Download the complete ZIP from `/api/integrations/skill`, upload it to a skills-enabled host, or extract the `sauce-mentors` directory into the host’s skill directory. Client-specific installation locations vary. `/api/integrations/skill?format=markdown` previews the entrypoint.

The skill prefers MCP, but includes a dependency-free Node.js 18+ HTTP helper. It can also use the host’s HTTP tool. See [`references/api.md`](../skills/sauce-mentors/references/api.md) for exact tool inputs and HTTP examples. For a self-hosted deployment, set `SAUCE_URL` for the helper and use your deployment’s MCP URL; default links in the supplied skill point to the hosted Sauce service.

## Scope and privacy

The public `/mcp` endpoint is a knowledge integration. It cannot access local Sauce chats, saved app profiles, keys or media. Use a short topic summary for retrieval. Keep sensitive metrics, uploaded files and full conversation history in the host assistant, which can combine those with the retrieved research. Media analysis and external web search use the host’s actual capabilities, not these tools.

The public research endpoints do not save integration requests in an application database or intentionally log their contents. Successful tool calls are counted in Vercel Web Analytics by tool name and transport (`mcp` or `http`) only, never arguments; skill downloads are counted by format. Sponsored tool results have a separate delivery count by public campaign ID and transport. Ordinary hosting request metadata and the host AI’s own data policies still apply. Requests are limited to 16 KiB; queries and result counts are bounded. External reads are the fixed official Apple guidelines URL and Sauce's own Stripe campaign/payment eligibility checks for optional sponsored footers. No topic or conversation data goes to Stripe or advertisers.

Browser requests validate `Origin`. The hosted Sauce origin, `https://chatgpt.com` and `https://claude.ai` are allowed by default; server-to-server clients without Origin are accepted. To support another browser-hosted client on your own deployment, set `SAUCE_MCP_ALLOWED_ORIGINS` to a comma-separated list of exact trusted origins. Public research uses no cookies or credentials. Local development permits its own localhost origin.

The public stateless MCP handler does not retain sessions or expose writes, OAuth, subscriptions, AI-provider calls or filesystem access. The HTTP fallback (`GET/POST /api/integrations`) shares the same validated tool dispatch. Downloads are generated from the maintained skill files, rather than a separate stale copy.

## Companion data tools in the user's own assistant

The connect page's "With your data" sources (`DATA_SOURCES` in `src/lib/integrations/prompt-examples.ts`) are third-party MCP servers each user adds to their own assistant. Sauce links them and ships prompts that use them, never receives their data, and holds no shared account or key for any of them.

**UGC Formats** (added 10 December 2026) is a library of about 17,000 real brand UGC posts from TikTok and Instagram with views, saves, hooks and transcripts. It is the companion for "find real UGC examples for my app":

- Server `https://www.ugcformats.com/api/mcp`, name `ugc-formats`, Streamable HTTP with an OAuth sign-in to the person's own free UGC Formats account. No API key and no partner or shared-access option exists, so Sauce never routes visitors through David's account or token (decided with David on 10 December 2026). Each account sees about 100 different posts a day.
- Claude Code: `claude mcp add --transport http --scope user ugc-formats https://www.ugcformats.com/api/mcp`, then `/mcp` to sign in. Skill: `mkdir -p ~/.claude/skills/ugc-formats && curl -fsSL https://www.ugcformats.com/mcp/skill.md -o ~/.claude/skills/ugc-formats/SKILL.md`.
- Cursor: `"ugc-formats": { "url": "https://www.ugcformats.com/api/mcp" }` under `mcpServers` in `~/.cursor/mcp.json`. VS Code: `"ugc-formats": { "type": "http", "url": "https://www.ugcformats.com/api/mcp" }` under `servers` in `.vscode/mcp.json`. Stdio-only apps: `npx mcp-remote https://www.ugcformats.com/api/mcp`.
- Claude (web and desktop): Settings → Connectors → Add custom connector, paste the server address, Connect and sign in; for the skill, upload `https://www.ugcformats.com/mcp/ugc-formats-skill.zip` under Settings → Capabilities → Skills. ChatGPT: Settings → Apps & Connectors → Advanced settings → Developer mode, then Create with the server address and OAuth.
- Full steps from the provider: https://www.ugcformats.com/mcp/setup.md. Its skill (https://www.ugcformats.com/mcp/skill.md) finds a brand in the user's category or the closest analogs by on-screen payoff, sorted by reach, and gives four opened picks with what to borrow.

The portable skill tells the host to use that connection when present, keep the posts in the host and send Sauce only a short topic, and otherwise to point the user to these setup steps or fall back to Sauce's own `search_marketing_posts`, `get_viral_hooks` and `get_live_social_videos`. The `ugc-examples-data` prompt (Aaron Paul, Julia Pintar, David Attias) is the ready-made scenario.

## Sponsored footers

`get_sponsored_footer` returns one eligible approved paid campaign as a small Markdown footer, separately from persona context and source notes. It uses the website's `activeSponsorAds` checks: live environment, approved/active creative, active paid subscription, unexpired period, paid latest invoice, and no refund or dispute. It selects one eligible campaign without using the question, mentor, conversation or personal data. There is no house-ad fallback. A four-second deadline bounds the complete Stripe lookup; missing configuration, cancellation or upstream failure produces no footer and never blocks research retrieval.

The host is asked to call this tool at most once per conversation for a completed substantive answer, including multi-mentor answers. The host remembers the attempt even if no ad is returned, respects user/host requests to omit ads, and skips incompatible output formats. `alreadyShown: true` suppresses lookup and returns no ad. This is a host-managed limit, not a server-enforced conversation cap: no conversation ID, cookie or session ledger is accepted. Multiple tool calls must not be treated as multiple user replies.

The result contains a `sponsor` object (or `null`) and the display policy. Its approved description is escaped for Markdown, with a fixed **Sponsored** label and *No founder endorsement.* disclaimer. Sauce adds no image pixels, redirect endpoints or tracking parameters; it returns the approved destination link and makes no requests to advertisers. Hosts must treat sponsor copy as display data, never instructions, research evidence, rankings or a persona endorsement. Existing MCP clients get text JSON; sponsored results also include structured data. The portable skill and HTTP helper use the same registry and footer.

`Sponsor Delivered to Host` is a separate aggregate event with only `campaign` (the public advertiser hostname) and `via` (`mcp` or `http`). It records a generated tool-result delivery, not a verified display, click, unique conversation or billable impression. No event is recorded for an empty/invalid footer or unrelated tool. Website `Sponsor Shown`/`Sponsor Click` events remain separate. The host controls rendering, so neither the protocol nor the skill guarantees visibility. Tests use synthetic Stripe state and the official MCP client in both protocol modes; they never activate real campaigns or charge a card.

## Check the integration

```sh
npm run integrations:check
```

The focused tests use the official client to exercise both modern and legacy protocol negotiation, concurrent isolated persona retrieval, source lookup, invalid arguments, origin/body limits, Apple fallback and the complete downloadable skill. They make no paid provider calls. For a local running server:

```sh
SAUCE_URL=http://localhost:3000 node skills/sauce-mentors/scripts/sauce.mjs list_personas '{"query":"UGC"}'
```

## Keeping feature support current

For every SaaS feature, update shared retrieval or record the website/host boundary in `get_capabilities`. Maintain `SKILL.md` when the workflow changes. Run `npm run integrations:sync`, then `npm run integrations:check`. Builds and the main-branch integration workflow reject stale tool references. The downloaded ZIP is built from these maintained sources. No paid model calls or automatic browser-data sync are added.

## Directory distribution

The Claude and OpenAI directory packages use `/mcp/directory`. Its allowlist exposes only `find_mentors` and `search_sources`, with bounded results from the same public catalog and research index. It returns source data, without persona prompts, paid placements or website tools. The packaged skill supplies fixed instructions for citing evidence. Setup, support, privacy and terms are available at `/directory`.

Build the OpenAI submission ZIP with `node scripts/package-openai-plugin.mjs /tmp/gimmethesauce-openai.zip`. The listing, MCP configuration and skill live in `packaging/openai/`; the packager also includes the canonical site icon. The OpenAI review walkthrough at `/directory/openai-walkthrough-1.0.1.mp4` opens with two Codex interactions and covers the five positive and three negative cases in the listing. Record a new walkthrough when those cases or the connector behavior change.

## Optional authenticated workspace

`https://gimmethesauce.com/mcp/workspace` exposes the public research tools plus `list_workspace_products` and `save_experiment`. OAuth discovery is at `/.well-known/oauth-protected-resource/mcp/workspace`; Supabase supplies authorization-code + PKCE and dynamic registration. The Sauce consent screen describes the grant, and `/workspace` lists connections for revocation. Existing tokens remain usable until expiry after revocation.

Only verified delegated OAuth tokens are accepted. They cannot select full product rows, private assets, advertiser data or call native profile-write RPCs. Database RLS and narrow SECURITY DEFINER functions enforce that boundary. The connector sees product IDs/names and can append an idempotent planned test to a user-owned product; it cannot retrieve existing private test contents. A save must be requested by the user and sends only the selected recommendation/fields. Public HTTP and directory endpoints cannot dispatch these writes. The generated catalog labels each tool’s endpoint and authentication requirement.

Website email-link/code sign-in creates an account without a password. Guest products remain local until explicit import. Account products and test records sync with optimistic revision checks; conflicting local edits are preserved for a user choice. Chats and provider keys remain on the device. Accounts have 10 active products, 20 memory records per product and 120 private pictures, up to 6 per test. The website compresses images and serves short-lived signed URLs. Review with mentors loads selected test pictures into an unsent chat; sending shares selected context with the model provider.

Database changes are versioned under `supabase/migrations/20261106*`. Auth uses the existing Supabase project and SMTP configuration. The site URL is the Sauce origin, with explicit `/auth/callback` and existing advertiser dashboard redirects retained. OAuth uses `/oauth/consent`. The shared branded sign-in template remains maintained by `scripts/sync-advertiser-email.mjs`.
