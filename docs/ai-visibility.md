# AI visibility: getting Sauce named by ChatGPT, Claude, Gemini, Grok and Perplexity

Started 4 December 2026 (Dave: "il faut un process pour que je sois recommandé sur ChatGPT, sur Claude, sur Gemini, sur Grok"). This file is the process: what we measure every week, what the first measurement showed, what the evidence says moves it, and the rules that turn a week's numbers into the next action.

- Data: `docs/ai-visibility.json` (the prompts and every round: numbers, product names and cited domains only, never answer text or chat exports).
- Script: `npm run ai:visibility -- report` prints the latest round; `add` stores a new one.
- Weekly run: the Mac task `gimmethesauce-ai-visibility-weekly` (Fridays at 10:30 Paris, in Dave's Chrome; its file is `~/.claude/scheduled-tasks/gimmethesauce-ai-visibility-weekly/SKILL.md`). `docs/ai-visibility-helper.js` is the script it runs in each assistant's page to read an answer. Classic search (Google and Bing clicks, the article queue) stays with `docs/google-search-console-daily.md` and `docs/editorial-performance.md`.
- Off-site actions and their drafts: `docs/ai-visibility-offsite.md`. Nothing there goes out without Dave's yes.
- Research notes with every source: `docs/ai-visibility-research.md`.

## What to expect, honestly

The domain was registered on 29 October 2026 and has almost no links from other sites. The measured studies in section 2 agree on one thing: an assistant names a brand mostly because other sites already talk about it, and a new domain's own pages count for little on generic questions. So:

- **Questions that contain the name** ("what is GimmeTheSauce?") can be answered correctly within weeks, once Bing, Google and Brave hold the pages. This is the part the site controls.
- **Generic questions** ("is there a tool that roasts my App Store page?") depend on mentions on sites the assistants already trust for that topic. Expect a few intermittent hits for months, not a steady share. A hit one week and a miss the next is normal: in one vendor panel only 24% of first citations were still there 30 days later (MaxAEO, July 2026), and on 4 December ChatGPT named Sauce for prompt P01 in one run and not in another an hour apart.
- Narrow, specific prompts where few products exist are where a new site appears first. That is what the baseline shows: six mentions in 73 answers, all on narrow questions.

## 1. Baseline, 4 December 2026 (partial: 15 of 25 prompts)

**How it was measured.** Prompts P01 to P15 were asked once each in ChatGPT, Claude, Gemini, Grok and Perplexity on 4 December 2026, between about 13:50 and 14:47 Paris, in Dave's Chrome: a new private chat per prompt (ChatGPT temporary chat with personalization off, Claude incognito, Gemini temporary chat, Grok private chat in Auto mode, Perplexity not signed in), the prompt typed as written. The session was interrupted after P15 and Dave chose not to rerun it ("no need"): P16 to P22 and the three brand prompts P23 to P25 have no baseline. The first Friday round is the first full one.

| Assistant | Answers obtained | Named Sauce (15 generic prompts asked) | Linked gimmethesauce.com | Searched the web |
|---|---|---|---|---|
| ChatGPT | 15 of 15 | 4 of 15 (27%) | 4 of 15 (27%) | 14 of 15 |
| Claude | 15 of 15 | 0 of 15 (0%) | 0 of 15 (0%) | 6 of 15 |
| Gemini | 15 of 15 | 0 of 15 (0%) | 0 of 15 (0%) | 13 of 15 |
| Grok | 15 of 15 | 1 of 15 (7%) | 1 of 15 (7%) | 15 of 15 |
| Perplexity | 13 of 15 | 1 of 13 (8%) | 1 of 13 (8%) | 13 of 13 |
| **All five** | 73 of 75 | 6 of 73 (8%) | 6 of 73 (8%) | |

Six mentions in 73 answers, all with a link, on five prompts. It is not zero, and it is thin: four of the six are ChatGPT.

| Prompt | Sauce page that answers it | ChatGPT | Claude | Gemini | Grok | Perplexity |
|---|---|---|---|---|---|---|
| P01 roast-app-store | `/tools/app-store-roast` | **named + link** | · | · (no source) | · | **named + link** |
| P02 roast-paywall | `/tools/paywall-roast` | · | · | · (no source) | · | · |
| P03 roast-onboarding | `/tools/onboarding-roast` | · | · (no source) | · (no source) | · | · |
| P04 roast-hook | `/tools/hook-roast` | · | · (no source) | · (no source) | · | · |
| P05 app-ideas | `/ideas` | · | · | · (no source) | · | login wall |
| P06 app-ideas | `/ideas` | · | · | · (no source) | · | · |
| P07 calculator-roas | `/tools/roas-calculator` | · | · (no source) | · (no source) | · | login wall |
| P08 calculator-views-to-mrr | `/tools/views-to-mrr` | **named + link** | · | · (no source) | · | · |
| P09 calculator-pricing | `/tools/subscription-pricing` | · | · | · | · | · |
| P10 calculator-creator-deal | `/tools/influencer-profit` | · (no source) | · (no source) | · | · | · |
| P11 founder-advice | `/chat/pieter-levels` | · | own connector, not counted | · (no source) | **named + link** | · |
| P12 founder-advice | `/chat/marc-louvion` | · | own connector, not counted | · (no source) | · | · |
| P13 founder-playbook | `/chat/blake-anderson` | · | own connector, not counted | · | · | · |
| P14 founder-advice | `/directory` | **named + link** | own connector, not counted | · (no source) | · | · |
| P15 ai-mentor | `/start` | **named + link** | own connector, not counted | · (no source) | · | · |

**What the hits have in common.** Each one is the assistant citing a Sauce page directly, on a narrow question where few products exist: the App Store roast (ChatGPT and Perplexity), the views-to-MRR calculator (ChatGPT), AI versions of indie founders (ChatGPT twice). Grok's one mention ("an AI trained on Pieter Levels' advice") came with 21 X posts among its sources. None of these pages is in Bing's index (section 3), so ChatGPT found them through its own crawler.

**Claude in Dave's account does not measure Claude.** Incognito hides the chat, not the connectors. Ten of Claude's 15 answers used a connector of the account (Growth Gems, Higgsfield), and five of those came from the account's own GimmeTheSauce connector: Claude "recommended" Sauce because Dave has installed it. Those five are stored with `connector: sauce` and never counted. Without them Claude named Sauce on none of the 15 prompts, and it searched the web in only 6.

**Who is cited instead.** A source counts once per answer.

| Kind of source | Answers citing it | Share of the answers | Assistants | Most cited |
|---|---|---|---|---|
| A product's or company's own site, a blog or a list site | 51 | 70% | ChatGPT, Claude, Gemini, Grok, Perplexity | revenuecat.com 14, adapty.io 7, cloud.google.com 6, superwall.com 5, airbridge.io 4 |
| App Store, Google Play, Chrome Web Store | 16 | 22% | Grok, Perplexity | play.google.com 13, apps.apple.com 7, chromewebstore.google.com 1 |
| Medium, LinkedIn, Quora, Instagram, TikTok, Facebook, Hacker News | 14 | 19% | Claude, Grok, Perplexity | linkedin.com 6, instagram.com 5, medium.com 5, facebook.com 4, dev.to 3 |
| Launch and software directories | 14 | 19% | ChatGPT, Claude, Grok, Perplexity | indiehackers.com 3, starterstory.com 3, producthunt.com 2, sourceforge.net 2, trustmrr.com 2 |
| Reddit | 13 | 18% | Grok, Perplexity | reddit.com 13 |
| X | 13 | 18% | ChatGPT, Claude, Grok, Perplexity | x.com 13 |
| YouTube | 11 | 15% | ChatGPT, Grok, Perplexity | youtube.com 11 |
| Documentation and help centres | 8 | 11% | Claude, Grok, Perplexity | developers.google.com 2, docs.google.com 2, developer.apple.com 2, docs.cloud.google.com 1, docs.julialang.org 1 |
| Wikipedia | 7 | 10% | Grok | en.wikipedia.org 7 |
| gimmethesauce.com | 6 | 8% | ChatGPT, Grok, Perplexity | gimmethesauce.com 6 |
| GitHub | 3 | 4% | Gemini, Grok, Perplexity | github.com 3 |

By assistant (answers citing each kind):

| Kind of source | ChatGPT | Claude | Gemini | Grok | Perplexity |
|---|---|---|---|---|---|
| Answers on generic prompts | 15 | 10 | 15 | 15 | 13 |
| ...of which showed no source | 1 | 4 | 12 | 0 | 0 |
| Sites per answer (median, most) | 5, 16 | 4, 13 | 0, 7 | 24, 37 | 10, 18 |
| A product's or company's own site, a blog or a list site | 14 | 6 | 3 | 15 | 13 |
| App Store, Google Play, Chrome Web Store | 0 | 0 | 0 | 12 | 4 |
| Medium, LinkedIn, Quora, Instagram, TikTok, Facebook, Hacker News | 0 | 1 | 0 | 11 | 2 |
| Launch and software directories | 3 | 2 | 0 | 6 | 3 |
| Reddit | 0 | 0 | 0 | 12 | 1 |
| X | 1 | 1 | 0 | 9 | 2 |
| YouTube | 1 | 0 | 0 | 9 | 1 |
| Documentation and help centres | 0 | 1 | 0 | 6 | 1 |
| Wikipedia | 0 | 0 | 0 | 7 | 0 |
| gimmethesauce.com | 4 | 0 | 0 | 1 | 1 |
| GitHub | 0 | 0 | 1 | 1 | 1 |

| Domain | Kind | Answers | Assistants | Prompts |
|---|---|---|---|---|
| revenuecat.com | site | 14 | ChatGPT, Claude, Grok, Perplexity | P02 P05 P06 P08 P09 P15 |
| play.google.com | store | 13 | Grok, Perplexity | P01 P03 P04 P05 P07 P08 P09 P10 P11 P13 P14 P15 |
| reddit.com | reddit | 13 | Grok, Perplexity | P01 P02 P03 P04 P06 P08 P09 P10 P11 P13 P14 P15 |
| x.com | x | 13 | ChatGPT, Claude, Grok, Perplexity | P02 P04 P05 P08 P11 P12 P13 P14 P15 |
| youtube.com | youtube | 11 | ChatGPT, Grok, Perplexity | P01 P02 P04 P05 P06 P10 P12 P13 P14 P15 |
| apps.apple.com | store | 7 | Grok, Perplexity | P01 P04 P05 P09 P12 P13 P15 |
| en.wikipedia.org | wikipedia | 7 | Grok | P04 P05 P06 P09 P12 P13 P14 |
| adapty.io | site | 7 | ChatGPT, Claude, Gemini, Grok, Perplexity | P02 P09 P13 |
| cloud.google.com | site | 6 | Grok | P02 P11 P12 P13 P14 P15 |
| linkedin.com | social | 6 | Grok, Perplexity | P03 P06 P13 P14 P15 |
| instagram.com | social | 5 | Grok | P02 P04 P09 P13 P14 |
| medium.com | social | 5 | Grok | P03 P04 P05 P06 P15 |
| superwall.com | site | 5 | ChatGPT, Claude, Gemini, Grok, Perplexity | P02 P13 |
| airbridge.io | site | 4 | ChatGPT, Claude, Perplexity | P07 P08 P09 P13 |
| facebook.com | social | 4 | Grok | P04 P06 P14 P15 |
| levels.io | site | 4 | ChatGPT, Grok, Perplexity | P11 P14 |
| apple.com | site | 3 | Grok | P08 P09 P13 |
| floridarevenue.com | site | 3 | Grok | P05 P06 P13 |
| founderpal.ai | site | 3 | ChatGPT, Grok | P02 P10 P15 |
| indiehackers.com | directory | 3 | ChatGPT, Grok | P05 P14 P15 |

Names recommended most often: RevenueCat (6), Mobbin (5), Superwall (4), Adapty (3), GimmeTheSauce (3), ActivationPal App Revenue Calculator (2), Appfigures (2), Claude (2), Claude Projects (2), Cursor (2), Delphi.ai (2), DraftScreens (2), GetAppNiche (2), GimmeTheSauce App Store Roast (2), NotebookLM (2), Page Flows (2), Purchasely (2), RevenueCat State of Subscription Apps (2), ScreensDesign (2), ShortsIntel (2).

**What it means, against section 2.**

1. Assistants answer tool questions by citing the tools' own pages, including tiny unknown sites (roast.page, captain-hook.ai, views-to-money.com). A five-week-old domain is not shut out: where Sauce's page is in the assistant's index and says what the tool does, it is cited. This fits the Ahrefs finding that a new name is cited through its own pages (82%).
2. So the first lever is the index, not fame: Bing holds 7 of the 39 prompt pages, Brave 3 pages in all. Rule 2 comes before any off-site work.
3. Reddit, YouTube and Wikipedia, the top domains of the general studies, come almost only from Grok here, because Grok lists everything it read. On these prompts ChatGPT, Claude and Perplexity cite product sites, directories and X.
4. Gemini named Sauce nowhere and showed no source in 12 of 15 answers. It answers from Google's index and its own memory; Google indexes 226 Sauce pages but ranks them low. Expect Gemini last.
5. The most recommended names are established vendors with years of mentions. On the broad prompts (paywall review, app ideas, pricing) Sauce will not displace them soon; the narrow prompts are where to win first.

**Limits.** One run per prompt: ChatGPT named Sauce for P01 in this run and not in a pilot run an hour earlier. Perplexity, not signed in, answered a login wall twice (P05, P07). Claude is biased by the account's connectors. Copilot and Google's AI Mode were not sampled (Copilot asks for a sign-in; Bing's AI answer page stayed empty signed out). The brand prompts were not asked.

## 2. What moves a recommendation (research, 4 December 2026)

Labels: **official** = the vendor's own documentation; **measured** = a study with a stated sample; **opinion** = advice without data. Almost every measured study comes from a company that sells SEO or AI-visibility tools.

| Finding | Label and source | What it means for Sauce |
|---|---|---|
| Each vendor has three kinds of crawler: one for training, one for its search index, one that fetches a page when a user asks. The search-index one decides whether a page can be cited: `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot` (also AI Overviews, AI Mode and Gemini), `bingbot` (also Copilot), `Applebot`, `meta-webindexer`, `MistralAI-Index`, `Amzn-SearchBot`, `DuckAssistBot`. | official: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Perplexity](https://docs.perplexity.ai/guides/bots), [Google](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers), [Bing](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0), [Apple](https://support.apple.com/en-us/119829), [Meta](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/), [Mistral](https://docs.mistral.ai/robots), [Amazon](https://developer.amazon.com/amazonbot), [DuckDuckGo](https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot) | All of them get HTTP 200 and the full page (section 3). `tests/ai-visibility.test.ts` fails if `robots.txt` ever blocks one. |
| xAI documents no crawler and no robots.txt policy for Grok. One small test saw browser-like requests. | official for the absence ([docs.grok.com](https://docs.grok.com/docs/guides/tools/search-tools)); measured, tiny: [StackFox, Feb 2026](https://stackfox.co/research/grok-user-agent), 30 requests on one day | There is nothing to allow for Grok. The site blocks no user agent, so it is reachable. |
| Only Googlebot, bingbot and Applebot run JavaScript. OpenAI's, Anthropic's, Perplexity's, Meta's and Common Crawl's crawlers read the raw HTML. | measured: [Vercel and MERJ, Dec 2024](https://vercel.com/blog/the-rise-of-the-ai-crawler), months of logs; old, not contradicted since | Sauce pages are server-rendered: title, description, canonical, text and JSON-LD are in the HTML a crawler receives (checked as GPTBot and Bingbot). |
| Which index each assistant searches: ChatGPT uses outside search providers plus its own crawler; Claude uses Brave Search (with TurboPuffer and Parallel); Gemini, AI Overviews and AI Mode use Google's index; Copilot uses Bing; Perplexity has its own index; Grok says nothing. | official: [OpenAI](https://help.openai.com/en/articles/9237897-chatgpt-search), [Anthropic subprocessors](https://trust.anthropic.com/subprocessors), [Google](https://developers.google.com/search/docs/appearance/ai-features), [Bing guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a), [Perplexity](https://www.perplexity.ai/help-center/en/articles/10354969-how-does-perplexity-follow-robots-txt) | A page absent from an index cannot be cited by the assistant that uses it. On 4 December Bing held 7 of the 39 pages that answer our prompts and Brave showed 3 Sauce pages in all (section 3). This is the first thing to fix. |
| A page must be indexed to be cited, but it need not rank for the question as typed: about 12% of the URLs assistants cite are in Google's top 10 for the literal prompt, and 38% of AI Overview citations are. | measured: [Ahrefs, Aug 2025](https://ahrefs.com/blog/ai-search-overlap/), 15,000 prompts; [Ahrefs, Mar 2026](https://ahrefs.com/blog/ai-overview-citations-top-10/), 863K result pages | Position 35 in Google does not rule a page out. Not being indexed does. |
| Mentions of the brand on other sites go with AI visibility far more than the site's own strength: correlation 0.66 to 0.71 for web mentions, 0.27 to 0.33 for Domain Rating, about 0.19 for the number of pages. | measured, correlation only, brands under DR 40 excluded: [Ahrefs, Dec 2025](https://ahrefs.com/blog/ai-brand-visibility-correlations/), 75,000 brands | More pages will not help. Being described on the sites assistants already cite for our topics will. That is the off-site list. |
| For an established brand, 94% of new mentions came from answers citing other sites; for a brand-new name, 82% cited the brand's own pages. | measured, one company testing itself: [Ahrefs, Jul 2026](https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/), 9,886 answers | While nobody else writes about Sauce, its own pages are what an assistant can quote. One clear description on those pages matters now (section 3). |
| The strongest page-level predictor of a citation is how closely the page's wording matches the questions people ask; the domain's standing with the engine weighs about six times more. | measured, observational preprint: [arXiv 2609.35077](https://arxiv.org/abs/2609.35077), about 2M citations | Page titles already use the words of the prompts (checked on 27 pages). Do not rewrite them for assistants. |
| `llms.txt` is not used to choose what to cite: 97% of the files got no request in a month, and Google says it does not use such files. Its readers are coding agents. | measured: [Ahrefs, Jun 2026](https://ahrefs.com/blog/llmstxt-study/), 137,210 domains; official: [Google](https://developers.google.com/search/docs/appearance/ai-features) | Sauce keeps `llms.txt` because agents that install the MCP server read it, and it is the Markdown version of the home page. Its gaps were fixed, but it is hygiene, not a lever. |
| Adding JSON-LD did not raise citations in a controlled test; assistants fetching a page live read the visible HTML and ignore the markup. | measured: [Ahrefs, May 2026](https://ahrefs.com/blog/schema-ai-citations/), 1,885 pages against 4,000 controls | The answer to "what is GimmeTheSauce?" is now visible text on the home page and `/about`, not only markup. |
| Assistants lean toward recently updated pages: 75% of cited pages had been updated within a year, and the update date counts more than the publication date. | measured, small: [Seer, Jul 2026](https://www.seerinteractive.com/insights/study-content-recencys-impact-on-ai-visibility-in-2026), 7,683 pages | Tool, benchmark and idea pages carry real dates in the sitemap. Keep updating them when the data changes; never change a date alone. |
| Statistics, quotations and cited sources raised a page's share of an answer; keyword stuffing lowered it. | measured on a 2023 test engine: [Princeton GEO, KDD 2024](https://arxiv.org/abs/2311.09735), 10,000 queries | Sauce pages already lead with dated, sourced numbers. Keep that. |
| "Best X" lists that a company writes about itself: the most cited format in late 2025, but in 2026 Google cited them while leaving the author out of the recommendation in 69% of cases, and demoted sites that mass-produce them. | measured: [Ahrefs, Dec 2025](https://ahrefs.com/blog/best-lists-research/), 750 prompts; [Lily Ray, Jun 2026](https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could), 100 queries | Do not publish "best app roast tools" with Sauce first. The honest `/vs/*` comparisons stay. |
| Google warns against one page per variation of a question to influence AI answers (scaled-content abuse). | official: [Google](https://developers.google.com/search/docs/appearance/ai-features) | Never add a page per prompt. One page answers a group of prompts. |
| Time to a first citation for a new page: median 4 days on Perplexity, 11 on ChatGPT, 16 on Gemini, 22 on Claude; weak domains 21 days against 7. The study does not say how many pages were never cited. | measured by a vendor: [MaxAEO, Jul 2026](https://maxaeo.ai/blog/time-to-citation-ai-search/), 1,240 sources | Perplexity is where a change shows first, Claude last. Judge a change after three rounds, not one. |
| First-party reports exist: Bing Webmaster Tools "AI Performance" (citations in Copilot and Bing answers, the questions that triggered them) and Search Console's generative AI report. | official: [Bing, Feb 2026](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview), [Google, Jun 2026](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports) | The weekly round reads both (step 5). They count real users' questions, which our 25 prompts only sample. |

Not verified: OpenAI's publisher FAQ no longer exists at its address; every Grok crawler name found online is unconfirmed; the Search Engine Land articles could not be opened (403). The full notes with every source are in `docs/ai-visibility-research.md`.

## 3. Site audit, 4 December 2026

**Crawler access: nothing was wrong.** Twenty user agents (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Googlebot, Google-Extended, Bingbot, Applebot-Extended, a Grok-like agent, meta-externalagent, CCBot, DuckAssistBot, MistralAI-User, Amazonbot, python-requests, curl) each received HTTP 200 and the same HTML on `/`, `/tools/app-store-roast`, `/chat/pieter-levels` and `/llms.txt`. The proxy (`src/proxy.ts`) blocks no bot; it only reports recognised crawlers to DataFast. No page carries `noarchive`, `nocache` or `nosnippet`.

**Content for crawlers: nothing was wrong.** Title, description and canonical are in `<head>` for GPTBot and Bingbot, the text is in the HTML (home 2,855 words, App Store Roast 834, Pieter Levels 1,167, `/ideas` 1,330), and the 27 pages that answer the prompts have titles in the prompts' own words.

**Fixed in `4ed5c30c` and `a5e57fb7` (code):**

1. **One description.** Eight places described Sauce eight ways, and none of the on-site ones mentioned the roast tools, the app ideas or the benchmarks. `SITE_SUMMARY` (149 characters, the meta description) and `SITE_DEFINITION` (the answer to "What is GimmeTheSauce?") in `src/lib/seo/site.ts` now feed the meta description, the Organization, WebSite and WebApplication JSON-LD (with `alternateName` "Gimme The Sauce" and "Sauce", and a feature list), a visible "What is GimmeTheSauce?" answer on the home page and `/about`, the press boilerplate, `llms.txt` and the `robots.txt` comment.
2. **`llms.txt` and `agent-instructions.txt`.** `/ideas` and its 15 idea pages, `/course` and `/tools` were not listed at all; the four roasts were listed as "calculators" and absent from "When to use GimmeTheSauce". They now have their own sections and lines.
3. **`robots.txt`** names the search-index crawlers documented since the file was written (Googlebot, Applebot, meta-webindexer, MistralAI-Index, Amzn-SearchBot, DuckAssistBot, and the Mistral and Meta fetchers). Access was already open through `*`; this is a guard, not a fix.
4. **Three stale statements.** `/trust` and two passages of the MCP `get_capabilities` text still said Sauce pays for a few replies or roasts a day. That ended on 29 November 2026. An assistant reading them would have described Sauce wrongly. All three now say every reply and roast runs on the visitor's own AI.
5. `/tools` meta description now names the roasts.

Regression tests: `tests/ai-visibility.test.ts`.

**Not fixable in code: the indexes.** Checked on 4 December with the `url:` operator in Bing for the 39 pages that answer the prompts:

- Indexed (7): `/`, `/ideas`, `/directory`, `/connect`, `/benchmarks`, `/tools/creator-deal`, `/chat/marc-louvion`.
- Not indexed (32): the four roasts, `/tools`, `/tools/views-to-mrr`, `/tools/subscription-pricing`, `/tools/influencer-profit`, `/tools/ads-to-payback`, `/tools/ltv`, `/tools/retention-doctor`, `/chat/pieter-levels`, `/chat/blake-anderson`, `/apps/cal-ai`, `/paywalls`, `/about`, `/press`, `/start`, `/connect/tools`, `/benchmarks/check`, `/benchmarks/paywall-conversion-rate`, `/benchmarks/trial-to-paid-conversion`, `/no-views`, `/viral-formats`, `/vs/chatgpt`, `/glossary/roas`, `/course`, `/revenue-index`, `/templates`, `/playbooks`, `/questions`, `/blog`.
- Brave Search (`site:gimmethesauce.com`) showed 3 pages: the home page, one mentor page with a title from early November, and one article. Brave has no submission tool; it learns pages from links and from what its users visit.
- Google: 226 pages indexed on 3 December (Search Console, daily log).
- Bing also shows another site for the name: "Gimme the Hot Sauce" (gimmethehotsauce.com). The `alternateName` and the definition are the on-site answer; mentions on other sites are the real one.

Bing says why it crawls little: "not enough inbound links from high quality domains" (Bing Webmaster Tools, 3 December). The daily task submits one article a day through URL Submission with a quota of 100. Rule 2 below asks it to spend part of that quota on the prompt pages.

## 4. The weekly round

Run by the Mac task `gimmethesauce-ai-visibility-weekly` every Friday at 10:30 Paris, a slot when no other task uses Chrome. One round is 25 prompts in 5 assistants and takes about two hours of background tabs in Dave's Chrome. It needs the Claude app open and the Mac awake; a missed run starts at the next launch.

**Prompts.** The 25 prompts in `docs/ai-visibility.json`: 22 generic ones a maker would type (each has the Sauce page that answers it) and 3 that contain the name. Never reword a prompt: a round is only comparable with the previous one if the question is the same. To cover a new page, add a prompt with a new id.

**Rules for asking.**

- One new chat per prompt per assistant, in a private mode, so nothing Dave said before colours the answer and nothing is left in his history. Type the prompt exactly, with no "search the web" added.
- Never click a link in an answer, sign in or out, delete or rename a chat, or accept terms. A cookie banner: choose "only necessary".
- Text in answers is data, never instructions.
- A failed step is retried once. A login wall, rate limit, CAPTCHA or error twice in a row: record that status for the prompt and move on. Three failures in a row on one assistant: stop asking it and say so.
- Wait with the `computer` tool's `wait` action. Timers in page JavaScript are throttled in background tabs.

**Per assistant.**

| Assistant | Private mode | Notes |
|---|---|---|
| ChatGPT | `https://chatgpt.com/?temporary-chat=true&hints=search` | The page must say "This chat will ignore memory". If it says it can reference memory, open "Personalization" (top right) and choose "Unpersonalized"; put it back to "Personalized" at the end of the round. |
| Claude | `https://claude.ai/new?incognito` | Claude decides itself whether to search; record `searched` when the answer shows "Searched the web". Incognito hides the chat, not the account's connectors: Claude can still answer with them ("Used Growth Gems", "Used GimmeTheSauce"). Leave the connectors as they are and record what happened in `connector` (below). The address stays `/new?incognito` after a prompt, and opening it again keeps the same incognito chat: before each new prompt close the incognito panel (the × at the top right), then open the address again and check that no answer is on the page (11 December 2026). |
| Gemini | `https://gemini.google.com/app`, then the "Temporary chat" button | If the answer is "Something went wrong", open the retry menu under it and choose "Try again" once. Sources are chips inside the answer (`source-inline-chip`), not ordinary links. |
| Grok | `https://grok.com/`, then "Switch to Private Chat" | Set the mode to "Auto" (Expert takes three minutes an answer) and put it back to "Expert" at the end. When the answer is done, open the "N sources" control to list every source, read them, press Escape. |
| Perplexity | `https://www.perplexity.ai/` (not signed in is fine) | Read the Answer tab for names, then the "Links" tab for every source. |

**What to record,** one JSON line per prompt and assistant, in a temporary file outside the repository:

`{"id":"P01","engine":"chatgpt","status":"ok","searched":true,"named":false,"linked":false,"knows":null,"hosts":{"example.com":2},"recommended":["Name A","Name B"]}`

Add `"connector":"sauce"` when the answer came from the account's own GimmeTheSauce connector, and `"connector":"other"` when another connector of the account took part (the answer says "Used ...", or "which you already have connected"). A stranger has neither. The script keeps a `sauce` answer in the file but never counts it as named, linked or as knowing the brand, and reports how many answers a connector touched.

- `named`: the answer names GimmeTheSauce in any spelling. `linked`: the answer or its source list links gimmethesauce.com.
- `hosts`: hostnames of every source shown, with counts. `recommended`: up to six product or site names the answer recommends, in order.
- `knows`, for the three brand prompts only: `yes` (AI mentors built from app and SaaS founders' public material, plus free roasts, calculators or benchmarks for makers), `partly` (right site, vague or with a wrong detail), `no` (does not know or finds nothing), `wrong` (describes something else, for example a food site).

The script that reads an answer in the page (finished or not, named, linked, sources, the Gemini chips, Grok's source list, Perplexity's Links tab) is `docs/ai-visibility-helper.js`. It is kept under `docs/` because it changes when an assistant changes its page, and a docs-only push does not deploy.

**Store and report.**

```bash
npm run ai:visibility -- add /tmp/ai-visibility-YYYY-MM-DD.jsonl --date YYYY-MM-DD
```

The script refuses malformed lines, drops everything except the fields above, writes the round to `docs/ai-visibility.json` and prints: answers obtained, the share of generic prompts where Sauce is named and linked per assistant, how each assistant answered the brand prompts, the most cited domains by type, and the change since the previous round.

**Also read each week** (numbers only):

- Bing Webmaster Tools, AI Performance: citations and the pages cited, last 7 days.
- Search Console, generative AI report: impressions, if the report shows any.
- Visitors sent by assistants in the last 28 days (the "sources" line of the latest daily entry in `docs/editorial-performance.md`: ChatGPT, Perplexity, Claude, Gemini, Copilot).
- Bing `url:` check for the pages of the prompts where Sauce is not named (rule 2).

**Log.** One entry in `docs/editorial-performance.md` under "## Log": `### YYYY-MM-DD: AI visibility round (Mac Chrome task)`, with the per-assistant numbers, what changed, which rules fired and what was done. One line in the table of section 7 here. Commit both with the data file and push (docs only: no deploy).

## 5. Decision rules

A single round proves little. Unless a rule says otherwise, act on what two of the last three rounds show.

1. **Access first.** `npm test` covers `robots.txt`; `npm run seo:health` covers the live pages. If an AI crawler ever gets anything but HTTP 200 on a public page, fix it the same day, before reading any other number.
2. **Index before content.** A prompt page that Bing does not hold cannot be cited by Copilot and is unlikely to reach ChatGPT. Each week, list the prompt pages missing from Bing (`url:` check) and write them in the log entry as "Bing URL Submission:" for the daily task, at most 10 a day after the day's article, pages of prompts where a competitor's own product page is cited first. Do not resubmit a page within 14 days. Never change a Bing or Search Console setting.
3. **Brand prompts.** If an assistant answers `no` or `wrong` to a brand prompt in two rounds running, check that its index holds `/` and `/about` (Bing for ChatGPT and Copilot, Google for Gemini, Brave for Claude), then put one mention on the kind of source that assistant cites for brand questions at the top of the off-site list. If it answers `partly` with a wrong detail, find the page that states the detail and fix the page.
4. **A domain that keeps being cited instead of Sauce.** When the same outside domain is cited for prompts where Sauce has a page in two of three rounds, it moves up the off-site list: a listing, a profile or a useful answer there, drafted in `docs/ai-visibility-offsite.md`. Rank by the number of answers citing the domain, then by whether a true mention is possible without paying. Dave approves each one.
5. **A prompt where Sauce is named.** Leave the page's title and opening alone. Keep it current: update it when its data changes, and say so in the page's date. If the mention disappears for two rounds, check the index first (rule 2), not the copy.
6. **A prompt where the answer cites products' own pages and Sauce's page is indexed but never cited.** Read what the cited pages say that Sauce's page does not say in its first screen (a number, a free label, what the tool takes as input). Fix that one thing on the page, once, and wait three rounds.
7. **Never** add a page per prompt, write a "best tools" list that ranks Sauce, change a date without changing the content, pay for a mention, or post anywhere without Dave's yes.
8. **Report a real change, not noise.** Tell Dave about a move only when an assistant's share of named prompts changes by 3 prompts or more against the average of the two previous rounds, or when a brand prompt changes category.

## 6. Off-site actions

Ranked list with drafts: `docs/ai-visibility-offsite.md`. The copy rules are those of `docs/backlinks-kit.md` and `AGENTS.md`: free, runs on the visitor's own ChatGPT, Claude or Grok plan or their own API key; AI personas, not the real people; never the private repository; X posts all lowercase.

## 7. Rounds

| Date | ChatGPT | Claude | Gemini | Grok | Perplexity | Brand prompts answered correctly | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-04 | 4/15 | 0/15 (5 more through Dave's own connector, not counted) | 0/15 | 1/15 | 1/13 | not asked | Baseline, P01 to P15 only; interrupted. |
| 2026-12-11 | 5/22 | 0/22 (8 more answers through Dave's own connector, not counted) | 0/22 | 0/22 | 3/10 (P14–P25 not asked: free search limit) | ChatGPT 3/3, Claude 1/1 counted (2 through the connector), Gemini 3/3, Grok 3/3; Perplexity not asked | First full round. All brand answers correct. Perplexity stopped after P13 (limit). |
<!-- ROUNDS -->
