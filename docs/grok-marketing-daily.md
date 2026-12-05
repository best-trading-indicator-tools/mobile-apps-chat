# Daily Grok marketing sources

Every morning, a local scheduled task (`gimmethesauce-grok-marketing-daily`, Claude desktop app on Dave's Mac) asks Grok on X which posts from the previous day went viral about marketing for apps or SaaS. It files the best ones as shared Sauce knowledge. Dave asked for it on November 17, 2026, after the Victor Guo content-goals video was added by hand. Shared, attributed research ("general marketing") is the target, not new mentor personas.

This file is the runbook. The scheduled task reads it first on every run.

## 1. Clean checkout

Do not work in `/Users/dave/sauce` itself, because other tasks pull and commit there.

```
git -C /Users/dave/sauce fetch origin
WT="$(mktemp -d)/sauce-grok-marketing"
git -C /Users/dave/sauce worktree add --detach "$WT" origin/main
ln -s /Users/dave/sauce/node_modules "$WT/node_modules"
cp /Users/dave/sauce/.env.local "$WT/.env.local"   # DeepSeek key for the answer check; git-ignored, never commit it
```

`DAY` is yesterday's date in Paris time (YYYY-MM-DD). If `docs/grok-marketing-leads/$DAY.json` already exists on main, that day is done: report it and stop.

## 2. Ask Grok on X (Claude in Chrome)

- Load the Chrome tools in one ToolSearch call: tabs_context_mcp, tabs_create_mcp, navigate, computer, javascript_tool, get_page_text, tabs_close_mcp and browser_batch. Work in new tabs only, and close them at the end. Never sign out or change settings.
- Use https://x.com/i/grok only, not grok.com. Load it fresh to get an empty chat. Set the model to Auto: the "Select a model …" button opens Auto / Fast / Expert.
- To type, focus `[aria-label="Ask Grok (AI agent)"]`, run `document.execCommand('insertText', false, question)`, check the length, then click `button[aria-label="Send"]`. To clear a draft, press cmd+a then Backspace.
- Wait until the "Stop" button disappears. Read the answer with get_page_text. If the URLs aren't in the text, read the link hrefs inside the answer with javascript_tool.
- **Who posted matters more than how viral the post is** (Dave, December 5, 2026). A post by someone who built or scaled big brands, apps or SaaS (7–8 figure revenue, large ad spend scaled, exits) sharing their playbook is good sauce even at 800 views. Example Dave found by hand that the old "most viral" question missed: Johnny Kam (@johnnykam20), "$5.5k/day to $50k/day spend in 90 days", 867 views (https://x.com/johnnykam20/status/2129168372915204096). DTC/ecom operators count when the tactic transfers to apps (Meta spend structure, creatives, scaling, new markets).
- Ask both questions, every run, in the same chat, with the dates filled in. First:

> Find posts on X published on {DAY} (Paris time) by proven operators: founders, growth leads, media buyers and agency owners who state big results of their own (revenue or MRR, ad spend they scaled, brands, apps or SaaS they grew, exits), sharing how they did it. View count does not matter: include small accounts and posts under 1,000 views. Topics: marketing or growth for mobile apps, SaaS and DTC brands: paid ads (Meta, TikTok, Apple Ads, Google), creative strategy, scaling ad spend, UGC and creator programs, organic short-form, hooks and formats, ASO, onboarding and paywalls, pricing, launches, new markets. Keep only posts with concrete, reusable tactics, numbers, frameworks or case results. Exclude memes, giveaways, pure product promos, engagement bait, AI-generated threads and reposts. For each post give: author name and @handle, the result they claim and where they state it, the exact post URL (x.com/<handle>/status/<19-digit id>), views, likes and bookmarks, whether it is a text post, a thread, a video or a linked article, and one line on the tactic. List up to 15, strongest author results first.

- Then, in the same chat: "Now the most viral posts from {DAY} about app marketing, SaaS growth, UGC, TikTok for apps, paywalls or Meta ads, with the same rules and the same fields. Skip any post you already listed."
- Merge both answers before the shortlist. The author gate in step 3 still applies to everything.
- On an X login page, a CAPTCHA or a Grok usage limit, stop asking. Say what you saw, and keep whatever answers you already have.

## 3. Shortlist

For every URL Grok gave:

1. Keep it only if it is a real status URL with a 19-digit ID, published on `DAY` or within the 48 hours before it, by the author Grok named. Check the date through the FxTwitter mirror (`https://api.fxtwitter.com/<handle>/status/<id>`). If that path returns 404 for fresh posts, use the handle-less path `https://api.fxtwitter.com/status/<id>` (and `https://api.fxtwitter.com/2/conversation/<id>` for a whole thread); on November 21, 2026 the handle path failed for every post from the day before while these worked. Drop Grok links, profile pages, aggregators and screenshots of other people's posts.
2. Drop duplicates. Remove a candidate whose canonical URL, or a quoted original, is already in `content/research/marketing-knowledge.json`, `content/founders/*/library.json`, `content/research/source-inbox.json`, `content/research/product-cases.json` or an earlier `docs/grok-marketing-leads/*.json`. Matching a title is not enough; compare URLs and status IDs.
3. Apply Dave's author gate (November 17, updated November 18, 2026): only mentors and people who report results of their own count. Keep a post only if one of these holds:
   - **Mentor:** the author is on the roster (`content/roster.json`, by X handle or name).
   - **Announced results:** the author reports concrete results from their own work: revenue or MRR, downloads, signups, paying users, CAC or ROAS, or views on their own or their clients' content. Independent verification is not required, but the figure must be the author's own claim about work they did, and it stays labeled self-reported in the note. Record the figure and where the author states it (this post, their bio or an earlier post) in the leads log.
   - **Not enough:** advice with no result of the author's own; summaries of other people's results or interviews; restated public reports; follower counts or funding alone. Log those as `rejected` with the reason `no own results`.
   Prefer stronger evidence when ranking: revenue over downloads, and downloads over views. An independent source (TrustMRR, Sensor Tower, press) raises the score but is not required.
4. Score what is left on decision value for an app or SaaS maker. Views and likes are not a criterion; the size of the author's own results is:
   - a concrete tactic, number or case beats opinion;
   - a bigger, operator-scale result (scaled brands, large spend, 7–8 figure revenue) beats a viral post by a small account;
   - an operator's own result beats a commentator's;
   - substance (a thread, a long post, a video or an article) beats a one-liner.
   Note any conflict of interest, such as the author selling the tool they recommend.
5. Respect standing exclusions. Jake Castillo (@jakecastilloooo) asked for removal on November 4, 2026. Log his posts as `rejected` with that reason; the existing research of his that was kept is not extended.
6. Attribute correctly. A roster mentor's post goes to that mentor's library (`content/founders/<slug>/library.json`, then `npm run founders`), credited to the mentor. A post by any other qualifying author goes to shared general knowledge (`marketing-knowledge.json`), credited to its author by name.
7. File only new, non-conflicting knowledge. Skip a post that only repeats what the library already says; log it as `duplicate` and name the closest note. Don't file a post that directly conflicts with existing library or mentor evidence. Log it as `conflict` with both positions, their links and a proposed test, and put it in the report so Dave decides. Complementary or context-dependent material is filed.
8. File the top 3 at most per run, plus any extra that is clearly exceptional, up to 5. Log the rest as `lead` with a reason.

## 4. File each source with the knowledge master prompt

Follow `docs/sauce-knowledge-master-prompt.txt` and `content/RESEARCH_LIBRARY.md` exactly, as done for `victor-guo-content-goals-2026-11-17`.

- **Read the original.** Read the post text, the thread, the quoted post and the linked article through the FxTwitter mirror. If x.com returns 402, that's expected; use the mirror.
- **Transcribe videos in full.** Download the video with `yt-dlp` into the scratchpad. Extract 16 kHz mono audio with ffmpeg. Transcribe it with `~/.hermes/hermes-agent/venv/bin/python -I` running faster-whisper `medium.en` (cached), split into roughly 140-second chunks run in parallel with 3 threads each. Read the whole transcript, and inspect frames for slides.
- **Save useful visuals.** Save useful charts and slides as lossless WebP under `public/research/<slug>/`, removing presenter webcams. Keep hashes in `content/research/<slug>-provenance.json`. If a source has no useful image, say so.
- **Choose where it goes.** Shared guidance goes to `content/research/marketing-knowledge.json`. An existing roster mentor's own decisions go to that mentor's library. A product, action and outcome go to `product-cases`. Keep notes small enough to fit the 8,000-character retrieval budget alongside other notes, at about 3,500 characters including two visuals. Split a long source into two notes if needed. Give each note a narrow `activationTopics` list.
- **Compare it with the library.** Compare every material claim with the library (duplicate, complementary, context-dependent or conflict), naming the closest sources by URL. Keep both sides of any conflict and propose a concrete test.
- **Add scenarios.** Add 2–4 realistic shared scenarios to `content/research/mentor-quality-baseline.json`. Add a test in `tests/marketing-knowledge.test.ts` when visuals are saved, and update the visual count there.
- **Leave the narrative docs alone.** Do not edit `content/RESEARCH_LIBRARY.md` on daily runs, because content changes outside the knowledge paths trigger a site deploy. The leads log below is the record.

## 5. Checks

Run these in the worktree:

```
npm run visuals:build
node --conditions=react-server --import tsx --test tests/marketing-knowledge.test.ts
npm run knowledge:check && npm run knowledge:quality && npm run integrations:check
node scripts/build-founders.mjs && npx tsc --noEmit
```

The last line is mandatory whenever a mentor's `library.json`, `meta.json` or `persona.md` changed: the generated modules are type-checked only at deploy, so a stray field (the Nov 27 `coverage`/`limits` keys) breaks production otherwise. A library entry may carry only `id`, `url`, `title`, `type`, `evidence`, `summary`, `excerpt`, `checkedAt`, `publishedAt` and `topics`; put coverage and limits in the summary.

Fix failures before pushing. A new note must not push an existing scenario out of its answer. Re-run `knowledge:quality` and read the failures. If the full suite might be affected, run `npm test`. Do not run `npm run knowledge:answers` on daily runs (Dave, 24 November 2026: live answer checks are off by default; he asks explicitly when he wants one).

## 6. Leads log, commit and push

Write `docs/grok-marketing-leads/$DAY.json`:

```json
{"day":"2026-11-17","askedAt":"2026-11-18T06:05:00Z","grok":"answered|partial|blocked","candidates":[
  {"url":"https://x.com/h/status/…","author":"@h","verdict":"filed|lead|duplicate|conflict|rejected","reason":"…","gate":"mentor:<slug>|revenue:<source url and figure>|none","noteIds":["…"]}
]}
```

Never include Grok conversation URLs, transcripts, cookies or credentials.

Commit everything in one commit and push straight to `main` (never a pull request, never a force-push), ending the message with the Claude co-author line. If the push is rejected, run `git fetch origin && git rebase origin/main`, then push again, once. Check that the commit is on `origin/main`. The knowledge index publishes within about four hours; do not dispatch it by hand.

Tested on November 17, 2026 for the 16th. Grok on X (Auto) took about three minutes and returned 11 posts with exact status URLs and engagement. That run was a test, so nothing was filed and no leads log was written.

Then remove the worktree (`git -C /Users/dave/sauce worktree remove --force "$WT"`) and close the Chrome tabs.

## 7. Report (in French, short)

- the day and the Grok status;
- the number of candidates, how many were filed, kept as leads, duplicates or rejected;
- for each filed source: author, link, label, what it adds, the comparison verdict with the closest citations, and any proposed test;
- the DeepSeek pass count;
- the commit hash and whether it is pushed;
- any block (X login, CAPTCHA, Grok limit).

Embed the saved images with a short label.
