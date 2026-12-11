# Off-site actions for AI visibility: ranked list, with drafts

Part of the process in `docs/ai-visibility.md`. An assistant names a brand mostly because other sites already talk about it (section 2 of that file). This list says where a true and useful mention of Sauce could exist, ranked by how often assistants cited that kind of place in the weekly round, with the exact text for each.

**Status on 4 December 2026:** Dave said yes to items 3, 4, 5 and 6 (table at the bottom); the others wait for his yes. "Yes to 1 and 4" is enough: the session that receives it does the item, records it in the table at the bottom and never goes beyond what the item says. Accounts, passwords, one-time codes, sign-in clicks and the acceptance of a site's terms are always Dave's.

## Copy rules for every text below (from `AGENTS.md` and `docs/backlinks-kit.md`)

- Sauce is free and runs on the visitor's own ChatGPT, Claude or Grok plan, or their own API key. Two options, either one. Never "3 free replies".
- The mentors are independent AI personas built from founders' public interviews and posts. They are not the real people, and Sauce is not affiliated with them.
- One description everywhere: the short one and the long one in item "Software and AI directories" are the site's own (`SITE_SUMMARY` and `SITE_DEFINITION` in `src/lib/seo/site.ts`). Reuse them; do not write a new one per site.
- Never name or link DarkUGC in a text about Hook Roast or `/ideas`. Never mention RevenueCat. Dave works for Adapty: never promote Superwall or RevenueCat people.
- Never link the main repository (private). The public connector repository `best-trading-indicator-tools/gimmethesauce-mcp` may be linked.
- X posts follow the `x-launch-copy` skill (David, 28 November 2026): lowercase except "I", short paragraphs, no hashtag, no call to action, the two "100% free" lines before the link, then the closing line. `AGENTS.md` still carries the 22 November wording (no capital at all, one sentence per line); the skill is the later instruction.
- Link the page that answers the question (a tool page), not always the home page. One link per post.
- Never pay for a listing or a mention, never write a "best tools" list that ranks Sauce, never post the same text in several places.

## What the round of 2026-12-04 says about sources

The first round stopped after prompt P15: 73 answers were obtained on 15 generic prompts (17 of them showed no source at all). Five Claude answers came from Dave's own GimmeTheSauce connector and are left out of the counts below. A source counts once per answer, however many links the answer carried.

| Kind of source | Answers citing it | Share | Assistants | Most cited |
|---|---|---|---|---|
| A product's or company's own site, a blog or a list site | 51 | 70% | ChatGPT, Claude, Gemini, Grok, Perplexity | revenuecat.com 14, adapty.io 7, cloud.google.com 6, superwall.com 5, airbridge.io 4 |
| App Store, Google Play, Chrome Web Store | 16 | 22% | Grok, Perplexity | play.google.com 13, apps.apple.com 7, chromewebstore.google.com 1 |
| Medium, LinkedIn, Quora, Instagram, TikTok, Facebook, Hacker News | 14 | 19% | Claude, Grok, Perplexity | linkedin.com 6, instagram.com 5, medium.com 5, facebook.com 4, dev.to 3 |
| Launch and software directories (Product Hunt, SourceForge, G2, MCP registries...) | 14 | 19% | ChatGPT, Claude, Grok, Perplexity | indiehackers.com 3, starterstory.com 3, producthunt.com 2, sourceforge.net 2, trustmrr.com 2 |
| Reddit | 13 | 18% | Grok, Perplexity | reddit.com 13 |
| X | 13 | 18% | ChatGPT, Claude, Grok, Perplexity | x.com 13 |
| YouTube | 11 | 15% | ChatGPT, Grok, Perplexity | youtube.com 11 |
| Documentation and help centres | 8 | 11% | Claude, Grok, Perplexity | developers.google.com 2, docs.google.com 2, developer.apple.com 2, docs.cloud.google.com 1, docs.julialang.org 1 |
| Wikipedia | 7 | 10% | Grok | en.wikipedia.org 7 |
| gimmethesauce.com | 6 | 8% | ChatGPT, Grok, Perplexity | gimmethesauce.com 6 |
| GitHub | 3 | 4% | Gemini, Grok, Perplexity | github.com 3 |

How to read it:

- Almost every answer that shows sources cites a product's own page or a small list site, including sites nobody knows (roast.page, views-to-money.com, captain-hook.ai). Sauce's own pages are cited the same way when the assistant's index holds them: ChatGPT did it on four prompts, Perplexity on one. So the first lever is on-site and in the indexes (`docs/ai-visibility.md`, rule 2), not here.
- Reddit, YouTube, Wikipedia and the app stores come almost only from Grok, which lists every page it read (24 sites per answer at the median, against 4 to 10 for the others). They weigh less than their counts suggest.
- X is the one outside source every assistant except Gemini cited, and the only place where a mention of Sauce by someone else's index was seen: Grok named Sauce for "an AI trained on Pieter Levels' advice" with 21 X posts among its sources.
- Gemini showed no source in 12 of 15 answers. Nothing off-site can be aimed at it from this data; it reads Google's index.
- Claude's answers in Dave's account lean on his connectors (10 of 15), so they say little about what a stranger's Claude cites.

## Ranked actions

Ranked by the number of answers that cited the kind of place the action targets, then by cost: an action that is free, takes minutes and can be undone goes before one that needs a launch day.


### 1. Three posts on Dave's X account, one per tool, in the words of the question

- **Why:** x.com was cited in 13 of the 73 answers (ChatGPT, Claude, Grok, Perplexity; prompts P02 P04 P05 P08 P11 P12 P13 P14 P15). Grok searches X posts as well as the web, and xAI documents no crawler, so a post is the one thing we can put in front of it for certain. A post that says in plain words what a tool does, with the tool's own address, is also a mention other assistants can find.
- **Where:** @david_attisaas, one post a day at most, each on its own (no thread). One link per post, to the tool page.
- **Who does what:** on Dave's yes I schedule the post in his X through Chrome. He stays in the replies for the first two hours.
- **Style:** the `x-launch-copy` skill (David, 28 November 2026): lowercase except "I", short paragraphs, no hashtag, no call to action, the two "100% free" lines before the link and the closing line.

Post A, App Store Roast (prompt P01):

```
new free tool: paste your app store link, get a score out of 100.

it puts your title, screenshots, ratings and updates next to today's top-grossing apps in your category. then ai mentors built from founders' public interviews tell you what to fix first.

it runs on your own chatgpt, claude or grok plan. sauce is 100% free, and it always will be. no subscription: advertisers pay, not you.

https://gimmethesauce.com/tools/app-store-roast

distilled sauce that is actually working to revenuemaxx
```

First reply: `the mentors are independent ai personas, not the real founders. the score compares your listing with the top grossing apps of your category on the day you run it. https://gimmethesauce.com/tools/app-store-roast`

Other hooks for a later quote: `your app store screenshots were designed by guessing.` · `your app store page, graded like homework.`

Post B, app ideas with receipts (prompts P05, P06):

```
app ideas that already make money, each one with the receipt.

every idea on the page shows who already earns there: the monthly revenue a founder reported or a store estimate, how its apps rank today and what their users complain about. a quit-a-habit app built around one urge: $500k/month, reported by quittr's founders in july 2025.

sauce is 100% free, and it always will be. no subscription: advertisers pay, not you.

https://gimmethesauce.com/ideas

distilled sauce that is actually working to revenuemaxx
```

First reply: `11 of the 15 ideas have revenue reported by an indie founder. the others show a store estimate, labelled as an estimate. https://gimmethesauce.com/ideas`

Other hooks: `stop asking chatgpt for app ideas. it has never seen a revenue screenshot.` · `15 app ideas. 15 receipts.` (Check the counts and the Quittr figure on the page the day it goes out.)

Post C, Hook Roast (prompt P04):

```
new free tool: paste the first line of your tiktok, see if it would stop the scroll.

you see your hook next to real app hooks that got millions of views in your category, then you get three rewrites.

it runs on your own chatgpt, claude or grok plan. sauce is 100% free, and it always will be. no subscription: advertisers pay, not you.

https://gimmethesauce.com/tools/hook-roast

distilled sauce that is actually working to revenuemaxx
```

First reply: `the examples are real posts with their view counts, and each one opens the original video. https://gimmethesauce.com/tools/hook-roast`

Other hooks: `your video died in the first sentence. you can test that sentence before you film.` · `I pasted my best hook. it lost to a calorie app.`
- **Status:** waiting for Dave's yes.

### 2. The same sentence on every profile Dave controls

- **Why:** the three questions that contain the name were not asked in the first round (it stopped at P15), and Bing shows a hot-sauce site for the name. An assistant that finds one consistent sentence in several places repeats it; one that finds "hot sauce" and a founder-research connector guesses. This costs nothing and nobody has to approve a listing.
- **Where:** the bio of the X account @gimmethesauce, the pinned post of @david_attisaas if it presents Sauce, the Claude directory listing and the official MCP Registry entry (both live), and Dave's LinkedIn "Projects" entry if he has one.
- **Who does what:** on Dave's yes I change the fields I can reach in Chrome with him signed in; the registry entry is a file in the public repository (item above).

Text (149 characters, fits an X bio):

```
AI mentors for app and SaaS builders, built from founders’ public interviews and posts, plus free roast tools, calculators, benchmarks and app ideas.
```
- **Status:** waiting for Dave's yes.

### 3. The public GitHub repository of the connector: say what Sauce is

- **Why:** github.com was cited in 3 of the 73 answers (Gemini, Grok, Perplexity; prompts P09 P13). The public repository `best-trading-indicator-tools/gimmethesauce-mcp` is the only page about Sauce on GitHub. Today its description is "Read-only MCP connector for public founder research from GimmeTheSauce", it has no topics, and its README never says what GimmeTheSauce is or that a fuller server exists. (The main repository stays private and is never linked.)
- **Where:** the repository's description, topics and README. Nothing else in it changes.
- **Who does what:** on Dave's yes I make the three edits with `gh` and push to that repository.

Description:

```
Free MCP server from GimmeTheSauce: sourced growth research for app and SaaS builders. No account, no API key.
```

Topics: `mcp`, `mcp-server`, `model-context-protocol`, `app-marketing`, `aso`, `saas`, `subscription-apps`, `indie-hackers`

README, two sections to add after "Try it":

```
## What GimmeTheSauce is

GimmeTheSauce (gimmethesauce.com) is a free website for people who build mobile apps and SaaS. It has AI mentors built from founders’ public interviews and posts, four roast tools that score your App Store page, paywall, onboarding and video hook against what works in your category, growth calculators, sourced subscription benchmarks, real paywall examples and app ideas with revenue receipts. The mentors are independent AI personas, not the real people.

## The full server

This repository configures the directory connector, which has two read-only tools. The full server at `https://gimmethesauce.com/mcp` (also free, no account) adds subscription benchmarks by category, real paywall examples, roast checklists, app ideas with revenue receipts and store rules. Setup and the list of tools: https://gimmethesauce.com/connect
```
- **Status:** waiting for Dave's yes.

### 4. MCP registries not yet submitted: Smithery, Glama, PulseMCP, mcp.so

- **Why:** prompt P17 asks for an MCP server for app growth advice and benchmarks. That prompt was not reached in the first round (it stopped at P15), so this item is ranked on cost, not on citations. Sauce is live in the Claude directory and the official MCP Registry (`docs/mcp-directory-listings.md`); the four registries below are in `docs/backlinks-kit.md` but nobody has submitted them.
- **Where:** smithery.ai, glama.ai/mcp/servers, pulsemcp.com, mcp.so. Endpoint to give: `https://gimmethesauce.com/mcp` (the full read-only server, Streamable HTTP, no authentication), which `docs/mcp-directory-listings.md` assigns to open registries; the kit's older table says `/mcp/directory`, the two-tool endpoint kept for the directories that review every tool. Website: https://gimmethesauce.com/connect
- **Who does what:** on Dave's yes I submit the four forms in Chrome with him signed in where a sign-in is needed (GitHub sign-in clicks are his), and log them in `docs/mcp-directory-listings.md`.

Text (the kit's, under 300 characters):

```
GimmeTheSauce MCP: sourced growth research for app and SaaS builders. Founder playbooks, subscription benchmarks (paywall conversion, trial-to-paid, prices, Meta ads ROAS), real paywall examples and growth calculators, each answer with its source and limits. Free, no authentication. https://gimmethesauce.com/connect
```
- **Status:** waiting for Dave's yes.

### 5. Software and AI directories: one free listing each

- **Why:** 14 of the 73 answers cited a launch or software directory (indiehackers.com 3, starterstory.com 3, producthunt.com 2, sourceforge.net 2, trustmrr.com 2, capterra.com 1, g2.com 1, peerpush.com 1, saashub.com 1, softwareadvice.com 1, toolify.ai 1, toolradar.com 1, trustradius.com 1, twelve.tools 1). These listings are also where an assistant finds a second source that agrees with the site about what GimmeTheSauce is, which is what the brand prompts lack.
- **Where, in this order:** first the directories an assistant actually cited this round and that take a free listing, then the table in `docs/backlinks-kit.md`, section 3 (There's An AI For That, Futurepedia, Toolify, SaaSHub, AlternativeTo, BetaList, Uneed, Microlaunch, Peerlist).
  - Toolradar (toolradar.com was cited in 1 of the 73 answers (Claude; prompts P02)): free listing at `toolradar.com/company/submit?via=vendors`; a person reviews it within ten business days and rejects promotional words such as "best", so use the two texts below unchanged.
  - PeerPush (peerpush.com was cited in 1 of the 73 answers (Claude; prompts P06)): free listing at `peerpush.com/submit` after creating a free account; free submissions wait in a queue, the paid launches ($45 to $229) are excluded by rule 7.
  - SourceForge (sourceforge.net was cited in 2 of the 73 answers (Claude, Grok; prompts P01 P02)): the vendor page (`sourceforge.net/software/vendors/new`) advertises paid plans and does not say whether a plain listing is free. Open the form, and stop if it asks for payment.
  - Checked and excluded: twelve.tools (free only in exchange for a link to it on our home page), startupswiki.org ($99), kickstart.tools (a Mac app, not a directory).
- Free tiers only: several of these sell a paid fast lane, which rule 7 excludes.
- **Who does what:** on Dave's yes for a site, I fill the form in Chrome with him signed in. Creating the account, accepting the terms and any confirmation email are his.

Use the same two texts everywhere, so every listing describes Sauce the way the site does.

Short description (149 characters, the site's own meta description):

```
AI mentors for app and SaaS builders, built from founders’ public interviews and posts, plus free roast tools, calculators, benchmarks and app ideas.
```

Long description (the site's answer to "What is GimmeTheSauce?"):

```
GimmeTheSauce (gimmethesauce.com) is a free website for people who build mobile apps and SaaS. It has AI mentors built from founders’ public interviews and posts, four roast tools that score your App Store page, paywall, onboarding and video hook against what works in your category, growth calculators, sourced subscription benchmarks, real paywall examples and app ideas with revenue receipts. The mentor chats and roasts run on your own ChatGPT, Claude or Grok plan, or your own API key. The mentors are independent AI personas, not the real people, and GimmeTheSauce is not affiliated with the founders featured.
```

Pricing field: `Free`. Category where asked: app marketing, ASO, startup tools.
- **Status:** waiting for Dave's yes.

### 6. Reddit: one post and one reply, posted by Dave himself

- **Why:** reddit.com was cited in 13 of the 73 answers (Grok, Perplexity; prompts P01 P02 P03 P04 P06 P08 P09 P10 P11 P13 P14 P15). In Peec AI's count of 30 million citations (March 2026) Reddit is first or second among the domains Perplexity, Gemini and Google's AI answers cite, and second for ChatGPT.
- **Limits:** Reddit refuses our browser tools and direct requests, so I cannot read the threads, check a subreddit's rules or post. Dave posts from his own account; each subreddit's self-promotion rule is his to check on the day. One post, not the same text in five places.
- **Where:** r/SideProject for the post (it accepts makers showing their own project). The reply is for a thread where someone asks for feedback on their App Store page, paywall or onboarding (r/iOSProgramming, r/AppBusiness, r/indiehackers, r/SaaS): answer the person first, mention the tool once.

Post, r/SideProject. Title:

```
I built a free tool that scores your App Store page against the top-grossing apps in your category
```

Body:

```
I kept redoing my App Store screenshots without knowing what the apps that earn the most in my category actually show. So I built a page that does the comparison for me.

You paste your App Store link. It reads your title, screenshots, ratings and update history, puts them next to today's top-grossing apps in the same category, gives a score out of 100 and says what to fix first.

Two things to know before you click: it is free, and the written feedback runs on your own ChatGPT, Claude or Grok plan (or your own API key). I don't run a model on my side, so there is no credit system and no subscription.

https://gimmethesauce.com/tools/app-store-roast

The feedback is written by AI personas built from founders' public interviews and posts. They are not the real people.

Where does the score feel wrong for your app? That is the part I most want to fix.
```

Reply template (adapt the first paragraph to what the person asked; never paste it unchanged):

```
Three things I would check before anything else: does your first screenshot say what the app does in six words or fewer, do your first three screenshots show the result rather than the settings, and how do your rating count and your last update compare with the top apps in your category.

If you want the comparison done for you, I built a free tool that puts your listing next to today's top-grossing apps in your category and scores it: https://gimmethesauce.com/tools/app-store-roast (disclosure: it's mine; it runs on your own ChatGPT, Claude or Grok plan).
```
- **Status:** waiting for Dave's yes.

### 7. YouTube: one screen recording per roast tool

- **Why:** youtube.com was cited in 11 of the 73 answers (ChatGPT, Grok, Perplexity; prompts P01 P02 P04 P05 P06 P10 P12 P13 P14 P15). YouTube is first or second among the domains Gemini, Perplexity and Google's AI answers cite (Peec AI, March 2026), and a demo of the tool is a true mention there.
- **Where:** Dave's YouTube channel. A 60 to 90 second screen recording, voice or captions, no cuts needed. Start with App Store Roast, the prompt where Sauce already appears.
- **Who does what:** recording needs Dave's voice or his go for a silent captioned version; on his yes I prepare the recording from a public app's listing and he uploads (the upload and the channel are his).

Title:

```
App Store page roast: Cal AI scored against today's top-grossing apps (free tool)
```

Description:

```
I pasted Cal AI's App Store link into App Store Roast. It compares the title, screenshots, ratings and update history with today's top-grossing apps in the same category, gives a score out of 100 and says what to fix first.

Try it on your own app, free: https://gimmethesauce.com/tools/app-store-roast
It runs on your own ChatGPT, Claude or Grok plan, or your own API key.

The founders in the roast are independent AI personas built from their public interviews and posts. They are not the real people.

The same roast for a paywall: https://gimmethesauce.com/tools/paywall-roast
For an onboarding: https://gimmethesauce.com/tools/onboarding-roast
For a video hook: https://gimmethesauce.com/tools/hook-roast

0:00 The listing
0:15 The comparison with the top-grossing apps
0:40 The score
0:55 What to fix first
```

Say the sentence "a free tool that roasts your App Store page and tells you what to fix" out loud in the first ten seconds: the transcript is what gets quoted.
- **Status:** waiting for Dave's yes.

### 8. Product Hunt: launch App Store Roast as the product

- **Why:** 14 of the 73 answers cited a launch or software directory (indiehackers.com 3, starterstory.com 3, producthunt.com 2, sourceforge.net 2, trustmrr.com 2, capterra.com 1, g2.com 1, peerpush.com 1, saashub.com 1, softwareadvice.com 1, toolify.ai 1, toolradar.com 1, trustradius.com 1, twelve.tools 1). A Product Hunt page gives the name "GimmeTheSauce" a page on a well-crawled domain that says what it is, with comments from people who tried it. `docs/backlinks-kit.md` already chose the angle: a tool you can run in a minute, not "AI mentors" in general.
- **Where:** producthunt.com, Dave's maker account, launch at 00:01 Pacific on a Tuesday, Wednesday or Thursday. Link: https://gimmethesauce.com/tools/app-store-roast
- **Who does what:** the account, the launch click and the day in the comments are Dave's. On his yes I prepare the gallery (screenshots of a real roast of a public app) and fill the draft with him signed in.

Name: `App Store Roast by GimmeTheSauce`

Tagline (59 characters): `Roast your App Store page against today's top-grossing apps`

Description:

```
Paste your App Store link. See your title, screenshots, ratings and updates next to today's top-grossing apps in your category, get a score out of 100 and the first thing to fix. Free, and it runs on your own ChatGPT, Claude or Grok plan.
```

Maker's first comment:

```
Hi, I'm David. I build subscription apps and I kept changing my App Store screenshots by instinct. This tool does the comparison I was doing by hand: your listing next to the apps that earn the most in your category today, a score out of 100, and what to fix first.

It is free. The written roast runs on your own ChatGPT, Claude or Grok plan, or your own API key, so there are no credits and no subscription. The roasters are AI personas built from founders' public interviews and posts; they are not the real people.

There are three more for a paywall, an onboarding and a video hook at gimmethesauce.com/tools. Tell me where the score feels wrong for your app.
```
- **Status:** waiting for Dave's yes.

### 9. Medium and LinkedIn: republish two of Dave's X articles under his name

- **Why:** medium.com was cited in 5 of the 73 answers (Grok; prompts P03 P04 P05 P06 P15); linkedin.com was cited in 6 of the 73 answers (Grok, Perplexity; prompts P03 P06 P13 P14 P15). Dave's long articles exist only on X today. The same text under his name on Medium and LinkedIn gives each article two more addresses an assistant can quote, on domains Grok and Perplexity cited this round. The text already exists and is Dave's own.
- **Which:** "I scored Cal AI's App Store page: 68/100. 16 free tools to check your own app" (answers P01 and P18; scheduled on X for 11 December, so after that date) and "1,633 app videos analysed: the 32 reasons your app gets no views" (answers P22). Normal capitalisation, same text, same images.
- **Where:** a Medium story on Dave's account and a LinkedIn article on his profile.
- **Who does what:** on Dave's yes I prepare both versions from his X articles; publishing from his accounts is his click.

Line to add under the title:

```
First published on X (@david_attisaas). The tools in this article are free at https://gimmethesauce.com/tools and run on your own ChatGPT, Claude or Grok plan, or your own API key.
```

Last line:

```
GimmeTheSauce is a free website for people who build mobile apps and SaaS: AI mentors built from founders' public interviews and posts, roast tools, calculators, sourced benchmarks and app ideas with revenue receipts. The mentors are independent AI personas, not the real people.
```
- **Status:** waiting for Dave's yes.

### 10. Show HN and Indie Hackers: the two drafts already in the backlink kit

- **Why:** news.ycombinator.com was cited in none of the 73 answers of this round; indiehackers.com was cited in 3 of the 73 answers (ChatGPT, Grok; prompts P05 P14 P15). They rank low on this round's numbers, and a Show HN that stays on the front page is rare. The drafts exist, so the cost is one day of Dave's attention in the thread.
- **Where and text:** `docs/backlinks-kit.md`, section 2: "Show HN: Check your app's paywall conversion against category benchmarks", link https://gimmethesauce.com/benchmarks/check, with its first comment; and the Indie Hackers post on https://gimmethesauce.com/revenue-index. Nothing to rewrite.
- **Who does what:** Dave posts both himself (accounts with history matter on both sites) and stays in the thread for the day.
- **Status:** waiting for Dave's yes.

### 11. dev.to: one article by Dave on the MCP server, in the words of prompt P17

- **Why (added 11 December 2026, rule 4):** dev.to was cited in both rounds for prompts where Sauce has a page: 3 answers on 4 December (Claude, Grok, Perplexity; P05 P14) and 8 on 11 December (Claude, Grok; P03 P04 P05 P15 P16 P17 P18). It is the one outside site Claude cited on the MCP prompt (P17), where no assistant named Sauce. An article there is written and owned by Dave, costs nothing and stays up.
- **Where:** dev.to, Dave's account, one article, tags `mcp`, `ai`, `mobile`, `startup`. One link: https://gimmethesauce.com/connect
- **Who does what:** the account and the publish click are Dave's. On his yes I paste the text into a draft with him signed in, and he publishes it.

Title: `An MCP server for mobile app growth advice, with sources`

Text:

```
I build subscription apps, and the growth advice I trusted most was never in a chatbot: it was in founders' interviews, posts and talks. So I built GimmeTheSauce, a free website with AI mentors built from that public material, and I exposed its research library as an MCP server.

Add it to Claude, ChatGPT, Cursor, Codex or Claude Code, then ask the way you normally would: how should I price a weekly plan, why does my onboarding lose people on day one, what do top-grossing apps put on their paywall. The server returns dated, sourced research (founder interviews and posts, subscription benchmarks, real paywall examples, app ideas with revenue receipts) and your own assistant writes the answer. Nothing runs on a model I pay for: you use your own ChatGPT, Claude or Grok plan, or your own API key.

The mentors are independent AI personas built from founders' public material. They are not the real people, and GimmeTheSauce is not affiliated with them.

Setup takes a minute: https://gimmethesauce.com/connect

If an answer cites something out of date, tell me in the comments and I will fix the source.
```
- **Status:** waiting for Dave's yes.

## Round of 2026-12-11: what rule 4 changes in this list

Domains cited in both rounds (4 and 11 December) on prompts where Sauce has a page, and what it means here:

- **producthunt.com** 2 → 9 answers (ChatGPT, Claude, Grok, Perplexity; P02 P04 P09 P15 P16 P18 P19): item 8 (Product Hunt launch) moves up to second place.
- **dev.to** 3 → 8 answers: new item 11, third place.
- **indiehackers.com** 3 → 6 answers (ChatGPT, Grok; P02 P05 P06 P14 P18): item 10 moves up, after item 11.
- **x.com** 13 → 11 answers: item 1 stays first. **github.com** 3 → 13 answers: item 3 is done (the public connector repository). **youtube.com** 11 → 6: item 7 unchanged.
- Set aside, as in the section below: revenuecat.com (22 answers; never mentioned in Sauce copy), adapty.io (15; Dave's employer), superwall.com (8), airbridge.io (4 → 11), getappniche.com and mobbin.com: vendors' own pages that take no outside listing.

Order of the items waiting for Dave's yes after this round: 1, 8, 11, 10, 2, 9, 7. Items 3 to 6 are said yes to and recorded in the table at the bottom.

## Looked at and set aside

- **Wikipedia** (7 answers cited it). An article needs coverage of Sauce in independent, published sources. There is none after five weeks, and an article written by the owner is deleted. Come back when a newspaper or a known newsletter has written about Sauce.
- **App stores** (16 answers cited the App Store, Google Play or the Chrome Web Store). Sauce is a website; it has no listing there, and Sauce Connect for Mac is not notarized yet (`AGENTS.md`, Mac app distribution).
- **The vendors' own sites** (the most cited kind of source: 51 answers cited at least one product or company site). Assistants quote a product's own page about that product. Nobody can add Sauce to them, and the paywall vendors among them compete with Dave's employer. The lesson from them is on-site: each Sauce tool page must be indexed and say in its first screen what it does, for whom and that it is free, which rule 6 of `docs/ai-visibility.md` covers.
- **adapty.io** (7 answers, prompts P02 P09 P13). The most cited site on the paywall prompts is Dave's employer. A mention of a free paywall roast there is possible only if Adapty wants it; that is a conversation between Dave and his team, not a draft for this file.
- **Other tools' "best of" lists** (applica.agency, reachfront.ai and similar sites cited on P01 list their own product first). They do not take outside tools.
- **Paid placements, sponsored listings, link exchanges, mass directory submissions.** Excluded by rule 7. Several studies in `docs/ai-visibility-research.md` also find that self-ranked lists are now ignored or demoted.

## What a mention can and cannot do

One listing does not make an assistant recommend Sauce. In the measured studies the brands that assistants name are mentioned on many sites, and a first citation of a new page takes from a few days (Perplexity) to several weeks (Claude). Expect each item above to show, if it shows at all, as one more answer in a later round, first on the questions that contain the name. The weekly round measures it; rule 8 of `docs/ai-visibility.md` says when a change is real.

## Answers and log

| Date | Item | Dave's answer | Done by | Live link |
|---|---|---|---|---|
| 2026-12-04 | 3. GitHub repository | yes ("fait 3, 4, 5, 6") | Claude | Done: description, homepage, 8 topics and two README sections on https://github.com/best-trading-indicator-tools/gimmethesauce-mcp (commit `0373bf6`). |
| 2026-12-04 | 4. MCP registries | yes | Claude | Nothing submitted. PulseMCP: submissions paused (its page, last updated 3 September 2026; it reads the Official MCP Registry, where Sauce is live). Smithery: now a curated directory, accounts and submissions closed since 31 October 2026. mcp.so: paid only ($39), excluded by rule 7. Glama: "Add Server" needs a new account (sign-up, robot check, terms): Dave's click, then Claude fills the form. |
| 2026-12-04 | 5. Directories | yes | Claude | Nothing submitted yet. Toolradar asks for a sign-in first (Google, LinkedIn or an emailed code) and acceptance of its terms; PeerPush asks for an account too. Waiting for Dave to sign in on each site, then Claude fills the listing with the two texts. |
| 2026-12-04 | 4. MCP registries: Glama | yes | Claude | Nothing to submit: Glama already lists Sauce twice, read from the Official MCP Registry and the public GitHub repository. Connector: "GimmeTheSauce" (`io.github.best-trading-indicator-tools`, https://gimmethesauce.com/mcp/directory, shown as responding, tools `find_mentors` and `search_sources`). Server: https://glama.ai/mcp/servers/best-trading-indicator-tools/gimmethesauce-mcp (categories Research & Data, Search). No account created. Dave said no to claiming the server page ("Pas de réclamation", 5 December 2026): do not claim it, do not add a `glama.json` file, do not offer it again. |
| 2026-12-04 | 5. Directories: Toolradar | yes (Dave signed in with Google) | Claude | Listing submitted on toolradar.com (free): name, tagline, 465-character description, price "Free", best for, integrations, three facts, five features. No badge, no reciprocal link. The listing stays private until the site is verified: proof file `public/.well-known/toolradar-verify.txt` added (commit `cf578b39`, keep the file), domain verified the same day, status "Being checked": live within minutes if the automatic check passes, else read by a person within ten business days; the decision comes by email to Dave. Check https://toolradar.com/company/submissions at the next weekly round. Its form says Dupple may email about paid placements: never accept one (rule 7). |
| 2026-12-04 | 5. Directories: PeerPush | yes (Dave signed in) | Claude | Listing saved at https://peerpush.com/p/gimmethesauce and placed in the free launch queue: position 17255, estimated wait about 4 months and 24 days (around end of April 2027). Not visible to people, assistants or crawlers until then; PeerPush emails Dave when it goes live. Paid options refused ($45 launch, $27 pop-up offer, $99 and $229 promotions): rule 7. No badge, no first comment, no optional personal fields. |
| 2026-12-04 | 6. Reddit | yes | Dave | Text handed to Dave: Reddit refuses Claude's browser tools, so he posts it himself in r/SideProject. |
| 2026-12-11 | 1. Three X posts | "fix it" (11 December 2026) | Claude, then Dave | Post A (App Store Roast) typed in Dave's X composer with the schedule set to Mon Dec 14, 16:00 Paris; the final Confirm click was refused by Claude's permission check (a public post in Dave's name), so it waits for Dave's click in that tab. Posts B and C were not entered. Facts checked on the live site the same day: 15 ideas, 11 with founder-reported revenue, 4 with an estimate; Quittr $500K/month, July 2025. Planned slots, clear of the posts already scheduled: B Tue Dec 15 16:00, C Wed Dec 16 16:00. Texts below were reflowed to one sentence per line (AGENTS.md). |

### Final texts of item 1, 11 December 2026 (one sentence per line)

Post A, Mon Dec 14 16:00 Paris:

```
your app store page, graded like homework.

new free tool: paste your app store link, get a score out of 100.
it puts your title, screenshots, ratings and updates next to today's top-grossing apps in your category.
then ai mentors built from founders' public interviews tell you what to fix first.

it runs on your own chatgpt, claude or grok plan.
sauce is 100% free, and it always will be.
no subscription: advertisers pay, not you.

https://gimmethesauce.com/tools/app-store-roast

distilled sauce that is actually working to revenuemaxx
```

Post B, Tue Dec 15 16:00 Paris:

```
stop asking chatgpt for app ideas.
it has never seen a revenue screenshot.

15 app ideas that already make money, each one with the receipt.
11 show the monthly revenue an indie founder reported.
the other 4 show a store estimate, labelled as an estimate.
each one also shows how those apps rank today and what their users complain about.

a quit-a-habit app built around one urge: $500k/month, reported by quittr's founders in july 2025.

sauce is 100% free, and it always will be.
no subscription: advertisers pay, not you.

https://gimmethesauce.com/ideas

distilled sauce that is actually working to revenuemaxx
```

Post C, Wed Dec 16 16:00 Paris:

```
your video died in the first sentence.
you can test that sentence before you film.

new free tool: paste the first line of your tiktok, see if it would stop the scroll.
you see your hook next to real app hooks that got millions of views in your category.
then you get three rewrites.

it runs on your own chatgpt, claude or grok plan.
sauce is 100% free, and it always will be.
no subscription: advertisers pay, not you.

https://gimmethesauce.com/tools/hook-roast

distilled sauce that is actually working to revenuemaxx
```

First replies (post them by hand after each goes out): as in item 1 above.
