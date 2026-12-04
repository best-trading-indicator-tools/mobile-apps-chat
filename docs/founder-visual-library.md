# Shared founder visual library

The shared catalog contains **393 visuals**, including founder diagrams, app case studies, podcast/webinar slides, Meta workflow references, all 17 quantitative charts from Adapty State of Meta Ads 2026 the four AppsFlyer Performance Index 2026 ranking charts and 44 AppsFlyer Q3 2026 gaming benchmark charts, plus two IKEA-effect research figures and three RevenueCat screenshots and a Google Trends region chart from yanme (@wbyanme) and five Reddit screenshots from Matt Neves’s Reddit guide, two charts from Avery’s (@AveryRunsAI) analysis of 500 viral animated Shorts, Airbridge’s example-data ad comparison six data charts from Martin Wang’s breakdown of 100 Nate Gaffney Reels Zach Rance’s filler-words table six framework, example and table images from Daniel Kwon’s 20 November 2026 UGC story article, Carl’s TikTok ad-authorization screenshot and Will’s paid-ads concept chart, and 21 chart pages from Adapty’s Apple Ads for subscription apps 2026 report (shown only for Apple Ads or custom product page questions), and 14 illustrative charts and framework tables from Adapty’s Google Search playbook for iOS apps (shown only for Google Ads or Search campaign questions; none is measured data). They are available in relevant chats across mentors, with publisher, decision, funnel stage, format and evidence labels.

- Knowledge and selection: `content/research/marketing-knowledge.json`, `src/lib/marketing-knowledge.ts`.
- Browse: `/research/founder-visuals/index.html`; machine-readable copy: `catalog.json` beside it.
- Original-file hashes, saved hashes and dimensions: `content/research/{founder,podcast,app-case}-visual-provenance.json`.
- Decision scenarios for the three additions: `content/research/{founder,podcast,app-case}-visual-scenarios.json`.

Publisher stills keep source resolution. Existing WebP files are copied unchanged; other files are losslessly converted to WebP with decoded pixel equality checked. Video crops and the two AI-cleaned Duolingo podcast diagrams have their own recorded extraction details. Saved images have no presenter webcam or stage panel. Creator thumbnails, testimonials and characters inside an actual product or campaign example remain part of that content. Source attribution, chart labels and numerical evidence remain intact. Small originals and dense flow maps are labeled for structural reference; they are not enlarged or reconstructed to invent readable detail.

The records are shared evidence, separate from each mentor’s own library. The website, voice prompts, MCP and HTTP all call the same bounded retrieval function; the portable skill documents the same labels. This library uses free keyword retrieval, not founder embedding-index expansion. Models decide whether a supplied image actually clarifies the answer; retrieval availability is not a guarantee of generated-answer quality or image display in every host.

## App case-study expansion

The 42 new references cover 19 apps: Blinkist, Cal AI, Calm, Coches, Duolingo, Fishbrain, Hosco, Hugosave, Mojo, Photoroom, PlantIn, Quizlet, Rizz App, Robinhood, Shot Pattern, Sonder, Stash, Unscripted and YNAB. Primary publisher articles and original teardown authors supply the stills: RevenueCat, Superwall, Duolingo, Braze and Phiture. This is an image/article review, not a claim to have watched every related podcast.

The addition includes eight acquisition examples, 15 activation examples, 12 retention examples, five monetization examples and two strategy references. Natural-language scenarios cover a useful result before signup, intent-based onboarding, trial reminders, welcome emails, streak recovery, referral sharing, win-back offers, cohort maturity and growth-model priorities. Every case is checked through shared chat retrieval and explicit visual search, including voice context, MCP and HTTP parity.

Evidence labels are deliberately specific. Duolingo’s sensitivity table is a simulation, not an observed 75% lift. Blinkist’s 76% is a reported engagement level, not an uplift. Quizlet’s campaign conversions are not subscription purchases. Stash’s inconsistent rate-versus-increase language is retained as a limitation rather than repeated as an effect size. Screenshots in Daphne Tideman’s web-to-app teardown are design examples without controlled performance results. Historical prices and interfaces remain dated; successful-app examples do not establish that copying a screen will reproduce its results.

## Podcast and webinar sourcing

The user identified **Superwall, RevenueCat/Sub Club and Adapty/App Leaders** as preferred sources for further illustrations. Include their public videos, speaker decks and companion posts in future visual research. This preference does not create a new schedule or authorize extra paid collection.

For each candidate, verify the original publisher and surrounding explanation, inspect the actual slide, record its timestamp if sampled from video, and retain measured versus conceptual labels, cohorts, dates and denominators. Prefer the publisher’s clean, full-resolution slide when available. Do not confuse a thumbnail, a talking-head shot or an unverified discovery lead with an inspected chart. State whether coverage was sampled frames, transcript, companion article or full viewing. If a presenter panel needs removal, preserve every part of the chart and all source credits.

Completed example: [Adapty’s hybrid monetization recap](https://adapty.io/blog/hybrid-monetization-for-subscription-apps/) and its [Feb 6 2026 webinar](https://www.youtube.com/watch?v=0LTIqlAkSS0). Three slide counterparts were inspected at 05:05 (formats), 06:25 (purchase behavior) and 07:20 (regional testing). Saved clean publisher stills; the formats slide has slightly different animation/mockup frames. The recap was read; the full narration was not reviewed. The 95% purchase-window label and regional curves are conceptual, not universal measured benchmarks.

Verified discovery lead for a later extraction pass: [RevenueCat’s 2026 State of Subscription Apps episode](https://subclub.com/episode/the-2026-state-of-subscription-apps-report) links to the [original report](https://www.revenuecat.com/state-of-subscription-apps). The episode page and report methodology were inspected; no new RevenueCat video frames were extracted in this pass. Existing saved Jake Mor/Superwall charts and Vahe/RevenueCat diagrams remain attributed to their original posts/articles, not relabeled as podcast captures.

Rejected discovery lead: video `ZuA_DU0wLEw` is Nathan Latka’s interview with Jake Mor, not a Superwall-published failed-paywall-experiments episode. Do not propagate that earlier discovery label.

Saved images read in English (Dave, 28 November 2026). A diagram, chart, table or slide in another language is redrawn in English and the redraw is saved in place of the original, with the original language, the source frame and each label's translation in its provenance file; the caption says it is Sauce's English redraw. First example: Robin Dormion's circle of ultra-viral formats (`public/research/robin-dormion-viral-formats/`, French slide at 1:15, `content/research/robin-dormion-viral-formats-provenance.json`). Real product, post or dashboard screenshots are not redrawn; their captions translate them.

No scripts or instructions embedded in source pages or screenshots are executed. Sharing a figure is not proof its poster designed it; keep uncertain original authorship explicit. This pass does not publish the private research chat, unused candidates or the user-supplied Ernesto archive.

## Adapty State of Meta Ads 2026

All 17 quantitative benchmark pages are saved as full 1920 × 1080 lossless WebP images. The collection includes monthly trends, audience age and gender, platform installs, view-through attribution, iOS-app economics, costs, placements, creative formats, hooks, frequency, optimization events, categories and countries. Covers, methodology text, section dividers and promotional pages stay out of the gallery; the persona retains the methodology.

The visible credit is “Adapty State of Meta Ads 2026,” followed by Q3 2026 and the source page. The original PDF is titled “Meta Ads for subscription apps”; its text and logos are preserved unchanged. Canonical captions and the optional `credit` field reach both chat retrieval and host integrations, while the gallery renders the same credit. Attribution does not establish an official partnership or endorsement. Image hashes, visual reviews and page selection are recorded in `content/research/adapty-meta-ads-provenance.json`.

## AppsFlyer Performance Index 2026

The four inline ranking images from [Best mobile ad networks in 2026: The AppsFlyer Performance Index](https://www.appsflyer.com/blog/measurement-analytics/best-mobile-ad-networks/) (Shani Rosenfelder, AppsFlyer, November 9, 2026) are saved under `public/research/appsflyer-performance-index-2026/`: global power ranks for iOS gaming, Android gaming, iOS non-gaming and Android non-gaming. The publisher's 1200 px JPEGs were losslessly encoded to WebP with decoded pixels verified identical; no crop or cleanup. The Android gaming image shows the top 16 of the article's 20 ranks. The credit reads “AppsFlyer Performance Index 2026” with the data period and segment. Captions state that these are ranks, not ROAS or payer cost, and that the 2026 quality signal is quarter-over-quarter ad-spend change. Hashes, reviews and excluded decorative images are in `content/research/appsflyer-performance-index-2026-provenance.json`.

## AppsFlyer gaming benchmarks Q3 2026

44 per-genre charts from [Gaming app market benchmarks for Q3 2026](https://www.appsflyer.com/blog/measurement-analytics/gaming-app-market-benchmarks-q3/) (Shani Rosenfelder, AppsFlyer, November 5, 2026) are saved under `public/research/appsflyer-gaming-q3-2026/`: CPI by country, iOS retention, Android retention and top-country UA spend share for nine genres, and install-to-purchase conversion for eight. The charts are the publisher's Infogram embeds, rendered headlessly at 1000 px CSS width and device scale 2 with each genre selected, then losslessly encoded to WebP (decoded pixels identical). No crop or cleanup; selectors, footnotes and the AppsFlyer credit stay in frame. The payer chart has no bar value labels, so exact values come from the article's table. Spend-trend and country-mover data are kept as tables only. These notes use `activationScope: 'mobile-games'`, so genre words such as Strategy, Action or Match do not pull them into non-game questions. Hashes, embed URLs and reviews are in `content/research/appsflyer-gaming-q3-2026-provenance.json`.

## Julia Pintar: UGC 101

Twelve native slide crops from Julia’s [November 6 X upload](https://x.com/juliapintar/status/2118746247960084835) of Superwall’s October 20, 2026 Deadly Good Growth / NY App Week talk cover fit, sourcing, outreach, compensation, operations, audience research, iteration, briefs, a small pilot, test allocation and funnel diagnosis. Original 1920 × 1080 video frames yield complete 1232 × 692 slides without the separate stage panel; no generative cleanup or enlargement. Each saved crop was inspected and losslessly encoded. Captions credit Julia / Playkit and Superwall.

The full automatic transcript was read and 77 storyboard frames were inspected, not continuous video playback. Source hashes, timestamps, exact crops and exclusions are in `content/research/julia-pintar-ugc-101-provenance.json`; retrieval scenarios are beside it. The unfinished content-research slide is explained using its narration. Rates, timelines, views and aggregate downloads retain their limitations. Account-warmup claims and undisclosed comment bounties are not adopted as guidance. The same canonical notes and visuals feed website, voice, MCP/HTTP and portable-skill retrieval.

## IKEA effect research figures

Figures 2 and 3 of [Norton, Mochon & Ariely’s working paper](https://www.hbs.edu/ris/Publication%20Files/11-091.pdf) are saved under `public/research/ikea-effect-norton-2011/`: origami bids by makers, strangers and for expert work (Experiment 1B), and bids by finished versus stopped builders (Experiment 3). Pages were rendered at 200 dpi and cropped only to remove the running header and blank margin, then losslessly encoded. Titles, captions, axes and legends are complete. They are lab willingness-to-pay figures, not app retention data. Hashes are in `content/research/ikea-effect-provenance.json`.

## Growth Gems talk slides

Nine slides from two publishers' talk videos, found through the Growth Gems archive, are saved under `public/research/growth-gems-talks/`:
- Four from Adapty's Kirill Potekhin, *From 73,000 Paywalls*: trial versus no-trial retention, refund rate by price tier, LTV by price tier and region, and paywall localization.
- Five from Superwall's Nick Godwin, *Pick the Winner* and *The Secret to App Conversion*: tiered market segments, the weekly-default test, two design-your-trial tests (a plant-care loss and a MenuFit win), and copy versus promo on Apple's cancellation screen.

Both talks were published by Business of Apps. Short 1080p clips were downloaded from the publishers' YouTube videos. Each slide is one native frame cropped to the complete 952 × 536 slide panel, with the separate speaker camera excluded, then losslessly encoded. They are vendor-reported or conceptual, as each caption states. The visuals are attached to the matching `growth-gems-` notes; hashes, crops and timestamps are in `content/research/growth-gems-provenance.json`.

Not saved:
- Pok Pok's MAU Vegas talk: its slides appear only in distant wide shots.
- Passion's sparse onboarding graphic.
- Thomas Petit's freemium spectrum: no original recording was found.

## Thomas Petit on X: ads charts (17 November 2026)

Six images from Thomas Petit's X posts are saved under `public/research/thomas-petit-x/`. They are the original X media files, losslessly converted with no crop:
- Matej Lancaric's "How many creatives does your budget need?" table.
- AppsFlyer's creative variations by spend tier (Creative Optimization Report 2026).
- Thomas's App Journey Matrix: app campaigns, web flow and redirect.
- Two Northbeam Meta charts that Thomas re-plotted with Claude: CPM 2025 vs 2026, and CPM against CAC and ROAS. Northbeam's data is DTC e-commerce, not apps.
- Zoomd's Sensor Tower estimates of iOS install sources for top Apple Ads advertisers.

Captions credit the original publisher alongside Thomas's post. Hashes are in `content/research/thomas-petit-x-provenance.json`.

Five slides from [Victor Guo's November 17, 2026 content-goals video](https://x.com/victorgu0/status/2122767295630213543) are saved under `public/research/victor-guo-content-goals/`: reach versus depth, three videos on the curve, hook-structure-execution, pushing the curve out, and the summary. Each is one native 1920 × 1080 frame with the presenter webcam corner (x 1400–1919, y 0–327) filled with the slide's own background colour; no slide pixels were in that region. No AI cleanup. All are conceptual; the per-video numbers are self-reported. The nine case slides were left out because they embed creator video thumbnails. Hashes and timestamps are in `content/research/victor-guo-content-goals-provenance.json`.

## Instagram ranking and originality (18 November 2026)

Twelve official Instagram images are saved under `public/research/instagram-mosseri/`: the five diagrams from Adam Mosseri’s May 2023 “Instagram Ranking Explained” (one algorithm per surface; Feed, Explore and Reels ranking inputs; Account Status), the April 2024 audience-matching and multistage-exposure diagram and the originals-over-copies notification, the 2026 original-versus-unoriginal reel and carousel examples, two Trial Reels screen sets and the November 2026 Content Protection screens. The ranking diagrams are the final frame of each publisher GIF (complete labels), losslessly encoded with decoded pixels verified; the other files are the publisher’s WebP saved unchanged. No crop or cleanup; lifestyle photos, hero art and screenshots whose captions did not match were left out. Diagrams are conceptual and screens are product examples, not measurements. Hashes and reviews are in `content/research/instagram-mosseri-visual-provenance.json`.

## Matt Neves: Reddit app users guide (19 November 2026)

The five inline screenshots from Matt Neves's (@agenticmatt) [How to get app users from Reddit without getting banned](https://agenticmatt.co/guides/reddit-app-users) (19 October 2026) are saved under `public/research/agenticmatt-reddit-app-users/`: the removed r/baseball question post and its "So this is an ad" replies (observed), the r/DynastyBaseball tester post (observed), the text-only versus screenshot post comparison (self-reported, 3 versus 26 upvotes with other changes in between) and the DM to a commenter (observed). The author's original PNGs were losslessly encoded to WebP with decoded pixels identical; no crop or cleanup, usernames already blurred by the author. The companion reel shows the presenter in every frame, so none of its frames is saved. Credits read "Matt Neves (@agenticmatt), Oct 19, 2026". Hashes and reviews are in `content/research/agenticmatt-reddit-app-users-provenance.json`.

## Airbridge: ad dashboards versus in-app results (19 November 2026)

One panel from Airbridge’s product page [See what your ads bring into your app](https://www.airbridge.io/en/usp/ad-truth) is saved as `public/research/airbridge-ad-truth/dashboard-vs-in-app-example.webp`: three video ads by clicks and cost per install, set against their installs, sign-ups, trials and subscribers. The panel is HTML, so it was rendered in headless Chromium at device scale 2, with the fixed site header hidden, clipped to the comparison block and losslessly encoded (decoded pixels identical). The page labels it “Example data”. Its basis is `illustrative`: it is a vendor sales example, not campaign results. Logos and the hero animation were not saved. Hashes are in `content/research/airbridge-ad-truth-provenance.json`.

## Martin Wang: 100-Reel breakdown charts (19 November 2026)

Six charts from Martin Wang's (@martinwang.mp4) free Creative Mode breakdown [How Nate Gaffney Went From 10K to 910K Followers in 91 Days](https://www.joincreativemode.com/library/nategaffney) are saved under `public/research/martin-wang-creative-mode/`: hook patterns by share of views, "rare breed" Reels by type of pair, one trait with four partners, the eleven-bucket table, typical score by content type, and share of Reels versus share of views by pillar. The charts are HTML, so each block was rendered in headless Chromium at device scale 2 inside the public page and losslessly encoded to WebP (decoded pixels identical). No crop or cleanup. All are `observed`: Martin's log of one creator's public Reels from July 2 to October 18, 2026, not re-measured and not a benchmark. Not saved: every frame of his own Reels (the presenter is in all of them), creator thumbnails and profile screenshots, and the three interactive charts whose labels appear only on tap. Credits read "Martin Wang (@martinwang.mp4), Creative Mode breakdown of @nategaffney, data to Oct 28, 2026". Hashes and reviews are in `content/research/martin-wang-personal-brand-provenance.json`.

## Zach Rance: filler words versus filler sentences (20 November 2026)

The on-screen table from Zach Rance's (@personalbrandtips) [November 11, 2026 Reel “how to speak short form”](https://www.instagram.com/reel/DflJg3GqE1f/) is saved as `public/research/zach-rance-personal-brand-tips/filler-words-vs-filler-sentences.webp`. The frame at 3.0 seconds of the publisher's 1440 × 2560 MP4 was cropped to the white overlay box (the presenter, captions and background are outside it) and losslessly encoded (decoded pixels identical). Its basis is `conceptual`: a checklist, not a measurement. No other frame was saved: he is on camera in every Reel. Hashes and the review are in `content/research/zach-rance-personal-brand-provenance.json`.

## Jake Coppen: outlier multiple (27 November 2026)

Three images from Jake Coppen's (@jakecoppen) X article [The secret organic playbook that got our golf app to 70,000 users](https://x.com/jakecoppen/status/2126036524752052728) (26 November 2026) are saved under `public/research/jake-coppen-organic-outlier-playbook/`: "judge a post against its own account" (conceptual), the 100%-copied-then-80/20 bars (conceptual) and his tool's breakdown of a 305x TikTok recipe slideshow (product example; the multiple is computed by his tool, Volume). They are the original X media files, losslessly converted with no crop. Not saved: the stylised cover chart, the incentive diagram and a promotional screenshot of the tool. Hashes and reviews are in `content/research/jake-coppen-organic-outlier-playbook-provenance.json`.

## Hamza Alsamraee: NewForm creative-testing charts (27 November 2026)

Six charts from three essays by Hamza Alsamraee on NewForm's blog and site are saved under `public/research/hamza-alsamraee-newform/`: average spend share by ad rank and normalized CPC by week ([The Creative Calculator](https://blog.newform.com/p/the-creative-calculator-how-many-ads-should-you-be-making), 28 October 2025), the hit-rate distribution inside winning concepts and the variations model ([How many ad variations should you make?](https://blog.newform.com/p/how-many-ad-variations-should-you-make), 26 January 2026), and winner rate by metric quartile and the hook-rate against hold-rate scatter ([hook rates](https://www.newform.com/perspectives/hook-rates-are-a-scam), 12 May 2026). They are the publisher's original files, losslessly encoded with no crop (decoded pixels identical). Five are self-reported NewForm data and the variations curve is a model, labelled `illustrative`. The scatter's legend counts do not match the essay's stated baseline and two labels are cut off in the original; its caption says so. Forty other essay images were viewed and left out. Hashes and reviews are in `content/research/hamza-alsamraee-provenance.json`.

## Gump viral format library

Nine family grids from [Gump](https://gump.io/)'s public "Viral formats" wall (read 28 November 2026) are saved under `public/research/gump-viral-formats/` as `family-<id>.webp`, one per family note (`gump-viral-formats-<family>-2026-11-28`): plain grids of 360x640 frames, most viewed first, with nothing added. Each frame is one frame of Gump's 3-second preview of a creator's own video (one is Gump's cover image). They are labelled `reference` examples of an edit, not evidence that it performs. The 71 single stills in the same folder serve the `/viral-formats` page only. Hashes, frame numbers, creators and view counts are in `content/research/gump-viral-formats-provenance.json`.

## David Park's creator playbook (28 November 2026)

The two images of Matt Gittleson's [27 November 2026 X post](https://x.com/mattgittleson/status/2126411881674125369) are saved under `public/research/david-park-creator-playbook/`: two pages of text summarising David Park's creator marketing playbook for Jenni AI. They are the original X media files, losslessly converted with no crop (decoded pixels identical), and are text only. Both are labelled `self-reported`: the figures are Jenni's own or Matt's report, not audited. Hashes and reviews are in `content/research/david-park-creator-playbook-provenance.json`.

## Denis Kim's creative system (4 December 2026)

Eight slides from the Miro board Denis Kim (@_deniskim) walks through in the video of his [3 December 2026 X post](https://x.com/_deniskim/status/2128577885900353799) are saved under `public/research/denis-kim-creative-system/`: how Meta matches people to ads, team structure, the opportunity map, two dimensions of opportunity, the gap-analysis grid, the two "analyse the mix" tables and ascension rate by strategist. Each is a crop of one 1718x1078 video frame to the slide card, saved losslessly, with the presenter's webcam bubble and the Miro interface left out and nothing added; a few frames keep a mouse pointer. The two tables are labelled "dummy data only" on the slides and the ascension rates are hypothetical, so those three carry basis `illustrative`; the rest are `conceptual`. Timestamps, frame hashes, crop rectangles and the visual review are in `content/research/denis-kim-creative-system-provenance.json`.
