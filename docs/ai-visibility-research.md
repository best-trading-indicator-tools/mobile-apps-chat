# What makes AI assistants name or cite a website — research notes

Researched 4 December 2026. Context: a 5-week-old site, ~500 URLs, no backlinks, free tools for mobile app and SaaS makers.

## How to read these notes

- Labels: **OFFICIAL** = the vendor's own documentation. **MEASURED** = a study with a stated sample and method (sample and dates given). **OPINION** = advice with no data. **UNVERIFIED** = I only saw it second-hand or could not open the primary page.
- Dates are the page's own date. "Undated" means the page shows none; all pages were fetched on 4 Dec 2026.
- Most pages were read through a fetch tool that summarises the page, so wording below is paraphrase unless marked as a quote. The three Bing Webmaster pages were read as raw page text. I kept verbatim quoting to one sentence (a limit I work under); open the URL for exact wording.
- Almost every MEASURED study comes from a company that sells AI-visibility or SEO tools. I separate their data from their advice, and say where two studies disagree.
- Section H lists every page I could not open.

---

## A. Crawlers: tokens, purpose, robots.txt, JavaScript, IP verification

### OpenAI
Source: https://developers.openai.com/api/docs/bots (undated; `platform.openai.com/docs/bots` now 301-redirects here). OFFICIAL.

| Token | Purpose | robots.txt | IP list |
|---|---|---|---|
| `OAI-SearchBot` (UA shows `OAI-SearchBot/1.4`) | Search index for ChatGPT search | Obeys. A site that opts out is not shown in ChatGPT search answers but can still appear as a plain navigational link. Changes take about 24 hours. | https://openai.com/searchbot.json |
| `GPTBot` (`GPTBot/1.4`) | Model training | Obeys; disallow = not used for training | https://openai.com/gptbot.json |
| `ChatGPT-User` (`ChatGPT-User/1.0`) | Fetch triggered by a user (ChatGPT, Custom GPTs, GPT Actions). Not used to decide search eligibility. | The page says robots.txt rules may not apply, because a user started the action | https://openai.com/chatgpt-user.json |
| `OAI-AdsBot` (`OAI-AdsBot/1.0`) — newer | Checks landing pages submitted as ChatGPT ads; not training | Not addressed | https://openai.com/adsbot.json |

- Each token is independent (allow OAI-SearchBot, block GPTBot is supported). If both are allowed, OpenAI may use one crawl for both. OFFICIAL, same page.
- JavaScript: the page says nothing. MEASURED: Vercel + MERJ, 17 Dec 2024, several months of server logs on nextjs.org and the Vercel network (GPTBot 569M fetches in the last month): GPTBot, OAI-SearchBot and ChatGPT-User fetch JS files but do not execute them. https://vercel.com/blog/the-rise-of-the-ai-crawler. This is two years old; I found no newer measured study that reverses it.
- UNVERIFIED: a "ChatGPT agent" that uses a real browser and does render (listed in searchVIU's compilation, updated 3 Nov 2026, https://www.searchviu.com/en/ai-crawlers-javascript-rendering/). I did not find it on OpenAI's bots page.

### Anthropic
Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler (page says "Updated over a month ago"). OFFICIAL.

| Token | Purpose | If blocked |
|---|---|---|
| `ClaudeBot` | Training crawler | Future content excluded from training sets |
| `Claude-SearchBot` | Crawls to improve search result quality (search index) | May reduce visibility and accuracy in search results |
| `Claude-User` | Fetch when a Claude user asks a question | Claude cannot retrieve the page for a user query |
| `Claude-Agent` — newer | Anthropic-hosted browser (the page mentions it for "Claude Duet" and points to a separate article) | Not described on this page |

- robots.txt: the page says Anthropic's bots honor robots.txt, support the non-standard `Crawl-delay`, and do not try to get past CAPTCHAs. Unlike OpenAI and Perplexity, the page makes no exception for the user-triggered token.
- IP verification: check the source IP against https://claude.com/crawling/bots.json. The page advises against IP-blocking as an opt-out (it stops the bot reading robots.txt).
- New: since 30 Oct 2026 Anthropic recognizes a machine-readable "no AI training" preference signal; a robots.txt rule that names ClaudeBot takes priority over the general signal.
- JavaScript: not stated. MEASURED (Vercel, Dec 2024, 370M Claude fetches): ClaudeBot does not execute JS. Claude-User and Claude-SearchBot: not measured anywhere I could find.
- Search Engine Journal's crawler list (1 Dec 2026, https://searchenginejournal.com/complete-crawler-list-for-ai-user-agents-nov-2026/588766) notes it saw no verified Claude-SearchBot requests in its log window and that the Claude-Agent page states no robots.txt policy. MEASURED-ish (their own logs; window not stated).

### Perplexity
Sources: https://docs.perplexity.ai/guides/bots (undated) and https://www.perplexity.ai/help-center/en/articles/10354969-how-does-perplexity-follow-robots-txt (undated). OFFICIAL.

| Token | Purpose | robots.txt | IP list |
|---|---|---|---|
| `PerplexityBot` (`PerplexityBot/1.0`) | Search index: surfaces and links sites in Perplexity results. Not used for foundation-model training. | Obeys. If a page is blocked, Perplexity says it may still index the domain, headline and a short factual summary. | https://www.perplexity.ai/perplexitybot.json |
| `Perplexity-User` (`Perplexity-User/1.0`) | Fetch when a user asks a question | Generally ignores robots.txt | https://www.perplexity.ai/perplexity-user.json |

- Changes take up to 24 hours. Perplexity also uses third-party crawlers to build its index and says its contracts require them to respect robots.txt. OFFICIAL.
- WAF note: Cloudflare's Bot Fight Mode cannot be skipped with a custom rule. OFFICIAL.
- Contested compliance. MEASURED: Cloudflare, 4 Aug 2025, reported undeclared crawlers impersonating Chrome from IPs outside Perplexity's published ranges and removed Perplexity from its verified-bot list (https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/ — seen via search summary, not opened). MEASURED: Tow Center, 6 Mar 2025 (1,600 queries, 20 publishers × 10 articles × 8 tools): Perplexity identified all 10 paywalled National Geographic excerpts although that publisher disallows its crawler. https://www.cjr.org/tow_center/we-compared-eight-ai-search-engines-theyre-all-bad-at-citing-news.php
- JavaScript: PerplexityBot does not render (Vercel, Dec 2024, 24.4M fetches). MEASURED.

### Google
Sources: https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers, https://developers.google.com/crawling/docs/google-extended, https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers (all undated). OFFICIAL.

| Token | Purpose |
|---|---|
| `Googlebot` | Google Search and all Search features. There is no separate crawler for AI Overviews or AI Mode: they use the Search index. |
| `Google-Extended` | Control token only, no crawler and no UA string. Controls use of crawled content for training Gemini models and for grounding outside Search. Google states it does not affect inclusion or ranking in Search. |
| `GoogleOther`, `GoogleOther-Image`, `GoogleOther-Video` | Generic crawler for product teams and one-off R&D crawls; tied to no specific product |
| `Google-CloudVertexBot` | Crawls that site owners request for Vertex AI Agents |
| `Google-Agent` (user-triggered) — newer | Agents on Google infrastructure that browse and act for a user. IPs in `user-triggered-agents.json`; Google is testing Web Bot Auth. |
| `Google-GeminiNotebook` (user-triggered) | Fetches URLs users add as sources. Replaces `Google-NotebookLM` (supported until Aug 2026). |

- User-triggered fetchers generally ignore robots.txt. OFFICIAL.
- Google says it intends to support a shared training-preference signal (`user-agent: __usage_ai-training`) in early 2027. OFFICIAL.
- Opting out of AI Overviews / AI Mode without leaving Search: a Search Console setting, "Search generative AI", rolled out to all sites on 31 Aug 2026; Google says it is not a ranking or inclusion signal elsewhere. https://support.google.com/webmasters/answer/16908024 OFFICIAL.
- IP verification: published JSON ranges (`common-crawlers.json`) plus reverse DNS ending in `googlebot.com`. OFFICIAL.
- JavaScript: Googlebot renders pages; Gemini grounding inherits this (Vercel, Dec 2024, 4.5B Googlebot fetches). MEASURED. Google's own rendering documentation: from memory, unverified today.
- UNVERIFIED: a `Gemini-Deep-Research` UA seen in logs but not documented by Google (SEJ list, 1 Dec 2026).

### Microsoft (Bing, Copilot)
Sources (read as raw text): https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0, https://www.bing.com/webmasters/help/how-to-verify-bingbot-3905dc26, https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a (all undated). OFFICIAL.

- Tokens: `bingbot/2.0` (desktop and mobile; the standard crawler), `adidxbot/2.0` (ads), `BingPreview` (page snapshots, uses the bingbot UA), `MicrosoftPreview/2.0` (snapshots for Microsoft products), `BingVideoPreview/1.0`.
- **No Copilot-specific crawler token is documented.** The Webmaster Guidelines say Bing and Copilot rely on the same crawling, indexing and ranking foundation, and that the same index feeds Copilot and "grounding API results". Blocking bingbot therefore removes a site from both.
- robots.txt: obeyed; the guidelines add that it controls crawling, not indexing.
- Meta directives that matter for Copilot: `NOINDEX` removes a URL from Bing, Copilot and grounding results; `NOARCHIVE` prevents use in Copilot answers and grounding; `NOCACHE` limits Copilot to URL, title and snippet; `NOSNIPPET` / `DATA-NOSNIPPET` may limit citation quality.
- JavaScript: bingbot renders with the latest stable Microsoft Edge engine, but the guidelines tell sites not to hide critical content behind client-side rendering and say content that cannot be reliably rendered may not be indexed or chosen for grounding.
- IP verification: reverse DNS must end in `search.msn.com`, then forward-confirm; or the Verify Bingbot tool; or the published Bingbot IP list (refresh daily).

### xAI (Grok)
- **I found no official crawler documentation.** `docs.x.ai` now redirects to `docs.grok.com`. The search-tools page (https://docs.grok.com/docs/guides/tools/search-tools, undated) says only that Grok searches the web in real time and browses pages; it names no crawler, user agent, robots.txt policy or index. OFFICIAL (for the absence).
- Third-party directories list `GrokBot`, `xAI-Grok`, `Grok-DeepSearch`, `xAI-SearchBot` and `GrokBot-LinkPreview`. None is confirmed by an xAI page I could open. UNVERIFIED. Cloudflare's AI-bot reference (https://developers.cloudflare.com/ai-crawl-control/reference/bots/, undated) lists no xAI bot at all.
- MEASURED (tiny): StackFox, Feb 2026, one test on 6 Feb 2026 on the author's own server — 30 requests from 2 IPs within about a second, sent as `Go-http-client/1.1`, old Chrome and iPhone Safari strings; none of the named Grok tokens appeared. https://stackfox.co/research/grok-user-agent. One author, one site; treat as an anecdote. JavaScript rendering not tested.
- Practical reading: there is no token to allow or block for Grok; it reaches sites with browser-like requests.

### Apple
Source: https://support.apple.com/en-us/119829 (published 4 Sep 2026). OFFICIAL.
- `Applebot`: search for Spotlight, Siri and Safari; the same crawled data may be used to train Apple's foundation models.
- `Applebot-Extended`: control token only, does not crawl; lets a site opt out of training use.
- robots.txt obeyed; if there are no Applebot rules but there are Googlebot rules, Applebot follows the Googlebot rules. Does not follow `crawl-delay`.
- JavaScript: Applebot may render pages in a browser (confirmed by Vercel 2024, 314M fetches).
- IP verification: reverse DNS in `*.applebot.apple.com`, or the published CIDR JSON.

### Meta
Source: https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/ (undated). OFFICIAL.
- `meta-externalagent/1.1`: training foundation models and indexing content. Obeys robots.txt.
- `meta-webindexer/1.1` — newer: crawls to improve AI search results; allowing it helps Meta cite and link a site.
- `meta-externalfetcher/1.1`: user-initiated fetch of single links; may bypass robots.txt.
- `meta-externalads/1.1`: ads products. `facebookexternalhit/1.1`: link previews; may bypass robots.txt for security checks.
- robots.txt may be cached up to 24 hours. The page publishes no IP ranges or verification method.
- JavaScript: meta-externalagent does not render (Vercel 2024). MEASURED.

### Mistral
Source: https://docs.mistral.ai/robots (undated). OFFICIAL.
- `MistralAI-User/1.0`: fetch for a user question in Mistral's assistant (the page calls it Vibe). IPs: https://mistral.ai/mistralai-user-ips.json
- `MistralAI-Index/1.0` — newer: automated crawl for Mistral's search index only, not training. IPs: https://mistral.ai/mistralai-index-ips.json
- `MistralAI-Training/1.0` — newer: training data; can be disallowed; no IP list published.
- The page presents these as robots.txt tokens but does not state compliance in so many words. JavaScript: not stated, not measured.

### DuckDuckGo
Source: https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot (undated). OFFICIAL.
- `DuckAssistBot/1.2`: crawls pages in real time for AI-assisted answers, which cite sources. Not used for training. robots.txt opt-out takes effect after 72 hours and does not affect organic ranking. IPs: https://duckduckgo.com/duckassistbot.json

### Common Crawl
Sources: https://commoncrawl.org/ccbot and https://commoncrawl.org/faq (undated). OFFICIAL.
- `CCBot/2.0`: builds an open web corpus (widely reused for model training). Checks robots.txt before fetching, obeys `Crawl-delay`, honors `nofollow`. Does not execute JavaScript and uses no cookies. Runs on dedicated IP ranges with reverse DNS; JSON at https://index.commoncrawl.org/ccbot.json. The page warns that other crawlers falsely identify as CCBot.

### Amazon
Source: https://developer.amazon.com/amazonbot (undated). OFFICIAL.
- `Amazonbot/0.1`: improves Amazon products; may be used to train Amazon AI models. Obeys robots.txt.
- `Amzn-SearchBot/0.1` — newer: search experiences; not for training. Obeys robots.txt and, if unnamed, follows the rules given to other search bots.
- `Amzn-User/0.1` — newer: user-triggered (for example Alexa questions); may not follow all robots.txt rules.
- No `crawl-delay` support. A `noarchive` robots meta tag means "do not use for training". Separate published IP lists for each. Changes take about 24 hours.

### Pattern across vendors
Most vendors now split into three tokens: training, search index, user fetch. The search-index token is the one that controls citation eligibility. User-fetch tokens at OpenAI, Perplexity, Google, Meta and Amazon may ignore robots.txt. Only Googlebot, bingbot and Applebot are documented or measured as rendering JavaScript; every other AI crawler measured reads the raw HTML only.

---

## B. Which web index each assistant searches

| Assistant | What the vendor says (OFFICIAL) | What tests found (MEASURED) |
|---|---|---|
| **ChatGPT search** | Launch post, 31 Oct 2024: uses third-party search providers plus content from partners (https://openai.com/index/introducing-chatgpt-search/). Help article "Searching the web with ChatGPT" (relative date only, "updated 5 hours ago" on 4 Dec 2026): it sometimes partners with other search providers, rewrites the prompt into one or more targeted queries, and links Microsoft's privacy statement — Bing is not named in the text (https://help.openai.com/en/articles/9237897-chatgpt-search). Its own crawler is OAI-SearchBot. | Ahrefs, 11 Aug 2025, 15,000 long-tail prompts, data from early July 2025: about 8% of ChatGPT's cited URLs were in Google's top 10 and about 8% in Bing's top 10 for the same prompt (https://ahrefs.com/blog/ai-search-overlap/). Ahrefs, 3 Sep 2025, 3,311 head terms: 10% URL overlap with Google's top 10, 31.8% domain overlap (https://ahrefs.com/blog/chatgpt-google-citations). Semrush, 10 Nov 2025: ChatGPT's Reddit and Wikipedia citations fell sharply in mid-Sep 2025, right after Google removed the `num=100` parameter — circumstantial sign of dependence on Google results. Reported, not measured: The Information (Aug 2025) said OpenAI partly used Google results scraped by SerpApi for news and sports (via https://www.seroundtable.com/chatgpt-serpapi-scrape-google-39989.html, 25 Aug 2025). |
| **Claude web search** | Subprocessor list (https://trust.anthropic.com/subprocessors, undated) lists three "Web Search" subprocessors: Brave Search (all products), TurboPuffer and Parallel Web Systems, Inc. (all products except Claude for Government). Plus Anthropic's own Claude-SearchBot. | Only a single-query comparison by Simon Willison, 21 Mar 2025, showing identical results in Claude and Brave (seen via search summary, not opened). UNVERIFIED beyond that. |
| **Gemini / AI Overviews / AI Mode** | Google's index. The AI-features guide says these features are built on core Search ranking systems, a page must be indexed and snippet-eligible, and the model issues a "fan-out" of related queries (https://developers.google.com/search/docs/appearance/ai-features, undated). | Ahrefs, 2 Mar 2026, 863K keyword SERPs and about 4M AI Overview URLs: 38% of cited URLs rank in the top 10 for that query, 26–31% rank 11–100, 31–37% are outside the top 100 (https://ahrefs.com/blog/ai-overview-citations-top-10/). Ahrefs measured 76% in July 2025, but changed its parsing method since. |
| **Microsoft Copilot** | Bing. Support page: Copilot generates a short query and sends it to Bing; the Sources button shows the exact query (https://support.microsoft.com/microsoft-365-copilot/how-web-search-works-in-microsoft-365-copilot-chat-and-agents, undated). Bing Webmaster Guidelines say the same index and ranking foundation serve Copilot. | First-party data only: Bing Webmaster Tools "AI Performance" report (see C). |
| **Grok** | Nothing on the index. Docs describe a web search tool (real-time search and page browsing) and a separate X search tool. | None found on which index it uses. UNVERIFIED claims in vendor blogs that it rents Bing or Brave. |
| **Perplexity** | Its own index built by PerplexityBot plus third-party crawler partners (help-center article above). | Ahrefs, 3 Sep 2025, 3,311 head terms: 65% of Perplexity's cited URLs were in Google's top 10 (28.6% on the 15,000 long-tail prompts) — the assistant most aligned with classic rankings. Reported: also a SerpApi customer (The Information, via SERoundtable). |

Disagreement to note: vendor blogs variously claim ChatGPT is "Bing-primary", "now mostly its own index" or "Google via scrapers". None of those claims had a primary source I could open. What is measured is low overlap with both Google and Bing for the literal prompt, which fits query rewriting plus its own re-ranking.

---

## C. Official guidance on being included or cited

**OpenAI.** OFFICIAL.
- Help article "Searching the web with ChatGPT" (https://help.openai.com/en/articles/9237897-chatgpt-search): to be eligible, allow OAI-SearchBot and make sure the host or CDN allows OpenAI's published search-bot IPs; results are ranked on several factors aimed at relevance and reliability; placement is not guaranteed.
- Bots page: opted-out sites are not shown in search answers.
- The "Publishers and Developers – FAQ" (article 12627856) **no longer exists at its URL**: on 4 Dec 2026 it redirects to "ChatGPT Atlas retirement" (article 20001371). Search-engine snippets of the old page said: any public site can appear; do not block OAI-SearchBot; use `noindex` to stay out (the crawler must be allowed to read it); referrals carry `utm_source=chatgpt.com`. UNVERIFIED today.
- Nothing on llms.txt or schema in any OpenAI page I opened.

**Google.** OFFICIAL. https://developers.google.com/search/docs/appearance/ai-features (undated).
- One quote: "You don't need to create new machine readable files, AI text files" — Google Search Central (the sentence continues with markup and Markdown, and says Search does not use them).
- llms.txt: fine to publish for other services, neither helps nor harms Search visibility.
- Structured data is not required for generative AI search and there is no special schema to add (still useful for rich results).
- Requirement: indexed and eligible to show with a snippet. No guarantee.
- Warns against creating a page for every fan-out variation to influence AI answers; that can fall under the scaled-content-abuse spam policy. Relevant to a 500-URL tool site.
- Reporting: Search Console "Generative AI performance report" (announced 3 Jun 2026, https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports) and the Insights report. Coverage of the report disagrees on whether clicks are included; check the live report.

**Microsoft / Bing.** OFFICIAL.
- Bing Webmaster Guidelines (undated, raw text): SEO fundamentals also decide eligibility for Copilot grounding and citations. Discovery through IndexNow, XML sitemaps with accurate `lastmod`, crawlable internal links, and external links from relevant sites. One topic per URL, key information near the top, explicit facts and definitions, clear entity names. Structured data may support grounding but guarantees nothing. "GEO" does not guarantee citations. Listed abuses include keyword stuffing aimed at triggering citations, scaled auto-generated content, misleading structured data, and prompt injection.
- Yes, there is an AI report: **AI Performance in Bing Webmaster Tools**, public preview since 10 Feb 2026 (https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview). It shows total citations, average cited pages per day, sampled grounding queries, and per-URL citation counts across Copilot, Bing AI summaries and some partner integrations. No clicks. 16 Jun 2026 update added Intents, Topics, Citation Share and Compare (https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare).
- Microsoft Advertising blog, 8 Oct 2025, Krishna Madhavan (Bing PM): nothing guarantees selection; use headings, Q&A blocks, lists and tables; avoid long text walls, key content hidden in tabs or accordions, PDFs for core information, and key information only in images (https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers). OFFICIAL in source, OPINION in kind (no data given).

**Perplexity.** OFFICIAL. Only the bots page and the robots.txt help article: allow PerplexityBot in robots.txt and in the WAF, by user agent plus IP. I found no official page on how sources are selected. Third-party posts citing "Perplexity's February 2026 publisher guidelines" give no link (for example https://www.pepper.inc/blog/how-to-get-featured-in-perplexity-answers/, 15 May 2026) — UNVERIFIED.

**Anthropic.** OFFICIAL. Only the crawler article: blocking Claude-SearchBot or Claude-User may reduce visibility in Claude's web search. No guidance on how to be cited, nothing on llms.txt as a retrieval signal.

---

## D. Measured studies, 2025–2026

### Which domains and source types get cited

- **Peec AI**, Mar 2026, 30M cited sources, US, five engines (date range and shares not given on the page). Top 5 by engine: ChatGPT — Wikipedia, Reddit, Forbes, TechRadar, LinkedIn. Perplexity — Reddit, YouTube, LinkedIn, Wikipedia, G2. Gemini — Reddit, YouTube, Wikipedia, Medium, PCMag/Forbes. AI Mode — YouTube, Reddit, Facebook, LinkedIn, Yelp. AI Overviews — YouTube, Reddit, Facebook, LinkedIn, Medium. Reddit and YouTube are the only two in every list. https://docs.peec.ai/research/most-cited-domains-by-engine MEASURED (vendor).
- **Profound**, 5 Jun 2025 (updated Aug 2025), about 680M citations, Aug 2024–Jun 2025. Share of *all* citations: ChatGPT — Wikipedia 7.8%, Reddit 1.8%, Forbes 1.1%, G2 1.1%. AI Overviews — Reddit 2.2%, YouTube 1.9%, Quora 1.5%, LinkedIn 1.3%. Perplexity — Reddit 6.6%, YouTube 2.0%, Gartner 1.0%. The widely repeated "Wikipedia 47.9% of ChatGPT" is its share *among the top 10 domains only*. https://www.tryprofound.com/blog/ai-platform-citation-patterns MEASURED (vendor; collection method not described).
- **Semrush**, 10 Nov 2025, 230K+ prompts, 13 weekly snapshots 14 Jul–12 Oct 2025, 100M+ citations, three engines. ChatGPT cited Reddit in close to 60% of responses in early August and about 10% by mid-September; Wikipedia fell from about 55% to under 20%. LinkedIn rose on every engine (about 15% of AI Mode responses). https://www.semrush.com/blog/most-cited-domains-ai/ MEASURED (vendor). Shows how unstable these rankings are.
- **Seer Interactive**, 28 May 2026, 8,500 keywords sampled, 7,225 AI Overview winners, one week (7–13 May 2026), US. Reddit holds 20.4% of first-citation slots in AI Overviews; 14 "textbook SEO" publishers together hold 1.94%; major news 0.6%. AI Overviews cite a mean of 11.4 sources. https://www.seerinteractive.com/insights/what-it-takes-to-rank-in-googles-ai-overviews-in-2026-is-not-what-you-think MEASURED.
- **Ten Speed**, reported by Search Engine Journal 3 Sep 2026: 170 evaluation-stage B2B prompts ("X vs Y"), 7,387 citations from ChatGPT, Perplexity, Claude and Gemini (via Peec data), date range not stated. Product pages 24.1%, articles 17.4%, comparison pages ~13%, listicles ~13%, how-to guides ~9%, homepages 7.8%, G2/Capterra profiles 7.2%, Reddit + YouTube + forums 4.2%. 88% of citations went to content a brand controls. https://searchenginejournal.com/product-pages-get-24-of-ai-citations-reddit-youtube-4/587560 MEASURED (small, agency clients, no per-engine split).
- **Ahrefs (Glen Allsopp)**, 4 Dec 2025, 750 top-of-funnel prompts, 26,283 ChatGPT source URLs. For software prompts, the brand's own pages cited were: general landing pages 37.2%, blog lists 34%, homepage 15.6%, documentation 7.6%, blog posts 4.8%. https://ahrefs.com/blog/best-lists-research/ MEASURED (vendor).
- **arXiv 2610.11932** (Liu, Hong, Zhang, Chen, Li, Yang; 8 Oct 2026): 10 AI-search platforms, 17,211 citations, 6,356 domains. The top 20 domains take 20.5% to 70.8% of citations depending on platform. One article on a platform an engine prefers had more citation impact than 20+ matched posts on low-preference platforms. https://arxiv.org/abs/2610.11932 MEASURED (preprint, security-focused).
- **GitHub and X**: I found no solid measured share. One vendor analysis (Q2 2026, 5,000+ queries) reportedly ranked Stack Overflow and GitHub 5th and 6th overall; method not available. UNVERIFIED. Nothing measured on X posts as a share of Grok citations.

**Where the studies disagree.** Profound (2024–25) has Wikipedia far ahead in ChatGPT; Peec (2026) still has Wikipedia first in ChatGPT but Reddit first overall; Semrush shows the Reddit and Wikipedia shares in ChatGPT moving five-fold within six weeks. For broad consumer prompts, forums and video dominate; for "which tool should I buy" prompts (Ten Speed), brand-owned product and comparison pages dominate and Reddit is marginal. The prompt mix decides the answer.

### (1) Is llms.txt fetched or used?

- **Ahrefs**, 15 Jun 2026, all 137,210 domains in Ahrefs Web Analytics, server logs for May 2026. 28% publish a valid llms.txt. 97% of those files got zero requests in the month. Among requests that did arrive: SEO audit tools 21.7%, GPTBot 4.51%, ClaudeBot 0.8%, OAI-SearchBot 0.74%, user-triggered assistants (ChatGPT-User, Claude-User) 2.5% in total; Claude-Code was the second-busiest named AI client. https://ahrefs.com/blog/llmstxt-study/ MEASURED.
- **SE Ranking**, 15 Oct 2026 (page date), nearly 300,000 domains, date range not stated. 10.13% have llms.txt. No correlation with AI citation frequency; their model predicted better with the variable removed. No coefficients published. https://seranking.com/blog/llms-txt/ MEASURED (weakly documented).
- **EZY**, 27 Jul 2026, 83 small-business sites, 27 Apr–19 Jul 2026. Fetches of robots.txt vs llms.txt: OpenAI 3,990 vs 7; Anthropic 3,120 vs 9; PerplexityBot 775 vs 0; Googlebot 5,125 vs 67; Meta-ExternalAgent 172 vs 193. https://www.ezy.ai/research/do-ai-bots-read-llms-txt MEASURED (small panel).
- Google: says outright it does not use such files (section C). OFFICIAL.
- Verdict: no evidence that any assistant uses llms.txt to decide what to cite. Its real readers are coding agents and Meta's training crawler. Harmless, not a lever.

### (2) Brand mentions on other sites vs appearing in AI answers

- **Ahrefs**, 12 Dec 2025, 75,000 brands (only domains with DR > 40). Spearman correlations with brand visibility in ChatGPT / AI Mode / AI Overviews: branded web mentions 0.664 / 0.709 / 0.656; branded anchors 0.511 / 0.628 / 0.527; branded search volume 0.352 / 0.466 / 0.392; Domain Rating 0.266 / 0.285 / 0.326; number of site pages about 0.19. YouTube mentions about 0.737 (all three combined). https://ahrefs.com/blog/ai-brand-visibility-correlations/ MEASURED. Correlation only, and brands under DR 40 were excluded, so it does not describe a new site.
- **SE Ranking**, 24 Nov 2025, 129,000 domains, 216,524 pages, 20 niches (ChatGPT only, dates not stated). Average citations rise with Quora and Reddit mentions (about 1.7 → 7) and with presence on several review platforms (4.6–6.3 vs 1.8 with none). Referring domains was the top factor: up to 2,500 referring domains averaged 1.6–1.8 citations; 350,000+ averaged 8.4. https://seranking.com/blog/how-to-optimize-for-chatgpt/ MEASURED (correlational; some internal inconsistencies).
- **arXiv 2609.35077** (Moore & Dunne, 28 Sep 2026): about 2M citations from four engines over six months, joined to 10,000 pages from 19 B2B SaaS workspaces. Domain-level "AI authority" outweighs the best non-alignment page-level feature about six-fold. The strongest page-level predictor is how closely the page's wording matches the prompts people ask (β = +0.37). https://arxiv.org/abs/2609.35077 MEASURED (observational preprint; abstract only read).
- **Ahrefs experiment**, 6 Jul 2026: 34 self-promotional pages on 5 domains, 9,886 AI answers, 7 Feb–31 May 2026. For an established brand, 94% of new mentions came from answers citing third-party pages, not Ahrefs' own. For a brand-new entity (a conference), 82% of new mentions cited Ahrefs' own pages. https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/ MEASURED (one company testing itself).

### (3) Freshness and "last updated" dates

- **Ahrefs**, 28 Jul 2025, about 17M cited URLs, date range not stated. URLs cited by ChatGPT, Perplexity, Gemini and Copilot average 1,064 days since publication versus about 1,420–1,430 for organic results (about 26% newer); by last update the gap is smaller (909 vs 1,047 days). AI Overviews show no freshness preference over organic. The average cited page is still about 2.9 years old. https://ahrefs.com/blog/do-ai-assistants-prefer-to-cite-fresh-content/ MEASURED (averages, some inconsistent figures).
- **Seer Interactive**, 24 Jul 2026, 4 brands, 7,683 dated pages carrying 47,097 citations, Mar–Jun 2026. 75% of cited pages were updated in the last year (Gemini 78%, ChatGPT 73%, Perplexity 65%). On pages with both dates: 72% "fresh" by last update but only 42% by publish date. A third of cited pages could not be dated; minor edits were not distinguished from real updates. https://www.seerinteractive.com/insights/study-content-recencys-impact-on-ai-visibility-in-2026 MEASURED (small).
- **SE Ranking** (same Nov 2025 study): pages updated within three months averaged 6.0 ChatGPT citations vs 3.6. MEASURED (correlational).
- Bing guidelines and the Feb 2026 Bing post both name freshness, accurate `lastmod` and IndexNow. OFFICIAL.
- Agreement: assistants lean newer than classic search, and the update date matters more than the publish date. None of this tests whether changing a date alone works; Ahrefs explicitly warns against it.

### (4) Must a page rank in classic search? Query fan-out

- **Google** defines fan-out as concurrent related queries the model generates. OFFICIAL.
- **Ahrefs**, 2 Mar 2026 (863K SERPs): 38% of AI Overview citations are top-10 pages for the query; about a third are outside the top 100. YouTube is 18% of the outside-top-100 group. MEASURED.
- **Surfer**, undated study (page updated 2 Dec 2026), 10,000 keywords, 33,000 Gemini-generated fan-outs, 173,902 URLs. Pages ranking for the main query plus at least one fan-out were 161% more likely to be cited than pages ranking for the main query alone; Spearman 0.77 between number of fan-outs ranked and citation. But 67.8% of cited pages ranked top-10 for neither the query nor any fan-out. Only about 27% of fan-outs repeat between runs. https://surfer.ai/blog/query-fan-out/ MEASURED (vendor; fan-outs simulated with Gemini, not observed).
- **Ahrefs**, 11 Aug 2025 (15,000 prompts): across ChatGPT, Gemini, Copilot and Perplexity only about 12% of cited URLs are in Google's top 10 for the literal prompt; about 80% do not rank for it at all. MEASURED.
- **BrightEdge**: a 17% top-10 overlap figure for AI Overviews (Feb 2025–Feb 2026) circulates; I saw it only second-hand. UNVERIFIED.
- Disagreement: 76% (Ahrefs 2025), 38% (Ahrefs 2026), 17% (BrightEdge) for the same question. Different methods and dates; the direction — less tied to the literal query's top 10 — is consistent. Being indexed is a hard requirement (Google, Bing: OFFICIAL); ranking for the exact prompt is not.

### (5) Structured data and FAQ schema

- **Ahrefs**, 11 May 2026. Correlation part: across about 6M URLs, AI-cited pages were nearly three times as likely to carry JSON-LD. Causal part: 1,885 pages that added JSON-LD (Aug 2025–Mar 2026) against 4,000 matched controls, 30 days before and after: AI Overviews −4.6% (significant, unexplained), AI Mode +2.4% and ChatGPT +2.2% (both indistinguishable from zero). Caveat: every page already had 100+ AI Overview citations, so it says nothing about uncited pages; schema types pooled. https://ahrefs.com/blog/schema-ai-citations/ MEASURED.
- **searchVIU** experiment (cited inside the Ahrefs post): ChatGPT, Claude, Perplexity, Gemini and AI Mode, when fetching a page live, used only the visible HTML and ignored JSON-LD, Microdata and RDFa. MEASURED (second-hand; I did not open the original).
- **SE Ranking** (Nov 2025): pages with FAQ schema averaged 3.6 ChatGPT citations, without 4.2. **Seer** (May 2026): sites heavy on FAQ/HowTo schema underperformed about ten-fold in AI Overviews. **arXiv 2609.35077**: FAQ blocks, structured data and Core Web Vitals look positive in pooled data and vanish or reverse once the domain is held constant. MEASURED (all correlational).
- Google: not required. Bing: may help, no guarantee, must match visible content. OFFICIAL.
- Vendor claims of large lifts (for example Otterly's "+611%") are uncontrolled single-site reports. UNVERIFIED.
- Verdict: the correlation is real and probably reflects site quality; adding schema has shown no measurable citation lift.

### (6) Princeton "GEO: Generative Engine Optimization"

https://arxiv.org/abs/2311.09735 — Aggarwal et al., v1 16 Nov 2023, v3 28 Jun 2024, KDD 2024. MEASURED.
- Benchmark: GEO-bench, 10,000 queries. Engine: the authors' own (top 5 Google results → GPT-3.5), plus a 200-query check on Perplexity with sources uploaded.
- Relative lift in position-adjusted word count (percentages computed from the paper's table): adding quotations +41%, adding statistics +31%, fluency editing +28%, citing sources +27%, technical terms +18%, easier wording +14%, authoritative tone +10%. Keyword stuffing −8%. "Unique words" about +6%.
- Lower-ranked pages gain most: "cite sources" changed visibility by +115% for the rank-5 source and −30% for the rank-1 source.
- Perplexity check: quotations about +22%, statistics +37% on subjective impression, keyword stuffing about −10%.
- Limits: it measures share of an answer once a page is already among the retrieved sources — not whether a page gets retrieved. A 2023 pipeline with five sources and GPT-3.5; not re-validated on today's engines in anything I found.

### (7) "Best X" listicles and self-published comparison pages

- **Ahrefs (Allsopp)**, 4 Dec 2025: "best X" blog lists were 43.8% of ChatGPT's third-party source page types; brands higher on a list were more likely to be recommended; 79% of cited lists had been updated in 2025; about 35% sat on low-authority domains; in 67.6% of 250 Google results a company ranked itself first. MEASURED.
- **Lily Ray**, 17 Jun 2026: 100 B2B "best [category] software" queries, checked 15 Apr, 15 May, 8 Jun 2026; 80 triggered an AI Overview. Self-promotional listicles were cited 323 times; in 224 cases (69%) the publishing brand was left out of the recommendation. She also reports that around 20 Jan 2026 dozens of sites built on such listicles lost organic traffic quickly, across whole domains, accelerating in the May 2026 core update (40+ sites reviewed; no percentages in the text). https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could MEASURED (small, observational).
- **Ahrefs experiment**, 6 Jul 2026 (above): 43% of answers citing the new-brand page did not mention the brand; about a quarter of citations appeared once and never returned; a cited page was cited on only about one in three eligible days. Copilot picked the new entity up most (39% → 65% of answers, Mar–May), ChatGPT never did. MEASURED.
- **Ten Speed** (Sep 2026): comparison pages and listicles each about 13% of citations on evaluation prompts; comparison-format prompts returned 1.33× their share. MEASURED.
- UNVERIFIED second-hand figures: self-promotional share of AI Overview listicle citations falling from 44% (Jul 2026) to 24% (Oct 2026); Ray's exclusion rate rising to 83% in September.
- Disagreement: late-2025 data says self-ranked lists were the most-cited format; mid-2026 data says Google now cites them as evidence while recommending competitors, and has demoted sites that mass-produce them. The newer data should win. Honest comparison pages on the brand's own site still get cited for "X vs Y" prompts.

---

## E. How long a brand-new domain takes to be cited

No rigorous study isolates brand-new domains. What exists:

- **MaxAEO** (vendor), 2 Jul 2026: 1,240 sources (740 new owned pages, 500 earned mentions), 132 brands, Feb–May 2026, about 50 prompts per brand checked daily. Median days to first citation for an owned page: Perplexity 4, AI Mode 6, ChatGPT 11, Copilot 13, Gemini 16, AI Overviews 18, Claude 22; all engines 13 (earned mentions 22). Weakest third of domains: 21 days vs 7 for the strongest; indexing took a median 9 days vs 2. Stable citation (5 of 7 days) took a median 41 days. After a first citation, 41% were not cited the next day and only 24% were still cited at 30 days. https://maxaeo.ai/blog/time-to-citation-ai-search/ MEASURED, with a serious gap: it does not say how many sources were never cited or whether they are in the medians, so the numbers probably describe pages that succeeded.
- **No Fluff** (sponsored post in Search Engine Journal, 18 Feb 2026): one new B2B domain with no history or backlinks, 150 prompts, ChatGPT / AI Overviews / Perplexity, first six weeks. First page picked up on day 27; later pages in as little as 8 days. The brand appeared for 39 of 150 prompts; most early citations pointed to its LinkedIn and Medium posts; about 11% of citations pointed to its own site. https://www.searchenginejournal.com/new-business-chatgpt-visibility-nofluff-spa/567226/ MEASURED (single case, vendor, many changes at once).
- **Fake-brand experiment** (Bogdan Babiak, Search Engine Land, 29 Apr 2026): a fictional brand on a newly registered domain, content from Mar 2026, 825 prompts and 15,835 answers in month one across five engines. 96% of its AI visibility came from prompts containing the brand name. I could not open the SEL article (403); the detail that Perplexity cited new pages 1–3 days after indexing comes from a search summary. UNVERIFIED in part. https://searchengineland.com/fake-brand-ai-search-experiment-475947
- **arXiv 2610.11932** (Oct 2026): 8 of 10 AI-search platforms cited a fabricated concept the authors seeded on public platforms within seven days; one cited paid "GEO" posts within an hour. MEASURED — but on established third-party platforms, not a new domain.
- **Ahrefs experiment** (Jul 2026): a brand-new entity published on established domains reached 39% of Copilot answers for its best-fit query in month one and 65% by month three; ChatGPT did not name it in 3.5 months. MEASURED.

**Realistic expectation (my inference from the above, not a measured result).** Prompts that include the site's own name: days to a few weeks after indexing in Bing and Google, fastest on Perplexity and Copilot. Generic prompts ("best free ASO tool"): the evidence says citation follows off-site mentions and domain-level authority, both of which a 5-week-old site with no backlinks lacks; expect little for months, and expect early citations to be intermittent rather than stable. Mentions on platforms the engines already favour (Reddit, YouTube, LinkedIn, review sites) surface faster than the site's own pages.

---

## F. What the evidence supports for this site (inference, clearly mine)

Supported by official documentation:
1. Allow the search-index tokens: `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `bingbot`, `Applebot`, `meta-webindexer`, `MistralAI-Index`, `Amzn-SearchBot`, `DuckAssistBot`. Check the CDN/WAF does not block their published IPs. Training tokens can be handled separately.
2. Be indexed in **both** Google and Bing. Bing covers Copilot directly. Claude's listed web-search providers are Brave Search, TurboPuffer and Parallel, so Brave's index matters too (Brave has no webmaster console that I checked; unverified). Use IndexNow and a sitemap with accurate `lastmod` for Bing.
3. Put the answer in the server-rendered HTML. Only Googlebot, bingbot and Applebot render JavaScript; OpenAI, Anthropic, Perplexity, Meta and Common Crawl do not (measured Dec 2024; unrefuted).
4. Verify in Bing Webmaster Tools and Search Console: both now have first-party AI citation reports.
5. Avoid `NOARCHIVE` / `NOCACHE` on pages meant for Copilot.

Supported by measurement (correlational unless noted):
6. Off-site brand mentions and domain-level authority outweigh any on-page trick. A no-backlink site's main gap is here.
7. Match the wording of real questions; one topic per URL; answer early.
8. Keep pages genuinely updated; update date matters more than publish date.
9. Statistics, quotations and cited sources raised share of answer in the Princeton test; keyword stuffing lowered it.
10. Honest "X vs Y" and product pages get cited for evaluation prompts.

Not supported:
11. llms.txt as a citation lever (measured: not fetched; Google: not used).
12. Schema as a citation lever (controlled test: no lift).
13. Self-ranked "best X" listicles (2026: cited but brand excluded; Google demotions).
14. One page per query variation (Google: possible scaled-content abuse) — a real risk for a 500-URL programmatic site.

---

## G. Notable changes since mid-2026 found on live pages

- OpenAI: `OAI-AdsBot`; ChatGPT Atlas retired; publishers FAQ gone.
- Anthropic: `Claude-Agent`; AI-training preference signal recognized from 30 Oct 2026; IP list at claude.com/crawling/bots.json; Parallel Web Systems added as a web-search subprocessor.
- Google: `Google-Agent`, `Google-GeminiNotebook`; Search Console generative-AI report and opt-out control (worldwide 31 Aug 2026); `__usage_ai-training` planned for early 2027.
- Meta: `meta-webindexer`. Mistral: `MistralAI-Index`, `MistralAI-Training`. Amazon: `Amzn-SearchBot`, `Amzn-User`.
- Bing: Webmaster Guidelines rewritten around Copilot grounding; AI Performance report with citation share.

## H. Pages I could not open, and unverified items

- `help.openai.com/en/articles/12627856-publishers-and-developers-faq` — redirects to the Atlas retirement article. Old content known only from search snippets.
- `searchengineland.com` — HTTP 403 on every article tried (Peec coverage 473138, fake-brand experiment 475947, listicles 485775, JavaScript test 485228). I used the primary sources instead where they exist; the fake-brand details are second-hand.
- `hub-prod.perplexity.ai` — DNS failure; the same article opened on perplexity.ai/help-center.
- Cloudflare's Perplexity post (Aug 2025), Simon Willison's Brave post (Mar 2025), BrightEdge's 17% figure, Otterly's llms.txt and schema studies, The Information's SerpApi report — seen only through search summaries or other articles.
- No official xAI crawler documentation found; every Grok token name is unverified.
- Google's own statement that Googlebot renders JavaScript: from memory, unverified today (Vercel's measurement supports it).
- arXiv 2609.35077 and 2610.11932: abstracts only.
- The GEO paper's percentage lifts were computed from its table values by the fetch tool, not copied from the paper's text.
