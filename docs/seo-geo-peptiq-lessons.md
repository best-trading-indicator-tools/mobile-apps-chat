# SEO/GEO lessons from peptiq.io for GimmeTheSauce

Audit date: 16 November 2026. Both sites crawled live; Sauce numbers come from `docs/editorial-performance.md` (Search Console, Nov 15 entry).

**Status (16 Nov 2026): all twelve items below are built.** Code lives in `src/lib/seo/`, `src/components/seo/` and `src/app/(guides)/`; content in `content/glossary.json` and `content/comparisons.json`. The four new calculators release on 17, 19, 21 and 23 November (`src/lib/tool-calendar.ts`). Measure the effect on `/chat/*` clicks and CTR in the daily Search Console entry from 22 November.

## The one finding that matters most

Google already sends Sauce search demand, and it is for **founder names**, not blog topics. 411 impressions in 28 days; top queries are Henry Langmack, Dharmesh Shah, Matt Moss, Ilias Ism. `/chat/henry-langmack` (24 impressions) and `/chat/david-im` (23) get **0 clicks**.

The reason is visible in the HTML. Someone googling "Henry Langmack" wants to know who he is, what he built and how it went. The page answers with:

- Title: `Chat with Henry Langmack · GimmeTheSauce`
- Description: `Chat with an AI version of Henry Langmack. …`
- Server HTML: 762 words, H2s are "What should we roast?" and "Your personas", no structured data

PeptIQ's equivalent page type, `/peptides/bpc-157`, is built as an **entity page**:

- Title: `BPC-157: Dosing, Side Effects & FDA Status | PeptIQ` (entity + the three things searchers want)
- Description includes hard facts: "FDA status: Research Only. Half-life: ~4 hours"
- 2,851 words, 12 H2s (What is it, Evidence at a glance, Pharmacology, Sources, Interactions, FAQ…)
- JSON-LD: `MedicalWebPage`, `FAQPage`, `BreadcrumbList`, `Organization`

We already hold everything an entity page needs in `content/founders/<slug>/` (`meta.json`, `persona.md`, `library.json`) and in `src/lib/founders.ts` (`bio`, `apps`, `mrr` with `source` and `asOf`, `exit`, `tags`, `starters`, `sources`). None of it is rendered as indexable content on `/chat/<slug>`.

## How the two sites compare

| | peptiq.io | gimmethesauce.com |
|---|---|---|
| Sitemap URLs | 1,313 | 127 |
| Entity pages | 73 peptides, 31 conditions, 32 glossary terms | 76 mentors (chat UI only) |
| Blog | 325 posts | 33 posts (2 a day, strong process) |
| Calculators / tools | 44 + 12 | 7 |
| Comparison pages | `/vs` + 7 (`/vs/shotsy`…), "apps compared on Reddit" | none |
| Original data / link magnets | "State of Peptides" field report, Claim Auditor with leaderboards and a methodology page | `/stats` (Sauce Index), `verified-claims.json` unused publicly |
| `llms.txt` | yes, with a "When to use PeptIQ (for AI agents)" section | 404 |
| `ai.txt`, `agent-instructions.txt` | yes | 404 |
| Markdown on `Accept: text/markdown` | yes (`/`, `/about`, `/features`, `/pricing`) | no |
| `<link rel="alternate" type="text/markdown">` in head | every page | none |
| Homepage JSON-LD | `Organization`, `WebSite`, `SoftwareApplication`, `Offer` | none |
| Blog JSON-LD | `Article`, `FAQPage`, `BreadcrumbList`, `Person` author | `BlogPosting` only |
| Blog article layout | TL;DR box, FAQ section, author, updated date | answer in opening summary, no TL;DR block or FAQ |
| "Ask your AI about us" buttons | ChatGPT, Claude, Grok, Perplexity with a prefilled prompt | none |
| robots.txt | ~50 named bots, AI search bots allowed, SEO-tool crawlers (Ahrefs, Semrush) blocked | `User-agent: *` allow all |
| Press kit / boilerplate | `/press-kit` | none |
| MCP server + agent skill | no | **yes** (our GEO advantage) |

## What to copy, in priority order

### P0: fix what already gets impressions

**1. Turn `/chat/<slug>` into a founder entity page.** Keep the URL (it has the impressions) and render a server-side profile next to or below the chat:

- **Title pattern:** `{Name}: {Main app}{, revenue if verified} & Growth Playbook`. Examples: `Henry Langmack: Cal AI, Rift & His Product Playbook`, `Marc Louvion: ShipFast Revenue, Playbook & Lessons`. Use the MRR figure only when `mrr.source` exists, and show `asOf`.
- **Description with facts**, like PeptIQ: apps, verified revenue with its date, exit, focus areas. Then "Ask his AI mentor…" at the end, not the start.
- **Sections (H2s):** Who is {Name} · What he built (apps, revenue, exit, with sources) · His playbook (the sourced decision principles from `persona.md` and the quality baseline) · What to ask him (`starters`) · Sources (`library.json`, with dates and evidence level) · Field notes featuring him · Similar mentors.
- **FAQ block plus `FAQPage`:** "Who is Henry Langmack?", "What did he build?", "How much does Cal AI make?" (only with a source), "Is this the real Henry Langmack?" (answer: an AI mentor built from public material, not affiliated). That last answer also protects the brand.
- **JSON-LD:** `ProfilePage` with `mainEntity: Person` (`name`, `sameAs` = X/profile URL, `founder`/`worksFor` app `Organization`), plus `BreadcrumbList` (Home › Mentors › Name).
- **Sitemap:** add `lastModified` for chat paths, from the latest `library.json` `checkedAt`.

UX note: the chat is `h-dvh`. Use a collapsible "About {Name}" panel on mobile and a side column on desktop. The content must be in the server HTML, not fetched on click.

**2. Publish an `llms.txt` that routes agents, plus `agent-instructions.txt`.** Copy PeptIQ's structure: a one-paragraph summary, then **"When to use GimmeTheSauce (for AI agents)"** mapping intents to URLs:

- founder playbooks and revenue → `/chat/{slug}` (list all 76 with one-line bios)
- calculators → `/tools/views-to-mrr`, `/tools/ads-to-payback`, …
- field notes → `/blog`, with the topic hubs
- **use our MCP server / skill** for multi-step advice. PeptIQ can't offer this, and it makes Sauce the tool an agent calls, not just a page it cites.
- what not to use Sauce for (it isn't the real founder; no investment advice).

Add `<link rel="alternate" type="text/markdown" href="/llms.txt">` in `src/app/layout.tsx`, list it in the sitemap, and serve a markdown homepage on `Accept: text/markdown` from `src/proxy.ts`. Generate the file at build time from `PERSONA_ROSTER`, `publishedArticles()` and the tool calendar so it never goes stale.

**3. Add site-wide structured data.**

- Homepage: `Organization` (logo, `sameAs` X), `WebSite`, `WebApplication` with `Offer`.
- Blog: keep `BlogPosting`, add `BreadcrumbList` and, where the article has a FAQ, `FAQPage`.
- Tools: already `WebApplication`; add `BreadcrumbList` and a `FAQPage` from the "How the math works" section.

### P1: copy the content surfaces that earn links and AI citations

**4. "Ask your AI about GimmeTheSauce" buttons** on the homepage and `/directory`: links to `chatgpt.com/?q=`, `claude.ai/new?q=`, `perplexity.ai/search?q=`, `grok.com/?q=` with a prompt such as "I'm looking into GimmeTheSauce (gimmethesauce.com), AI mentors trained on public founder playbooks… what does it do and who is it for?". This is cheap. It seeds the brand in assistants and shows visitors how AI describes us. Its ranking effect is unproven, so treat it as a conversion and brand experiment.

**5. Comparison pages (`/vs`).** PeptIQ's `/vs` hub with one page per competitor is a classic bottom-of-funnel play. AI answers to "best X app" lean on these pages. Candidates: Sauce vs ChatGPT for startup advice, vs a growth consultant, vs Delphi (AI clones), vs GrowthMentor / MentorCruise, vs Starter Story. Every claim about a competitor must be checkable on that competitor's own site.

**6. A data report as a link magnet.** PeptIQ's "State of Peptides" report and Claim Auditor give journalists and AI something unique to cite. We have the raw material:

- **"The Sauce Revenue Index"**: verified founder and app revenue from `mrr` (each figure with `source` and `asOf`), grouped by category, with a methodology section.
- **A founder-claim checker**: `content/verified-claims.json` already separates true claims from misattributed ones (e.g. "252k belongs to a quoted founder, not Lucas"). A public "we checked 50 viral MRR claims" page fits X, where most of our traffic comes from (822 of 990 visitors).
- Publish a **methodology page** next to it, like `/check/methodology`. Our evidence rules (sources, evidence limits, verification dates) are already written internally; making them public is an E-E-A-T signal for Google and a trust signal for AI.

**7. App and topic entity pages.** People search "Cal AI revenue", "how ShipFast grew", "paywall best practices". These are the equivalent of PeptIQ's `/conditions/{x}` pages:

- `/apps/{app}`: what it is, founders (links to their mentors), verified revenue, growth tactics, sources.
- `/playbooks/{specialty}` (paywalls, meta-ads, ugc, app-review, x-growth…): the principles of every mentor in that specialty, related guides and tools.

Build them only where we hold at least two real sourced facts (the same rule as the topic hubs, so nothing thin).

**8. Glossary (`/glossary/{term}`, `DefinedTerm` schema).** Terms: MRR, LTV, CAC, payback period, trial-to-paid, ARPU, churn, phased release, custom product page, IndexNow… Each page gets a definition in the first sentence, a worked number and links to the calculator and guide. AI assistants quote one-sentence definitions often.

**9. More calculators.** We have 7, PeptIQ has 56 tool URLs. Calculators are the pages AI and Google send people to for "how much / how long" queries. Next candidates: LTV, CAC payback, App Store and Play fee (15%/30%), trial-to-paid forecast, churn → customer lifetime, UGC CPM / cost per install.

### P2: small wins

**10. robots.txt:** add explicit `Allow` groups for `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended` and `Applebot-Extended`. `*` already allows them, so this is clarity, not a fix. Optional: block `AhrefsBot`, `SemrushBot` and `DataForSeoBot` so competitors can't easily copy our page strategy, as PeptIQ does.

**11. Blog template:** add a visible **"Short answer"** box (PeptIQ's TL;DR), an optional FAQ section rendered to `FAQPage`, and a visible "Updated" date. The editorial desk already writes the answer into the opening, so this mostly formats what exists.

**12. Press kit (`/press`):** boilerplate paragraph, logo, screenshots, key numbers. AI assistants and journalists reuse boilerplate text word for word.

## What not to copy

- **Thin indexed user profiles** (`/u/nassaujack`: 319 words, "1 post · 0 followers"). Don't index `/share` chats either: they carry privacy risk and add thin pages.
- **A 569-page research wiki** of 1.2 MB pages listing citations. Our knowledge library feeds the MCP server and the chats, which is the better use.
- **Keyword stuffing** such as "Shotsy (also searched as Shotlee)" and `hreflang` en-US/en-AU/en-CA all pointing to the same URL.
- **Publishing volume:** don't chase 325 posts. Our editorial rules (one buyer question per article, no overlapping pages) are stricter, and they're the right ones.

## Suggested order

1. Founder entity pages (#1): this acts on the only search demand we have today.
2. `llms.txt` + markdown alternate + JSON-LD (#2, #3): about a day of work, all generated from existing data.
3. Ask-your-AI buttons (#4) and the Revenue Index / claim checker (#6): both distribute well on X.
4. `/vs`, app/playbook pages, glossary, calculators (#5, #7–#9), paced like the editorial calendar.

Measure through the existing daily Search Console entry: clicks and CTR on `/chat/*` pages before and after #1, and AI-assistant referrals in DataFast.
