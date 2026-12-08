# Persona source libraries

For every “add sauce” request, use the [knowledge master prompt](../docs/sauce-knowledge-master-prompt.txt) to label the material, compare it with existing evidence and report any conflicts and next steps.

## Shared marketing knowledge

General SaaS and app marketing research lives in `content/research/marketing-knowledge.json`, separately from founder libraries. It is available to every website and voice mentor for relevant questions, to MCP/HTTP through `search_marketing_knowledge`, and as `sharedMarketing` in `get_persona_context`. Notes retain their original author; they are never assigned to a mentor as personal experience. Local keyword lookup selects up to three complete notes within 8,000 characters, including at most two topic-matched visual references per source. This shared library does not add embedding calls or change founder indexing.

The November 4, 2026 addition covers Victor Guo's November 3 video on identifying and scaling viral content formats. The complete narration was transcribed and read, and slides were inspected across its duration. Six slide images from the 1920 × 1080 source live under `public/research/victor-guo-viral-formats/`. The presenter webcam inset has been removed; all pixels outside that corner retain the original chart content. Each has an exact source timestamp, caption and conceptual/illustrative label. Chat can display the selected image with source attribution when relevant. These images are not measured datasets. Source reach claims remain self-reported, and the application steps are explicitly Sauce synthesis.

Filed November 17, 2026 as “shared general knowledge / organic content marketing / content goals, reach versus depth, hook-structure-execution”: Victor Guo's [follow-up video](https://x.com/victorgu0/status/2122767295630213543) (10:43, published the same day). The full narration was transcribed locally and read, and all slides inspected. Two `verified` notes share that URL: `victor-guo-content-goals-2026-11-17` (pick the goal first: who, what action, which metric; reach versus depth; views for awareness, signups for conversion, follows and saves for authority) and `victor-guo-content-goals-hook-structure-execution-2026-11-17` (his hook, structure and execution choices for a coding challenge, a Composio tech UGC tutorial with a comment-keyword CTA, and his growth-strategy explainer). Five framework slides are under `public/research/victor-guo-content-goals/`, with the webcam corner filled with the slide background. All figures are his self-reported claims; the 1,000-signup figure is his own minimum estimate. Comparison: complementary to his November 3 note and to the views-versus-conversion evidence (Julia Pintar, Dawson Gibbs, Hector Serrano / Wispr), which he narrows by goal. One context-dependent difference: he ends a tutorial on a spoken comment-keyword CTA, while Jack Friks puts the CTA in the caption or pinned comment so videos don't look like ads. The proposed test and hashes are in `content/research/victor-guo-content-goals-provenance.json`; four shared scenarios check retrieval.

Shared decision scenarios live in the quality baseline and are checked on the website and host path. These checks establish source and image availability, not generated-answer quality. Run the marketing-knowledge tests, `knowledge:quality`, `knowledge:check` and `integrations:check` when changing this library. Pushes trigger the existing knowledge publication workflow, including the image assets.

Ayo O's November 3, 2026 TikTok reverse-engineering video is part of the shared library. Its full 89-second narration was transcribed and read, with sampled on-screen panels inspected. The note covers reported recommendation scores, device context and attention recovery, and keeps the unsent-message personalization claim distinct from what the displayed interface establishes. The underlying app behavior was not independently reproduced. Three shared decision scenarios check retrieval and preserve those evidence limits; no source video or presenter images are republished.

[Kyler’s October 25, 2026 Instagram reel](https://www.instagram.com/reel/De5tC9Et8Ml/) (@kylerbuildsios) is filed as shared general knowledge for organic app videos, covering problem-first scripts, app placement and soft calls to action. Its burned-in captions and on-screen labels were read across all 52 seconds in Chrome; the audio was not separately transcribed. It complements Jack Friks, David Attias and George Lampropoulos on keeping calls to action out of the video. There is a context-dependent difference with App Mafia’s viral-design lesson and Short Form Savages about whether viewers must be able to identify the app. The note proposes a test of on-screen name visibility measured by installs per 1,000 views. Two shared decision scenarios check retrieval; the reel supplies no measured outcomes.

[Hector Serrano’s Lenny’s Podcast interview](https://www.lennysnewsletter.com/p/how-a-19-year-old-intern-built-the) (November 1, 2026; @hectorserrranoo, Head of Content at Wispr Flow) is filed as “shared general knowledge / paid UGC / creator programs”, not as a mentor. Seven notes have IDs beginning `hector-serrano-`. They cover:

- Wispr’s move from an organic CPM UGC group to a paid creator roster run through Trybe.
- Pay as a share of ad spend, with a quota-based retainer floor and seven-day payouts.
- Recruiting the first five creators by hand.
- Minimal briefs and creative diversity on Meta.
- Matching creators to each buyer, including technical B2B audiences.
- Community, the creative lead and media buyer, and AI in final creative.

Two Wispr Flow product cases record the stopped organic program and the paid roster. The full public RSS audio was transcribed locally and read. The paywalled transcript, the YouTube video and Hector’s X posts were not reviewed, and there were no visuals to save. Every program figure is Hector’s own and unaudited. The founder-led content and YouTube sections were left out as outside the UGC scope.

No direct conflict was found. On pay, recruiting, creator fit and the drawbacks of organic CPM programs, the interview complements Julia Pintar, Nick Lawton, Matt Epstein and Dawson Gibbs. Briefs depend on context: Hector gives vetted product-user creators minimal briefs for paid ads, while Julia’s five-part brief and Jay Raavi favor direction for creators without product context. The proposed test splits new creators into a briefed group and an open group, judged on cost per payer. The comparison is in `content/research/hector-serrano-lenny-provenance.json`.

The [AppMagic 10-Years Anniversary Report](https://appmagic.rocks/research/10years-industry-report) (published November 2, 2026) is filed as shared general knowledge for app market context, under IDs beginning with `appmagic-decade-2026-`. The report unlocks after a short quiz; the quiz was completed with arbitrary answers and its eleven answer explanations were read. The unlock form then asked for contact details. Nothing was submitted, and the same PDF was taken from the public file URL that the quiz page references. All 78 pages were read and inspected. Seven notes cover non-game apps overtaking games, AI assistants (ChatGPT, Gemini) in the charts, and dating, streaming, learning and social leaders. The remaining notes cover platform shifts (ATT, Google Play third-party stores and D2C), entering crowded game genres, hybridcasual and comebacks, and Steam friendslop. Nine charts are stored under `public/research/appmagic-decade-2026/`: five complete pages and four original quiz images, all uncropped. Hashes and the comparison verdict are recorded in `content/research/appmagic-decade-2026-provenance.json`. All figures are AppMagic estimates of app store purchases as of October 2026. Before this report, the library held no decade-level store data. As Dave requested, only additions that do not conflict with the library were filed. AppMagic’s claim that Homescapes’ misleading distress ads still work was excluded because it conflicts with the library’s guidance against deceptive marketing.

## Jam's OpenAEO: getting recommended by AI assistants (1 December 2026)

Filed as “shared general knowledge / AI search (AEO) / getting an app or product recommended by ChatGPT, Gemini, Perplexity, Copilot, Claude and Google AI”. The source is Jam's ([@spreadjam](https://x.com/spreadjam)) [launch post](https://x.com/spreadjam/status/2127504549909078019) of November 30, 2026, the [backlog post](https://x.com/spreadjam/status/2126441489412808894) it quotes (November 27), and the MIT-licensed [OpenAEO repository](https://github.com/wespreadjam/openaeo). The repository was read at commit 7a580e6: its method, the main playbooks and the named case studies, all in full. The skill was not run.

Seven `verified` shared notes have IDs beginning `openaeo-jam-`:

- Building and asking the buyer question set.
- Category words versus the user's own job words (Pikkit, Faithful Kids, VoiceOS).
- Mention, recommendation and citation scoring, the noise floor and AI referral tracking.
- The 29-company findings checklist and fixing your own wrong facts first (Pikkit).
- Site readiness: AI crawlers per host, Google-Extended and Gemini, JavaScript-only prices, and llms.txt cited in about 0.2% of answers.
- Third-party lists and comparison pages, including self-ranked lists losing ground.
- Buyer-question answer pages, and every rerun Jam has recorded.

Two product cases were added: Pikkit (fact cleanup, about 27.6% to 29.0% visibility nine days later) and Faithful Kids (its comparison pages and missing pricing page). No visuals were saved: the promo video shows a made-up demo company, and the source's tables are text.

Jam sells AEO tracking. Its figures come from its own audits, one snapshot per engine per question, and are not audited. No direct conflict was found:

- **Complementary:** Rob Hoffman, Ilias Ism, Tibo Maker, Tally, GraceUp and Steven.
- **Context-dependent: Rob Hoffman's third-option pages.** He builds rival-versus-rival pages that add the seller as a third option. Jam measured that two-rival answers rarely name a third product. The proposed test is in `content/research/openaeo-jam-provenance.json`.
- **Context-dependent: llms.txt.** It is among Tally's tactics, while OpenAEO saw it rarely cited.

The course chapter “Get found on Google and in ChatGPT answers” was updated, and four shared scenarios check retrieval.

## Alex Hormozi: sales and marketing from the Acquisition.com channel (28 November 2026)

Filed as a mentor library, `content/founders/alex-hormozi/library.json`, under IDs beginning `alex-hormozi-acq-` (52 `verified` notes and one `curated` channel reference). Dave asked for a persona built only from the [Acquisition.com YouTube channel](https://www.youtube.com/@ACQofficial) and only from its sales and marketing videos. Of 346 long-form videos listed, the 96 with sales or marketing titles were read in full from the transcript panel (English automatic captions, about 19 hours). The channel mixes Alex Hormozi, Leila Hormozi and other partners without speaker labels: 52 videos with Alex as the speaker and a concrete decision became notes; 40 were left out for the speaker and 4 for the content. Each note starts with the video length and upload date, says when the recording is older than the upload, and ends with its limits.

Evidence limits: every figure is self-reported or an illustration; no frames or audio were inspected; a few short 2023 clips are attributed to him by the channel's title only; upload dates do not order his statements. No image was saved: captions only, and the videos are talking-head or whiteboard recordings whose boards were not seen. Comparison: no direct conflict on facts; context-dependent on payback windows (Alex Becker, Thomas Petit) and on sales calls (James Smith); compatible on cold against warm traffic (Alex Becker), the one-to-three ratio (Rob Hoffman) and content and creative volume (the organic mentors, Hamza Alsamraee); his pressure-close scripts conflict with Sauce's position, which stands. A trial-reminder test is proposed in his persona. Course: two passages added (paid step, retention step); the other notes stay out as call-based selling or service pricing.

## Vincent Alonzi: TrendTrack's playbook to $1M MRR (28 November 2026)

Filed as “shared general knowledge / SaaS marketing” in `content/research/marketing-knowledge.json`, under IDs beginning `vincent-alonzi-trendtrack-1m-mrr-` (seven `verified` notes). Dave shared the video as general marketing knowledge for SaaS; no persona was created. Source: the French podcast opensource, episode [Il génère 1 MILLION €/mois avec son SaaS : son Playbook COMPLET](https://www.youtube.com/watch?v=f8fcS6zTE9o) (20 November 2026, 2:03:20), with Vincent Alonzi, founder of the bootstrapped e-commerce research SaaS TrendTrack. Read in full from its automatic French captions; the audio was not listened to and speakers are told apart by question and answer. The picture was checked at the three screen shares.

- Channel focus: at about $300K MRR they deepened the channel that already worked (creators, “not even at 10%” of its potential) before adding others, then one specialist per channel with bonuses.
- The MCP move: an MCP server built in 3 days over a weekend, marketed the same week as “Claude + TrendTrack”, to borrow the assistant's awareness. No before-and-after figures.
- Creators and launches: reply fast, pay fairly, real use of the product; mainstream creators unprofitable, mid-size break even, micro-creators convert most; every feature release run like a product drop.
- SEO: about 100K of MRR a month from free tools, and why a high-churn tool needs a channel that keeps filling the funnel.
- Affiliates and budget: 20–30% commission; the dashboard shows $3,134,962 generated by 1,115 promoters; monthly envelopes per channel; double attribution; failed tests of about 20K each.
- Product: a Black Friday archive stored a year ahead, a three-speed roadmap, an idea channel, and “people who copy us work for us”.
- Learning: paid calls with founders ahead, and a dated file on bigger companies before each call.

Evidence limits: self-reported by one founder; the Stripe overview (MRR $1.08M, ARR $12.9M, November 2026) and the affiliate dashboard were shown on screen and are not audited; the title says euros while the dashboard is in dollars; no revenue split by channel; the first link under the video is the podcast's own TrendTrack affiliate link. The hiring and management half of the episode, the hosts' own statements and personal passages are not filed. Two images saved under `public/research/vincent-alonzi-trendtrack/` (the MRR and ARR cards, the four affiliate totals), both native 720p crops without webcams. Comparison: no direct conflict; complementary with Saurav, Nevo David, Growth Gems, Benny and the TrendTrack designer's note; context-dependent with Jon Yongfook (first customers, free tools), Nevo David (early influencer tests), Tibo (affiliate incrementality) and David Attias and Benny (copying). Course: one paragraph added to the referral sub-chapter of the organic step (affiliates are a different tool from user referrals); the other six notes stay out, with reasons in `content/research/vincent-alonzi-trendtrack-provenance.json`.

## Robin Dormion: viral formats for an app (28 November 2026)

Filed as “shared general knowledge / organic short-form video for apps and SaaS” in `content/research/marketing-knowledge.json`, under IDs beginning `robin-dormion-viral-formats-` (five `verified` notes). Dave shared the video as general app marketing knowledge; no persona was created. Source: Robin Dormion's French YouTube video [Comment Je Fais 400 Millions de Vues par Mois pour Mon App.](https://www.youtube.com/watch?v=wQnBj8u15Es) (25 October 2026, 29:08), read in full from its automatic French captions, with the picture sampled every 10 seconds. The automatic English captions of the dubbed track say 45 million views where the French and the screen say 455 million; the French is the record.

- Formats before volume: he says 455 million views in 30 days and €400,000 a month for his app Blow Up, 80% of the views from 10 creators; a strong format lets a new creator break through on video 2 to 4, so creators stay.
- A viral product first: simple and different (purple cow, the competitor's bad reviews), said in about five words, visual, with a controversy to ride. Worked on a fictional product.
- Format research in three layers: the competitor's videos over 90 days, the niche keyword, universal formats; copy only what worked at least 3 times above 100K views; about 2% likes per view reads organic.
- Product placement: the product as one step of a step-by-step method, as the answer to the problem raised, or at the top of a tier list.
- Upkeep: formats last for months; each week, look for hook variants of the best ones.

Evidence limits: self-reported views with no installs or payers; the same month is stated as 455 million, 478.6M and 400 million views; every search is shown in Gump, a paid tool he links first under the video (ownership not established); the product example is fictional and its Ogilvy attribution is unverified. One diagram saved (`public/research/robin-dormion-viral-formats/ultra-viral-formats-circle.webp`, the circle of ultra-viral formats): the slide is in French, so it was redrawn in English from the frame at 1:15, with the original labels and their translations recorded in the provenance file. Comparison: no direct conflict; complementary with Holly Frick, Jeremy Pitault, App Mafia, Kyler and Andrey; context-dependent with Holly Frick and Pitault (proof threshold), Jake Coppen and Victor Guo (fixed 100K versus the account's normal views), Daniel Kwon (format versus creator), Martin Wang (fidelity) and Jamil Rashid and Briar Cochran (format lifespan). Four proposed tests are in `content/research/robin-dormion-viral-formats-provenance.json`. Five shared scenarios check retrieval. Course: three paragraphs in the organic step (borrowing formats, creators, repeating a winner); the viral-product and placement notes stay out.

## Machina: open-source AI UGC skills (8 December 2026)

Filed as “shared general knowledge / UGC and AI UGC creative production / image prompts, hooks, scripts, proof and CTAs, spoken pacing, teardown and editing” in `content/research/marketing-knowledge.json`, under IDs beginning `machina-ugc-` (six `verified` notes). Dave shared the post as sauce “to enhance prompts”; no persona was created. Source: Machina's ([@EXM7777](https://x.com/EXM7777)) [X post of 7 December 2026](https://x.com/EXM7777/status/2130026585709576278) announcing the MIT-licensed repo [machina-exm/machinas-ugc-studio](https://github.com/machina-exm/machinas-ugc-studio), whose four agent skills (`ugc-teardown`, `ugc-ref-prompt`, `ugc-scriptwriter`, `ugc-montage`) were read in full as text at commit 833432c. No script was run and nothing was generated; the 14-second demo video was not used.

- Image prompts: one 1,200-1,800 character plain-prose paragraph that invents an original creator from 1-3 pins, with phone-camera imperfections and a ban list of “AI plastic” words; real products need the real photo.
- Hooks: 10 archetypes routed by awareness stage, a three-layer first 3 seconds, a 7-criterion /35 score (ship at 27+).
- Scripts: one causal spine, word budgets for 15, 30 and 45 seconds, 8 story archetypes, a 3 hooks × 1 body × 2 CTAs matrix with seam-safe bridges, one variable per round.
- Proof and CTAs: a receipt beside every claim, AI presenters never fake lived experience (app proof is a real screen recording), one objection, one first win plus one action.
- Spoken pacing: about 2.5 words a second, clip ceilings, no sentence across a clip cut, one voice reference, per-reference roles, a kill list of ad clichés.
- Teardown and montage: the teardown card fields and multi-ad merge; 3-4 word white outlined captions in the safe zone, pauses cut to a 0.12 s breath, voice at -14 LUFS.

Evidence limits: a practitioner's agent-skill playbook with no views, spend or conversion for any ad made with it; examples are DTC beauty, matcha and wearables; the repo promotes an AI video API with a referral link, left out of the notes. No image saved: the pipeline and architecture diagrams are tool and vendor maps, not evidence. Comparison: no direct conflict; complementary with Jonny UGC, Lorenzo Pravata, William Kast, Alexis Hedley and Idan Frenkel; context-dependent with Ernesto Lopez (3.6-4.6 words a second, near-zero pauses), Jeremy Pitault (app on screen by second 3 in organic videos) and Hector Serrano and Daniel Hangan (AI faces in final ads). Details and the proposed test are in `content/research/machina-ugc-studio-provenance.json`. Four shared scenarios check retrieval. Course: one paragraph in the organic step (formats that work, talking head and UGC) on AI presenters; the other four notes stay out, with reasons in the provenance file.

## Idan Frenkel: a winning ad from zero, live (7 December 2026)

Filed as “shared general knowledge / paid ads / creative strategy” in `content/research/marketing-knowledge.json`, under IDs beginning `idan-frenkel-` (four `verified` notes). Dave shared the post as sauce; no persona was created. Source: Idan Frenkel's ([@Idan_Frenkel8](https://x.com/Idan_Frenkel8)) [native X video](https://x.com/Idan_Frenkel8/status/2129284048635998702) (5 December 2026, 2:50:56), a live screen recording in which he researches the supplement brand Primal Queen in an ad-spy tool and writes an AI-animated ad script for it. The audio was transcribed in nine parts with ElevenLabs Scribe v2 and read in full; the picture was sampled.

The four notes cover: the research doc (fixed headings, the brand's own newest winners as the first source, customers' exact words, one angle per file); finding the mechanism in an "oracle" drama ad when testimonial winners carry none, and matching it to market sophistication; adapting a proven third-person "tried it for 30 days" goal-gradient script when the winning format cannot be animated; and hook variants, a hook that hides the product, and choosing a character without a stereotype.

Evidence limits: an unsolicited agency pitch by one strategist on one DTC supplement brand; no spend, CPA or ROAS for any ad, and the script was not shown running; the brand's health claims are its ad copy. No image saved: the screen shows third-party ads, his Google Doc and AI chats, with no chart or framework slide. Comparison: no direct conflict; complementary with Marcus Burke (research pools), Jamil Rashid and Derick Carneiro (mechanism), Pounds and Denis Kim (start from a proven format); context-dependent with Kyler and App Mafia on naming the app in the hook. The proposed test is in `content/research/idan-frenkel-winning-ad-from-zero-provenance.json`. Four shared scenarios check retrieval. Course: one paragraph in the paid step (creative testing, finding angles); the other three notes stay out, with reasons in the provenance file.

## TJ "Pounds": AI-animated story ads (28 November 2026)

Filed as “shared general knowledge / paid ads / AI-animated story ads” in `content/research/marketing-knowledge.json`, under IDs beginning `pounds-ai-animated-ads-` (four `verified` notes). Dave shared the video as paid-ads knowledge; no persona was created. Source: the Ads with Cami podcast [The Guy Behind Hollywood-Level AI Animated Ads | Ft. Pounds](https://www.youtube.com/watch?v=UuDSEt1HhI8) (25 November 2026, 1:03:22), read in full from its automatic English captions, with the picture sampled every 20 seconds.

- Camouflage: an ad should not look like an ad, which he says is why drama ads work; start from a format that already works and change a little; an ad does not need to look amazing to spend.
- Craft: story first (rise, fall, rise; a hero who makes the buyer's mistake), then named camera moves, one stated light source per location, and characters with a personality. He says learning cost him £1,000 and one generation about £10.
- Research: the buyer's real feed and comments, people around you, then YouTube and Reddit.
- Skill order: AI video generation last; storytelling, direct-response copy, research and editing first. Drama and animation ads will tire; song ads still scale at the host's agency.

Evidence limits: one practitioner on a podcast, ecommerce ads and not apps, no spend, ROAS or cost per customer for any ad; he sells ad editing and plans a course, the host runs an AI ad agency and the video is sponsored by an AI video tool. Names are spelled by ear in the captions; the book he credits is read as Breakthrough Advertising by inference. No image saved: a two-person podcast with no chart or slide. Comparison: no direct conflict; complementary with Growth Gems (lo-fi ads), Jeremy Pitault, Jamil Rashid, Daniel Kwon and Marcus Burke; context-dependent with Hector Serrano and Daniel Hangan (AI in the final ad) and Hamza Alsamraee (volume). Four proposed tests are in `content/research/pounds-ai-animated-ads-provenance.json`. Four shared scenarios check retrieval. Course: two paragraphs in the paid-ads step (creative testing); the skill-order note and the tool-specific craft rules stay out.

## Jeremy Pitault: 32 lessons from 1,633 app videos (28 November 2026)

Filed as “shared general knowledge / organic short-form video for apps” in `content/research/marketing-knowledge.json`, under IDs beginning `jeremy-pitault-1633-app-videos-` (six `verified` notes). Dave shared the video as general video-marketing knowledge and asked that no persona be created. Source: Jeremy Pitault's French YouTube video [J'ai analysé 1 633 vidéos d'apps et j'ai appris ça (32 leçons)](https://www.youtube.com/watch?v=45JR-FwfxcU) (19 November 2026, 26:16), read in full from its automatic captions, with the picture sampled every 10 seconds.

- What flops: videos that only present the app (14 of 15 under the account's usual views), founder face-cam presentations, polish, TV-commercial voiceovers, views without likes.
- Hooks: open on the viewer's problem; “why am I only discovering this now”; “my sister just showed me”.
- App placement: open on a wow feature, no need to name the app (about 15% of comments ask), call to action at the end, no app shown means no requests.
- Filming: of the 24 most viral, 16 on a real phone, 14 faceless, 16 with the app in close-up by second three, 21 with a sentence on frame one; half of the 75 most viewed TikToks under 18 seconds.
- Seven formats: input then output, guess the result, comparison, top 3 list, carousels, mascot, news.
- Variance: the same video at 963,300 and 5,400 views; remake, never repost; at least 10 posts per format; same music; copy faithfully.

Evidence limits: his own unpublished sample; views only (he says downloads are unknown); paired examples are not controlled; he sells coaching. Some app names come from automatic captions and are described by category. No visual on the notes; 85 video previews cut from the video's comparisons are saved (labels and counts are redrawn in English by the page) under `public/research/jeremy-pitault-1633-app-videos/` for the `/no-views` page only, at Dave's request, with hashes in the provenance file. Comparison: no direct conflict; complementary with Kyler, Daniel Hangan, Eglitis, Jake Coppen and Instagram's originality rules; context-dependent with App Mafia (app name visible), Martin Wang (copy the reason, not the surface), Briar Cochran (spacing and volume) and Eglitis (re-edits). Two proposed tests are in `content/research/jeremy-pitault-1633-app-videos-provenance.json`. Six shared scenarios check retrieval. Course: three paragraphs in the organic step. Public page: `/no-views`.

## Jamil Rashid: DTC creative systems (24 November 2026)

Filed as “shared general knowledge / paid ads / DTC ecommerce creative systems” in `content/research/marketing-knowledge.json`, under IDs beginning `jamil-rashid-` (five `verified` notes). Dave asked to attribute this to Jamil Rashid ([@jamilrashidd](https://x.com/jamilrashidd)) without creating a persona. Sources: his [November 17 post](https://x.com/jamilrashidd/status/2122698656700588133) on what Resilia does differently, read in full, and the 18:38 Miro-board video in his [November 22 post](https://x.com/jamilrashidd/status/2124537956710949194), transcribed locally and read in full, with every board section inspected.

- Resilia scaling: 500+ ads a week, format innovation, A+ talent, YouTube repurposing of Meta winners (a $3M YouTube ad), AOV and offers.
- Hero unique mechanism: one root cause the product fixes, spun into 10 to 20 angles with proof, instead of testing new mechanisms.
- Creative team and pipeline: lead strategist, about 3 editors per strategist, lead editor for quality and AI tools, ops, a ClickUp pipeline and daily updates.
- Format fatigue: format works, everyone copies, results fade, find the next (skeletons and cartoon doctors, Pixar-style song ads, AI avatars, long Pixar story ads, now drama ads), with niche and avatar fit.
- Research engine: an ad-spy explore feed for newly scaling brands and formats, organic posts as the source of ad concepts, and his three actions for the week.

Three board diagrams are saved under `public/research/jamil-rashid-creative-system/` (webcam and toolbars outside the crops). Scope: DTC ecommerce and telehealth. The creative method transfers to apps; AOV and offers map only loosely to plan mix, pricing and paywall offers, and volume and team size must be scaled to an app budget. Every figure is self-reported, and the video promotes his agency (pitch excluded).

Comparison: no direct conflict. Complementary to Derick Carneiro's mechanism ladder, Felix Boudreau's angle × format grid, Marco Lange's warning about one-concept testing, App Mafia and Hector Serrano on fatigue, and Ashley Black on video for Google. Context-dependent: volume against Matej Lancaric's budget table, and organic-to-paid against Zach Yadegari. Proposed test, hashes and exclusions are in `content/research/jamil-rashid-creative-system-provenance.json`. Five shared scenarios check retrieval.

## Adapty: Apple Ads for subscription apps 2026 (21 November 2026)

Filed as “shared general knowledge / paid acquisition / Apple Ads benchmarks by channel, country, niche, custom product page and paywall” in `content/research/marketing-knowledge.json`, under IDs beginning `adapty-apple-ads-2026-` (eight notes). Source: Adapty’s [Apple Ads for subscription apps 2026](https://adapty.io/apple-ads-for-subscription-apps/) report ([PDF](https://uploads.adapty.io/apple_ads_for_subscription_apps_2026.pdf), 40 pages, 2025 data from 8,000+ apps running Apple Ads through Adapty’s Apple Ads Manager, 90 countries, 59 niches). All 40 pages were read; 21 chart pages are saved as complete lossless WebP renders under `public/research/adapty-apple-ads-2026/`.

- Channel quality: Apple Ads installs reach trial at 3.66% vs 1.45% and paid at 1.92% vs 0.91% for other paid channels; country and US category rates.
- Countries: paying subscribers per $1,000, cost per paying subscriber, year-1 LTV, CPT, CPA, tap-through and conversion, and the four market quadrants. Quotes from Ivan Sparrow (one campaign per country, Tier 2-3 focus).
- Niches: CPT, CPA, tap-through and conversion across 59 niches, with Kevser Imirogullari (FlipaClip) on head-term costs reflecting competitors’ LTV.
- Custom product pages (+12.1% tap-through, +9.6% conversion) with Nicole Weiss (Brass Finch) on matching the paywall, and keyword-matched paywalls (+41.5% trial starts, +24.2% trial-to-paid, ROAS +82.5% at day 92).

Evidence limits: vendor report promoting Adapty’s own tools; observational, unaudited 2025 medians; five internal inconsistencies and a ppc.land misreading are listed in `content/research/adapty-apple-ads-2026-provenance.json`. Comparison: complementary with Thomas Petit’s Apple Ads library (one campaign per country, unit economics by country, storefront caveat) and AppsFlyer’s 2026 index; a measurement-method difference on custom product pages (Thomas compares CPPs with each other or before and after, never with the default page). Proposed tests are in the provenance file. Eight shared scenarios check retrieval.

## Adapty: The Google Search playbook for iOS apps, and the Adapty Ads persona (23 November 2026)

Filed as “shared general knowledge / paid acquisition / Google Search campaigns for iOS subscription apps” in `content/research/marketing-knowledge.json`, under IDs beginning `adapty-google-search-2026-` (seven notes). Source: Adapty’s [Google Search playbook for iOS apps](https://adapty.io/google-playbook/) ([PDF](https://adapty.io/google-playbook/google-search-playbook-ios-apps.pdf), 33 pages, 2026 edition, published November 23, 2026). All 33 pages were read. Fourteen figures are saved as lossless WebP crops under `public/research/adapty-google-search-2026/`.

- Why Search next to App Campaigns: keyword-level subscriber economics, brand inflation, marginal versus average CPA.
- Straight to the App Store: no iOS-only targeting, final URL versus tracking template, click IDs, setup in Adapty Attribution.
- The bidding event: one primary event that is fast, frequent and meaningful; latency and double counting.
- Structure and keywords: brand versus non-brand, campaigns by intent, exact and phrase first, negatives, ad copy and custom product pages.
- Bidding: Maximize clicks to Target CPA and Target ROAS, Google’s 2026 changes, the trial-value worksheet.
- Qualified Trials and Revenue Override (Adapty features).
- Keyword-level ROAS, the diagnosis grid, scaling and monitoring.

Evidence limits: a vendor how-to for Adapty Attribution with no sample and no benchmarks; every chart is marked illustrative or is a worked example, and every saved image is labeled `illustrative` or `conceptual`, never `observed`. Google’s help page confirms the June 2026 relabeling of Target CPA and Target ROAS; the August 17 delivery change is Adapty’s account and was not verified. Notes and images are gated to Google Ads and Search campaign phrases, so they stay out of SEO, Apple Ads and Meta questions.

Comparison: complementary with Lucas Moscon’s enhanced app campaigns, Max Crakanthorp’s Google Ads decisions, Thomas Petit and Marcus Burke on qualified trials. Three context-dependent differences are kept side by side: the final URL (App Store listing with a separate tracking template versus a redirecting tracking link), what to launch first (Adapty treats brand as demand you may already own; Moscon starts with brand defense) and volume (Adapty refuses a mechanical “30 or 50 conversions”; others plan on about 10 events a day). The same vendor’s November 22 sales deck gives a 24-hour qualified-trial default; this later playbook says to pick a 1 to 24 hour window from the app’s own data. Proposed tests are in `content/research/adapty-google-search-2026-provenance.json`. Seven shared scenarios check retrieval.

Persona: at Dave’s request the **Adapty Meta Ads** persona is now **Adapty Ads**. Only the display name changed; the slug stays `adapty-meta-ads`, so links, saved chats, benchmark pages and course citations keep working. Its library (`content/founders/adapty-meta-ads/library.json`) holds the same seven texts under IDs beginning `adapty-google-playbook-`, with a methodology paragraph, three sourced decision principles and three decision scenarios. The persona must never present the playbook’s example figures as benchmarks or carry Meta medians over to Google campaigns. Later the same day, also at Dave’s request, the persona received Adapty’s Apple Ads for subscription apps 2026 report: the eight shared texts under IDs beginning `adapty-apple-ads-report-`, a methodology paragraph listing the report’s unreconciled figures, three decision principles and three scenarios. The shared `adapty-apple-ads-2026-` notes and their chart pages are unchanged, and the course already teaches them in the Apple Ads chapter, so no course change was needed. Apple Ads (2025) and Meta (Q3 2026) figures are never merged into one funnel.

Course: the paid step’s “Scaling budgets and adding networks” chapter gains a “Google Search for an iOS app” sub-chapter with one figure and one quiz question, and “Feed the algorithm enough signal” gains one sentence on choosing the qualified-trial window.

## TikTok Spark Ads: Carl (Open Book) and Will on X (21 November 2026)

Filed as “shared general knowledge / paid acquisition / TikTok Spark Ads, first TikTok campaign, testing and scaling campaigns” in `content/research/marketing-knowledge.json`, under IDs beginning `carl-open-book-` (three notes) and `will-bakerships-` (one note). Dave asked for the Spark Ads advice of Carl ([@carlmonkft](https://x.com/carlmonkft), “Open Book” on X) and of “Will Elfe”, identified as Will ([@willbakerships](https://x.com/willbakerships), elf avatar, followed by Dave with post notifications on). Grok in Dave’s Chrome found the posts; every claim was then read on the original X posts. Grok text is not quoted.

- Carl’s [June 20 guide](https://x.com/carlmonkft/status/2068370936449949707): a first TikTok campaign with Spark codes, $50 a day, 6 ads, kill and scale rules. Its comment seeding and fake praise from alt accounts are deceptive engagement and are never coached.
- Carl’s [August 10 post](https://x.com/carlmonkft/status/2086868410864906454): why Spark Ads beat native ads, how to get the code; the TikTok ad-authorization screen is saved under `public/research/spark-ads-x-2026/`.
- Carl’s September 2026 posts ([Sep 14](https://x.com/carlmonkft/status/2099368646589980852), [Sep 25](https://x.com/carlmonkft/status/2103429573098492004), [Sep 27](https://x.com/carlmonkft/status/2104121837101908161)): Spark Ads on viral UGC flopped, ads cut to $30 a day, UGC first. These are his current position and qualify the June guide (recency rule).
- Will’s [October 26 process](https://x.com/willbakerships/status/2114605768024772926): testing and scaling campaigns on Meta or TikTok, plus a Starter Story quote from August 16; his concept chart is saved beside Carl’s screenshot.

Comparison: complementary with the TikTok France representative (Growth Gems), Mau Baron’s Spark Ads system, David Attias’s Ads Manager advice and the creator-rights notes. Context-dependent: which videos to spark (Mau sparks every video, Carl saw viral videos flop, David promotes above-average videos; Dave ranks Mau’s experience above David’s heuristic) and how fast to scale (Carl 20% a day, Will 20% every three days, Mau 15-20% a week). Proposed tests, hashes and exclusions are in `content/research/spark-ads-x-2026-11-21-provenance.json`. Four shared scenarios check retrieval; DeepSeek answer check 4/4 on November 21, 2026.

## Derick Carneiro: how to write cold-traffic ads (19 November 2026)

Filed as “shared general knowledge / ads / cold-traffic ad copy and creative strategy” in `content/research/marketing-knowledge.json`, under IDs beginning `derick-carneiro-cold-ads-`. Source: Derick Carneiro's X Article [how I write ads that make strangers buy](https://x.com/DerickCarneiro_/status/2123414633935520052) (published November 19, 2026). The whole article and the linked final ad copy were read. The produced video and the two GetHookd reference ads were not watched. Five `verified` notes:
- the four sales (content, hope, value, impulse) and 17 elements;
- premises, then market, segment and avatar, copied from winning ads, with research time spent on behaviour;
- the mechanism ladder (point of contact, problem, function, solution, conditions, USP);
- topic, format, concept and hooks, plus his rule that the brief decides what is said and the reference ad decides order and rhythm (including when AI writes);
- the value and close stage, plus a conservative / moderate / aggressive risk mix per batch.

Evidence limits: the framework comes from ecommerce supplements, his results are self-reported, and the worked example has no results. Excluded under Dave's non-conflicting-only rule:
- the example's sexualised video-game character, which is third-party IP and conflicts with the original-or-licensed-assets guidance;
- its unverified health claims and fear lines, which conflict with the deceptive-marketing guidance (same basis as the AppMagic exclusion).

His "stock is almost gone" close is filed only as "urgency only when true". No images saved: the four inline images are header art, a product photo and the excluded character render.

Comparison: no direct conflict. Partial duplicate of Tuan Le's reference beat sheet. Complementary to Daniel Kwon's story-market fit, Joseph Choi's creative pyramid, Growth Gems' iteration-versus-new-concepts split and Yasmin Saira's enemy. Context-dependent:
- Product reveal: mechanism-first for cold, skeptical audiences versus demo-first launches (top-100 X launches, Short Form Savages).
- Money-back guarantees: these fit app-to-web funnels only, since stores control refunds (Daphne Tideman).
- Urgency frequency on holiday paywalls is not evidence that urgency converts.

The proposed indirect-versus-direct test is in `content/research/derick-carneiro-cold-ads-provenance.json`. Five shared scenarios check retrieval.

## Instagram Trial Reels playbook (19 November 2026)

Filed at Dave's request as “shared general knowledge / organic short-form video / Instagram Trial Reels: what counts as a new video, spacing and judging” in `content/research/marketing-knowledge.json`, three notes beginning `instagram-trial-reels-`. Dave had just made three Trial Reel versions of one video, and the research was done with Grok Expert on X in his Chrome on November 19, 2026.

- `instagram-trial-reels-help-2026-11-19` (`verified`, official only): Instagram's [Help page on trial reels](https://help.instagram.com/1013292530224018), read in full in Chrome: make a new reel, since a trial “may get limited reach if Instagram detects that you’ve previously shared the same content”; trials are ranked independently and don't affect standard reels; insights within 24 hours; 200 followers for professional accounts, 1,000 for personal. Adds Adam Mosseri's November 17, 2026 Silicon Valley Girl remark (from his mentor library) that trials aren't an A/B testing tool and text-overlay variants read as the same video.
- `instagram-trial-reels-new-video-creator-reports-2026-11` (`curated`, creator reports): text-, music-, mirror-, speed- and font-only changes get flagged; what passes is a genuinely different first 3–10 seconds (new spoken hook and new first shot), a structural re-cut, and one or two extras (grade, punch-in, music, caption style, own cover, fresh export). Don't mirror text-heavy videos; don't post a version that shows the similar-content warning. The [FavStash post](https://www.favstash.app/blog/how-to-post-trial-reels) (November 3, 2026) was read in full; WKND Agency, @LyVietVu, @milos_vfx, @itsbongoo and Plumefy come from the Grok summary.
- `instagram-trial-reels-spacing-judging-2026-11` (`curated`, creator and tool data): one trial a day at the same hour, auto-share off; TrialPilot's 720 trials reached about 77%, 94% and 99% of 72-hour views by 12, 24 and 48 hours, so look at 24 hours and decide at 48, then share the winner with the trial's own button, never by re-uploading; posting time barely matters for trials (TrialPilot, 1,810 trials); a cover per trial. The [Fliki post](https://fliki.ai/blog/trial-reels-instagram) (September 29, 2026) was read in full; Hookstudio and TrialPilot were not found on the open web and stay unverified.

No visuals saved: the Help page has none and the blogs carry only vendor artwork. Comparison: no conflict with Instagram's own statements; the official 2024 Trial Reels note is reused. Under the recency rule its Sauce synthesis (“change one thing per trial”) was rewritten, because Mosseri and the creator reports say one-element changes read as the same video, and its eligibility limit now records the Help page's 200-follower threshold. Context-dependent: no official daily limit (creators report about five a day as safe, while Hookstudio and Fliki advise one). The proposed three-variant test and the source list are in `content/research/instagram-trial-reels-playbook-2026-11-provenance.json`. Five shared scenarios check retrieval.

## Airbridge: ad dashboards versus MMP attribution (19 November 2026)

Filed as “shared general knowledge / attribution and measurement / ad-platform dashboards versus independent (MMP) attribution of in-app trials and subscriptions” in `content/research/marketing-knowledge.json`, under IDs beginning `airbridge-ad-truth-`. The source is Airbridge’s (AB180) undated vendor product page [See what your ads bring into your app](https://www.airbridge.io/en/usp/ad-truth), checked November 19, 2026. Dave reached it through a Facebook ad, and only the clean URL is stored. The whole page was read. It cites no report or study.

Two `verified` notes:
- The cheapest cost per install can bring the fewest subscribers. The page illustrates this with invented “Example data”. Sauce’s arithmetic on that example gives about $356, $112 and $56 per subscriber at roughly $2.1K of spend per ad.
- One deduplicated report across Meta, Google, TikTok and Apple Ads, with each install credited to one campaign. The page also lists the SDK setup (“about an hour”, or through Airbridge MCP) and the price: from $40 a month for 500,000 data points, $0.0001 per extra point, and a 30-day trial treated as promotional.

The limits mark everything as vendor claims. Crediting each install to one campaign is not incrementality, and the page does not say how it handles iOS users who decline tracking. One illustrative visual is saved.

Comparison: this source was not imported before. No direct conflict was found. It complements Marcus Burke’s cost-per-trial versus cost-per-payer example, Adapty’s Meta payer medians, Thomas Petit (via Growth Gems) on optimizing beyond trial start, and Hannah Parvaz on platforms over-claiming conversions. It is context-dependent against Gessica Bicego, who rejects any single source as complete truth. Against Adapty State of Meta Ads 2026, Airbridge's example is plausible but exaggerated: the founder story ad is close to Adapty's median cost per payer ($64.93), while the discount ad is far beyond its 75th percentile. Adapty's real data agrees that the cheapest trials are not the cheapest payers. It adds two caveats Airbridge leaves out: its cheapest-CPM apps also had the cheapest payers, and Android installs are cheaper than iOS. The proposed four-week three-source ranking test and the full comparison are in `content/research/airbridge-ad-truth-provenance.json`. Five shared scenarios check retrieval.

## Adapty paywall-compliance skill (25 November 2026)

Filed as a new analyst, Adapty Paywall Compliance (`content/founders/adapty-paywall-compliance/`), and as “shared general knowledge / paywall and onboarding compliance / store review rules, rejection shapes and subscription consumer law” in `content/research/marketing-knowledge.json` under IDs beginning `adapty-paywall-compliance-2026-`. Source: Adapty's MIT-licensed [paywall-compliance skill](https://github.com/adaptyteam/adapty-skills/tree/main/plugin/skills/paywall-compliance) (`adaptyteam/adapty-skills`, revision cb9cdde, 25 November 2026). Scope: App Store and Google Play review of paywalls, onboarding and purchase screens, plus what US, UK and EU regulators act on when a subscription is sold. It is a paywall vendor's reading: its rejection evidence is two customer notices (the early-2026 trial-toggle wave and a June 2026 notice under 3.1.2(c)) retold by Adapty, policy text and forum reports from 2023 to 2026.

Coverage: the skill file and its seven reference files were read in full; the two checker scripts were not run. The persona library has 28 verified notes, each anchored to a line of the skill at the pinned revision. No visual was saved: the skill has no chart or image. The consumer-law rows credit paywall-council (MIT) and the app-level rows credit Mirza Iqbal's App Store Compliance Playbook (CC BY 4.0).

Comparison: not imported before; no direct conflict with another author. Complementary with the App Review Guidelines, Burak's termination list, David Attias on secondary paywalls, Adam Lyttle's review tips and SubHub's FTC episode (both via The Mobile Takeaway). One internal difference in the skill is kept with both positions: its rule table requires a way out of a paywall while its evidence notes found no rejection for a hard paywall. Three context-dependent differences are kept with next steps: Jake Mor calls trial toggles banned where the skill calls them a risk; Alex Slater's abandoned-checkout discount against the skill's exit-offer risk (with Anada Lakra's refund result); and Burak's resetting countdowns against the skill finding no store rejection for countdown timers. Details are in `content/research/adapty-paywall-compliance-provenance.json`.

Course: three sub-chapters updated. Step 6, “Make the bill impossible to misread” (required Restore, Terms and Privacy links; billed amount the largest price) and “Explain the trial, and keep its promises” (the toggle as a risk next to Jake Mor's “banned”); step 5, “Ask at the moment it helps” (one button worded Continue before an iOS permission prompt). The consumer-law note stays out of the course: it is not legal advice and its rows depend on where an app sells and who bills.

## Adapty State of Onboarding 2026 (19 November 2026)

Filed as a new report analyst, the Adapty Onboarding Roaster (`content/founders/adapty-onboarding/`), and as “shared general knowledge / onboarding / completion, length, personalization and testing benchmarks” in `content/research/marketing-knowledge.json` under IDs beginning `adapty-onboarding-2026-`. Source: Adapty's MIT-licensed [State of Onboarding 2026 skill](https://github.com/vkharlan-adapt/state-of-onboarding-2026-skill) (revision 01809767, 13 November 2026) and the [published report](https://adapty.io/state-of-onboarding/) (16 November 2026). App Store only, onboarding flows built with Adapty, November 2025 to October 2026, 5 regions and 7 categories; Chapter 3 is ScreensDesign's top-50 US app library (design patterns, not conversion).

Coverage: the skill was read in full, and the report page text was compared number by number with it; every report figure is in the skill except prices in demo mockups. The skill's link to `/state-of-onboarding-2026/` returns 404, so notes cite the landing page and report section anchors. The persona library has 23 verified notes, one per finding. No visual was saved: the charts render behind Adapty's sign-up gate, which was not bypassed, and the page's raster images are decorative teasers.

Comparison: no direct conflict. Complementary with the State of Paywalls roaster, Marcus Burke (ad-to-onboarding fit), Mau Baron (screen-level analytics), Vahe Baghdasaryan and Hannah Parvaz (answers on the paywall), David Attias (relevance over length), Alex Vech (minimal onboarding for tools) and Daphne Tideman via Growth Gems (completion as a vanity metric). Two context-dependent differences are kept with proposed tests: short versus long flows (Adapty's cross-app medians against Gabriel A.'s single-app test and Jack Friks's three-step view) and sign-up during onboarding (48% of top apps against Lino Leighton's account-after-purchase claim). Details are in `content/research/adapty-onboarding-provenance.json`.

## The Mobile Takeaway: daily issues (automatic since November 14, 2026)

Every weekday issue of [The Mobile Takeaway](https://themobiletakeaway.com/archive) is filed automatically in `content/research/mobile-takeaway-daily.json`, which is loaded into the shared marketing knowledge. The labels are “shared general knowledge / app podcasts and interviews”, plus “app industry news / platform, monetization, business”. The backfill covers all 67 public issues from August 13 to November 13, 2026. Notes are `curated`: they are the newsletter’s summaries, credited to the original channel or publisher, with links to the original video, episode or article. Sauce did not watch, hear or read those originals, so every figure is an unaudited claim. Short news items are only offered for questions about recent developments, newest relevant first, and keep their issue date. Each answer can add at most one podcast summary, and only after the reviewed research.

These automatic notes are not compared one by one against the rest of the library, unlike the knowledge master prompt’s manual additions. Treat a disagreement with a reviewed note as an open question; the reviewed note keeps its weight. To promote an item to reviewed evidence, read or watch the original and file it with the master prompt. The October 28 persona snapshot (`mobile-takeaway.json`) is separate and unchanged.

## Top 100 X launch videos of 2026 (18 November 2026)

Filed as “shared general knowledge / launch marketing / X launch videos” in `content/research/marketing-knowledge.json`, under IDs beginning `x-launch-top100-2026-`, credited to Ayman ([@aymanpakkada](https://x.com/aymanpakkada/status/2122795159058513973)), whose ranking (views on 17 November 2026, video launches only, max two per company) is the source. Eight notes: paid reach and like rate, length and silent demos, credential and contrarian openers, the video as proof, voice-clone launches, comedy skits, developer launches with one command, and launch post copy.

Coverage: all 100 posts from his Notion list were fetched with their text, views, likes and length; the 59 with speech were transcribed locally (faster-whisper) and read. Videos were not watched frame by frame or stored. No visual saved: the tier list is a grid of other people's video thumbnails. Every link and number is in `content/research/x-launch-top100-2026-provenance.json`.

Comparison: no direct conflict. Complementary with Andrey (Skale)'s storyboard note and Matt Epstein's hook and earned-attention guidance. Two context-dependent differences are recorded with proposed tests: silent UI demos from known brands versus “the problem before the product” for unknown founders, and Blue Phone naming the iPhone versus Andrey's rule against attacking a big competitor by name. Eight shared quality scenarios; DeepSeek screen 8/8.

## App monetization revenue-ladder benchmark 2026, publisher withheld (24 November 2026)

Filed as “shared general knowledge / subscription monetization / revenue-tier ladder: per-install economics, prices, trials, checkout, testing, paywall structure, web checkout, cancel-screen winback” in `content/research/marketing-knowledge.json`, under IDs beginning `monetization-ladder-2026-` (nine `verified` notes). At Dave’s request (24 November 2026) the report’s publisher is never named: the notes carry `publisherWithheld: true`, `attribution: background` and a `withheld:<id>` URL. The original URL, author, talk context, the page’s internal inconsistencies, per-note comparison verdicts and proposed tests are only in `content/research/monetization-ladder-2026-provenance.json`; never copy them into a served or prompted file. The withholding is specific to this batch: the Jake Mor persona and Growth Gems credits are unchanged.

Coverage: the full article (a written version of an October 2026 conference talk; platform data, 9,770 revenue-earning apps, 1.25B installs, 12 months) was read in full on 24 November 2026; the embedded talk video was not watched. No image saved: the slides carry the publisher’s branding, which the library may not strip. The notes slice monetization by monthly-revenue tier ($500 → $10K → $100K → $500K → $1M+): tier distribution and median climb times, net proceeds per install and the Android/iOS gap, US price medians, trial length and paid intro offers, payment-sheet abandonment and abandon offers, test cadence and win-rate base rates, hard-paywall share and multi-page/personalized paywalls, web checkout head-to-heads, and Apple cancel-screen save rates with lapsed-subscriber return rates.

Comparison: complementary with the Adapty Subscriptions pack (category/country/plan slices vs revenue-tier slices) and the withheld subscription-playbook benchmarks; the trial-length direction agrees (longer beats 3-day). Two positions are preserved with proposed tests: web checkout (+19% per paywall viewer measured head-to-head, versus 65–120% whole-funnel developer anecdotes in the Adapty pack, with a Small Business Program exclusion) and hard paywalls (per-install proceeds parity here versus higher trial starts and retention in the Adapty pack). The cancel-screen save rates sit beside the larger 22M-message dataset (17% median, offers rarely accepted) as a second, early dataset whose direction agrees: copy beats offers. Design-your-trial updates the same speaker’s earlier podcast remark with dated figures under the recency rule. Nine shared quality scenarios check retrieval.

## Subscription-app growth blog, publisher withheld (18 November 2026)

Filed as “shared general knowledge / subscription app growth / trials, paywalls, retention, pricing, paid UA, launches” in `content/research/marketing-knowledge.json`, under IDs beginning `subscription-playbook-`. At Dave’s request the blog’s publisher is never named: the 24 notes carry `publisherWithheld: true`, `attribution: background` and a `withheld:<id>` URL, and the chat rule in `MARKETING_EVIDENCE_RULES` forbids naming, guessing or linking the publisher, even on request. Original URLs, the comparison verdicts, the skipped posts and proposed tests are only in `content/research/subscription-playbook-2026-11-18-provenance.json`; never copy them into a served or prompted file. Named guest authors (Daphne Tideman, Hannah Parvaz, David Vargas, Lucas Moscon, Ekaterina Gamsriegler, Olha Yohansen, Alice Muir-Kocourková) and podcast guests stay in the author field.

Coverage: every growth post from 10 September to 17 November 2026 was read in full, plus an October 2026 conference recap. Topics: trial-length and holiday-offer benchmarks, Apple Retention Messaging benchmarks and setup, money-back guarantees, usage churn, paywall placement and onboarding, post-subscription lifecycle, growth stalls, measurement, when to kill a paid channel, Google enhanced app campaigns, competing with AI chat, physical products, Apple’s October 2026 EU terms, and founder interviews (Flo, Praktika, Touch Grass, Box Box, Babbel, Burner, Tolan, Ravi Mehta). Duplicates were reused rather than refiled (BoldVoice, Celebs, WeWard). No images were saved: every chart carries the publisher’s credit line, which the library may not strip.

Comparison: no direct conflict. Two context-dependent differences are recorded with proposed tests: money-back guarantees (consultant: park before product-market fit) versus David Attias’s early-stage hard paywall with a visible refund promise, and long confidence-building onboarding (Sesame, Olha Yohansen) versus Jack Friks’s three-step flow. Twenty-four shared quality scenarios check retrieval.

Same day, Dave extended the rule to the whole library: every RevenueCat-sourced record keeps its credits and links on disk, but chat, voice and MCP see them through `src/lib/publisher-filter.ts` (links become `withheld:` stand-ins, credits and the report name become neutral wording), and the prompt says never to name it. Two yanme chart files were renamed from `revenuecat-*.webp` to `dashboard-*.webp`.

## Thomas Petit on X: shared ads knowledge (17 November 2026)

At Dave's request, Thomas Petit's ([@Thomasbcn](https://x.com/Thomasbcn)) X posts are filed as “shared general knowledge / marketing and ads” in `content/research/marketing-knowledge.json`, under IDs beginning `thomas-petit-x-`. His Apple Ads mentor persona is unchanged. His original posts from September 1 to November 17, 2026 were listed in Chrome, and the 94 that matched app growth and ads were read in full through the FxTwitter mirror. Nine notes are labeled `verified`, each with his post URL:
- Matej Lancaric's creative volume by budget, with AppsFlyer's spend concentration.
- His App Journey Matrix (app campaigns, web flow, redirect).
- Meta CPM versus CAC and ROAS in 2026, from Northbeam data.
- Starting paid UA with enough conversions, after Matt Swulinski.
- Signal engineering not being for everyone.
- Organic UGC as a paid creative pipeline.
- Where iOS installs come from (Zoomd/Sensor Tower).
- ChatGPT ads pointers (after Gabe Kwakyi).
- Gaming UA signals, scoped to game questions.

Linked articles and decks were not read. Six images are saved; see `docs/founder-visual-library.md`. Apple Ads-specific posts were left for his mentor library.

Comparison: no direct conflict was found. Two context-dependent differences are recorded. AppsFlyer's top-2% spend share varies by edition and segment (68%, 61%, 43% to 60%). Swulinski's $100–200K-a-month test budget fits funded brands, while the library's indie routes fit small budgets. The UGC note adds a third view to the organic disagreement: organic content as a source of paid creatives. Details are in `content/research/thomas-petit-x-provenance.json`. Five shared quality scenarios check retrieval.

## Growth Gems: consumer subscription app growth (17 November 2026)

Filed as “shared general knowledge / consumer subscription app growth / Growth Gems” in `content/research/marketing-knowledge.json`, under IDs beginning `growth-gems-`. [Growth Gems](https://growthgems.substack.com) is Sylvain Gauchet's curated archive of talk and podcast insights. It was read through its private-beta MCP (`https://mcp.growthgems.co/mcp`, Dave's access) in three passes on the same day, covering 190 reviewed gems. Each gem has the curator's insight, a verbatim excerpt, a timestamped link and an AI context note. They were condensed into 51 paraphrased `curated` notes.

- The first pass covers paywalls, trials, pricing, onboarding, churn, creative testing, influencers, organic TikTok, habit mechanics, Meta, user research, ASO and payback.
- The second pass covers brand versus performance, positioning, push and CRM, offline media, ads inside subscription apps, Apple Ads placements, SEO, product hooks, strategy, experimentation, and TikTok and Google ads.
- The third pass covers web-to-app, referrals, international pricing and localization, plan mix, AI app pricing, store featuring, ad creative formats, and Android versus iOS monetization.
- Mentor libraries: Thomas Petit gained his October 2026 Apple Ads placement source; his other gems stay shared because his persona covers Apple Ads only. Anada Lakra's existing Sub Club episode record gained four timestamped passages.

Sauce did not watch the originals, so every figure is a speaker's unaudited claim. At Dave's request this is not a persona: the archive is mostly other people's insights, and a curator persona would need Sylvain's consent. Nine original slides (four from Adapty's Kirill Potekhin, five from Superwall's Nick Godwin) were cropped from the publishers' talk videos rather than taken from the curator-hosted gem images. They are listed in `docs/founder-visual-library.md`.

Retrieval treats these notes as a supplementary tier. A gem joins only when at least two specific topic words match the question. It fills open slots among the three shared notes, or joins in a compact form when budget remains. It replaces the third reviewed note only when it matches at least twice as strongly.

Comparison: most notes complement the library (Adapty benchmarks, Jake Mor, Gabriel A., Gessica Bicego, Marcus Burke, RevenueCat retention-messaging data, Mau Baron, Thomas Petit's mentor library). Several items partly duplicate existing records, which were reused: the BoldVoice refund test, the Cal AI influencer economics, Thomas Petit's organic-TikTok-before-Meta point, Pok Pok's Montessori repositioning, the Apple Ads placement ranking and the Lose It! platform case. Context-dependent differences include why to move checkout to the web (fees, per Adapty's persona, versus time-to-aha, per Thomas Petit) and how many plans to show. Two disagreements are preserved. First, free trials: the multi-app evidence says trials depend on category, while Max Hirsch says never offer one. Dave ranks Max, a small solo developer, below that evidence. Second, whether organic video scales: Desmond Ho and Sylvain treat it as validation, against the library's organic-volume playbooks (yanme, David Attias Module 5, Lino Leighton). Proposed tests, every verdict and the gem IDs are in `content/research/growth-gems-provenance.json`. Nineteen shared quality scenarios check retrieval.

## yanme (@wbyanme): organic TikTok slideshow volume

Filed November 14, 2026 as “shared general knowledge / organic marketing / TikTok slideshow volume, cadence and account operations” in `content/research/marketing-knowledge.json`, under IDs beginning `yanme-`. On November 14 Dave asked that yanme not become a persona; on November 24, 2026 he asked for one, so yanme is now the `yanme` iPhone-farming persona (see below) and these notes are mirrored in his library. He is a solo iOS developer who sells Ghostfarm, a $99/month iPhone posting-automation tool, and since November 23, 2026 Toktopus, a $60-per-account done-for-you posting service; every note flags that interest.

Grok (Auto, in Chrome) was used only to find posts. The posts and replies tabs from July to November 2026 were then read on X, 36 threads were opened, and his [September 15 X Article](https://x.com/wbyanme/status/2099853586167673222) on phone-farm economics was read in full. Nine notes cover:

- CPM math for self-posted AI UGC against paid creators.
- 40 to 2,500 new users a day from slideshow volume while paid conversion stayed weak.
- TikTok cold-start views as a reason to post more distinct tests.
- A $300, two-week format test, run by hand first.
- His posts-per-day, accounts-per-phone and warm-up numbers.
- A reach-drop checklist and his claim that schedulers cut reach.
- A $0.12 four-slide slideshow built on a staged chat.
- Free trial against no trial on 90-day LTV.
- What the TikTok app can detect.

His two RevenueCat screenshots are saved under `public/research/wbyanme-slideshow-volume/` (lossless WebP, pixels identical). Their “customers” are new users first seen, not payers: late-January 2026 shows 1,087–2,614 new users against 9–22 transactions a day. The warm-up videos were not watched.

### November 24, 2026: yanme becomes a persona

Labelled “yanme persona / iPhone farming for app makers” (`content/founders/yanme/`, kind `expert`, handle `wbyanme`), with seven new shared notes under the same `yanme-` prefix: his path from a 13-post scheduler month (December 2024) to five old iPhones and $10K MRR (December 2025, with the revenue screenshot); physical iPhones versus emulators, Android cloud phones, mirroring and schedulers; rented accounts versus your own farm versus a done-for-you service (his own Toktopus at $60 per account); the three-new-Apple-accounts limit on used iPhones; why a factory reset does not clear per-device flags (his October position replaces his September reset aside); audience geography (content, not IP, with his Google Trends screenshot of the AI yearbook trend carried by the Philippines); and AI UGC versus distribution as the bottleneck (his October 12 statement is current). All 240 posts-tab items and 74 substantive replies were read in Dave's Chrome on November 24; Grok (Expert) was used for discovery only and was wrong about three facts, all checked. Two new visuals are saved under `public/research/wbyanme-iphone-farm/` (lossless WebP, pixels identical). Comparison: complementary with David Attias's farm call (its “Talktopus, $60” is Toktopus, now corrected) and Karol Zdebel's viewer-country checks; context-dependent with Karol Zdebel and David Attias on build versus buy and hardware; a direct conflict with Karol Zdebel on proxies versus real SIM cards, which Sauce coaches neither way. Excluded: Ghostfarm product features (Dave, November 23), buying Apple accounts, humanized automation timing and every detection-evasion step. Course: the step 4 sub-chapter on phones, accounts per phone and cost gains his done-for-you price, his hardware view and the Apple-account limit; his journey, reset, geography and bottleneck notes stay out of the course (personal story, ban-adjacent, a single anecdote and an opinion without install data). DeepSeek answer check: 8/8 on his own scenarios and 16/16 on the shared yanme scenarios.

Evasion steps were excluded under the Sauce rule against restriction evasion. That covers replacing image metadata, removing AI watermarks or labels, proxy and location masking, and undetectable automation.

The rest is mostly complementary or context-dependent. Lucas Carry also learned to find a format before scaling phones. Karol Zdebel, Lucas and David Attias differ on cadence and warm-up. Julia Pintar and Hector Serrano favour stronger creators over raw volume.

Two direct conflicts are preserved, each with a proposed test:

- Free trial: yanme against Max Hirsch’s [“never offer a free trial”](https://x.com/MaxHirsch13/status/2108767715632820379). Test: randomized revenue per assigned user at 90 days.
- Schedulers: yanme against the Post Bridge and Postiz workflows. Test: native versus scheduled posting on matched accounts, compared on median views and installs per 1,000 views.

Source list, hashes, exclusions and the full comparison are in `content/research/yanme-provenance.json`. Nine shared quality scenarios check retrieval.

## Martin Wang (@martinwang.mp4): personal-brand content strategy (19 November 2026)

Filed as “shared general knowledge / marketing / personal brand: Instagram Reels content strategy” in `content/research/marketing-knowledge.json`, under IDs beginning `martin-wang-`. Dave shared the [Instagram account](https://www.instagram.com/martinwang.mp4) as a source, so Martin is not a persona: no roster entry, avatar or voice. He runs Creative Mode, a paid creator-breakdown membership (doors announced for December 8, 2026), and every note flags that interest.

Coverage: Instagram's anonymous surface shows only his six latest posts out of 354; the profile, Reels tab and Threads redirect to login and no login or workaround was used. Five Reels were read from the public embed pages with their audio transcribed locally and frames inspected (September 29, November 3, 14, 16 and 18, 2026); two more posts were read as captions only. The main text source is his free breakdown [How Nate Gaffney Went From 10K to 910K Followers in 91 Days](https://www.joincreativemode.com/library/nategaffney), read in full with its 100-Reel table and three scripting sessions. About 347 older posts and the members-only breakdowns were not read.

Eight notes:

- Reels about a type of person against tips and pep talks (95.4% of one creator's views).
- The “rare breed of person who is both…” hook, and a virtue plus a flaw against two virtues.
- A named series, the two-exit close and re-shooting winners.
- Reach Reels against occasional results Reels with a comment keyword.
- Starting with a trait, not the niche, and how he adapted the format.
- Writing the script yourself and using AI only for notes.
- A first-Reel checklist and what to change after 48 hours.
- Copying why a format went viral, not its surface.

Six data charts are saved under `public/research/martin-wang-creative-mode/` (rendered from the page, lossless WebP). No Reel frame is saved because the presenter is in every one.

Evidence limits: the numbers are Martin's own log of one creator's public Reels over about 16 weeks, not re-measured, and they describe reach, not leads or revenue. His own growth claims are self-reported and differ between posts (200K followers “in one month”, “in 45 days”, 50K to 249K “in 55 posts”).

Comparison: no duplicate. Complementary: Adam Mosseri on sends per impression, James Smith's “copy proven ideas” and “stop narrowing to a niche”, Victor Guo on outlier formats, Yasmin Saira's signature format. Context-dependent:

- Reach against buyers: [James Smith](https://www.youtube.com/watch?v=lD5xR9PvAWo) plans content around buyers' problems and says views don't pay bills; Martin's log favours identity content for reach and converts with occasional results Reels. Proposed test: a 10-post people series beside the usual problem posts, judged on sign-ups per 1,000 non-follower views.
- Remaking winners: [Adam Mosseri](https://www.instagram.com/mosseri/reel/Dd6ZKifBC1x/) says not to repost a hit and to recreate it later; the remakes Martin describes were newly filmed days later.
- AI in scripting: Ernesto Lopez's skill pack and Matheus Gobbi draft with AI; Martin limits it to notes.

One direct conflict, preserved on the note: Martin suggests posting two videos identical except for the hook as Trial Reels; [Adam Mosseri said on November 17, 2026](https://www.youtube.com/watch?v=CN8c1edTCew) that Trial Reels are “not to be a testing platform” and near-duplicates read as the same video. Proposed test: two re-filmed takes per concept posted as Trials a day apart, alternating order, judged on whether three-second hold and non-follower reach track the hook or the posting order.

Source list, hashes, exclusions and the full comparison are in `content/research/martin-wang-personal-brand-provenance.json`. Eight shared quality scenarios check retrieval.

## Briar Cochran (@briarcochran): short-form content strategy (19 November 2026)

Filed as “shared general knowledge / marketing / personal brand: short-form content strategy” in `content/research/marketing-knowledge.json`, under IDs beginning `briar-cochran-`. Dave shared [one Reel](https://www.instagram.com/reel/DfVq96XhnDD/) with “that guy too”, so Briar is a credited source like Martin Wang, kept separate from him, and not a persona. He runs the Oakline content agency and sells group consulting; every note flags that.

Coverage: the shared Reel and five more from November 11 to 17, 2026 were read from Instagram's public embed pages (no login), with audio transcribed locally and frames inspected. His public [Substack](https://briarcochran1.substack.com/archive) was read: 16 of 19 posts in full and three long framework posts in part. About 239 older Instagram posts, his announced archetype series and three further podcast or YouTube appearances were not read. No image is saved: he is on camera in every frame and the Substack images are sales screenshots.

Ten notes:

- Unexpected, extreme words in hooks, and delivering on them (the Reel Dave picked).
- Five creator archetypes: match advice to your goal.
- A re-hook at the 40% mark, with ten lines.
- Curiosity as a withheld payoff, and bridging a problem loop to an offer.
- His tier list on daily posting, volume, Trial Reels, copying hooks, perfectionism and AI.
- Spacing out an outlier topic weekly with a new format.
- Staying niched until about 10,000 views a Reel (his count of Alex Hormozi's first 1,000 posts).
- Pillars, funnel stages and weekly allocation.
- Isolating one variable to learn why a video worked.
- Research first, and AI only with your own rules and a process.

Added the same day from two guest interviews, each transcribed from the public audio and read in full ([The Calum Johnson Show, August 24, 2026](https://podcasts.apple.com/au/podcast/briar-cochran-explains-the-genius-way-to-use-ai/id1609102004?i=1000785542099) and [the neelhome show, February 3, 2026](https://podcasts.apple.com/us/podcast/the-fastest-way-to-blow-up-any-personal-brand-in-2026/id1494972081?i=1000747940554)): four more notes on ideas before hooks, his AI workflow (agents research and ideate, people still script), counter-positioning and format choice, and follower quality with a high-ticket-first offer. That makes fourteen notes and fourteen scenarios. The August interview narrows the AI disagreement with Martin Wang: both keep scripting human; they differ on who produces ideas and hooks.

Evidence limits: opinion and consulting frameworks with self-reported agency figures; nothing shows retention or revenue for a tactic. His views on volume and Trial Reels changed during 2026, so the November 11 Reel is treated as current. Left out: his audio “sweetening” claim, and seeded or bait comments, which Sauce does not coach.

Comparison: no duplicate. He agrees with Martin Wang on copying principles rather than surface, and with Victor Guo and James Smith on choosing the goal first. Preserved disagreements, each with a proposed test in the provenance file:

- AI in scripting: Briar says a well-instructed AI system out-produces manual work; [Martin Wang](https://www.instagram.com/reel/DfQ6iDWgru4/) limits AI to notes on a self-written script.
- Niche: Briar keeps a small account about 70% niched; Martin Wang and [James Smith](https://www.youtube.com/watch?v=cBYY4YySOHw) favour broad content from the start.
- Trial Reels as a test bed, against [Adam Mosseri's November 17, 2026 statement](https://www.youtube.com/watch?v=CN8c1edTCew).
- Ranking signals: Briar lists saves per view; Mosseri lists likes and sends.

Details are in `content/research/briar-cochran-provenance.json`. Ten shared quality scenarios check retrieval.

## Zach Rance (@personalbrandtips): talking-head content system (20 November 2026)

Filed as “shared general knowledge / marketing / personal brand: short-form talking-head content system” in `content/research/marketing-knowledge.json`, under IDs beginning `zach-rance-`. Dave asked for “his entire account”, so Zach is a credited source like Martin Wang and Briar Cochran, not a persona. He sells content services and coaching (bio: “managing 40+ personal brands”; comment-keyword DMs, a course waitlist, a free “Yap College”); every note flags that.

Coverage: the [Reels tab](https://www.instagram.com/personalbrandtips/reels/) was scrolled to the end in Dave's signed-in Chrome (774 Reels, September 4, 2025 to November 11, 2026). 769 were transcribed locally from their public pages without login (13.9 hours of audio, Whisper large-v3-turbo); three have no audio and two asked for login. DeepSeek summarised every Reel to map topics and dated positions; each note was written from the full transcripts of the Reels it cites. Photo posts, Stories, Highlights, comments, his course and his realtor account were not read.

Ten notes:

- The low-effort “yap” Reel: front camera, text hook above the head, auto captions below the chin.
- His fast edit (captions flush, talking in the first frame, subheader) and cutting filler words and filler sentences, with the [November 11 table](https://www.instagram.com/reel/DflJg3GqE1f/) saved as a visual.
- Ten Trial Reels a day and his share threshold (about 400 non-followers and two or three saves).
- Remaking a winner in three versions, then the “spider web” of subtopics.
- Script: hot take, defence, tactical or inspirational value; rehearsal instead of a teleprompter.
- Idea bank (four pillars × 25 subtopics × hot takes × five Ws), about 90% niche and 10% broad, and “enemies” as positioning.
- Using an outlier video's most-liked comment as the next hook.
- Writing scripts yourself; AI only for topic lists and cuts (his 2025 AI-scripted skits are history).
- Packaging value on screen for saves, carousels from video screenshots, the “POV: I'm your coach” Reel.
- A four-frame Story sequence, daily audience polls and comment keywords.

Account observation: the 205 Reels dated September 2025 to March 2026 had a median of 264 grid views; the 138 dated September to November 2026 had 6,372 after he moved to ten Trials a day in May. That is survivor data (unshared Trials never reach the grid) with other changes at the same time, and his follower figures are self-reported.

Comparison: no duplicate. Agrees with Martin Wang on human-written scripts; complementary with Ernesto Lopez, Victor Guo and yanme. Preserved disagreements, with proposed tests in the provenance file:

- Remaking a winner as near-identical versions, against [Adam Mosseri's November 17, 2026 statement](https://www.youtube.com/watch?v=CN8c1edTCew) and creator reports that music-only or text-only changes are flagged (direct conflict; Mosseri is newer and the platform).
- Ten Trials a day, against [Briar Cochran](https://www.instagram.com/reel/DflajQqh5vD/) (F tier for out-volume posting) and creator reports of one Trial a day.
- Saves as the signal that brings a viewer back, against Mosseri's sends per impression.
- Niche share: Briar Cochran's 70/20/10, Martin Wang's trait-first and James Smith's no-niche advice.

Details are in `content/research/zach-rance-personal-brand-provenance.json`. Ten shared quality scenarios check retrieval.

## Yasmin Saira: how to build a cult brand

Filed November 15, 2026 as “shared general knowledge / brand strategy / cult brand building” in `content/research/marketing-knowledge.json`, under IDs beginning `yasmin-saira-cult-brand-`. Source: [How to a build cult brand in 2026](https://www.youtube.com/watch?v=3Hm8A7gHQqw) by Yasmin Saira (@TheoryofKhaos), published February 6, 2026. The 14:32 captions were read in full, the slides inspected, and brand names misheard by the captions corrected from the visuals. Notes use background attribution. Four notes, one per step of her formula:

- `…-psychology-layers` (the overview): what customers say, feel and want to become (self-congruity). Carries App Mafia's guardrail against exploiting insecurity.
- `…-message-purpose-enemy-leader`: a purpose, an enemy users already resent, and a founder, creator or mascot as leader. Used as a yes/no filter for ideas.
- `…-anti-boring-personality-aesthetic-signalling`: break category conventions in tone and look, and make the product a visible status signal (white iPod earbuds, Rhode phone case, Labubu keychain).
- `…-world-content-campaigns-experiences`: a signature content format, talkable “moments” and real-life rituals such as run clubs and pop-ups.

Her recap slide (all four steps and twelve elements) is saved as a lossless, uncropped WebP under `public/research/yasmin-saira-cult-brand/`, labeled conceptual. Presenter frames and third-party brand photos were not saved. The source is her practitioner opinion: there is no data, the brand cases were not verified, and she sells branding services, an audit and a workbook. App steps are Sauce synthesis.

Comparison: no direct conflict found in the material checked, and no duplicate. Complementary: App Mafia 1.0.2 and 2.2.0, Tim Gabe on one distinctive element, the Short Form Savages recurring character, Ernesto Lopez's opposing obstacle and Pieter Levels's member-run meetups. Two context-dependent differences:

- Leader: [Max Hirsch](https://x.com/MaxHirsch13/status/2115201520304046529) says founder-led UGC is required; Yasmin accepts creators or a mascot.
- Talkability: her talkability-over-conversion campaigns sit against the library's conversion-first app guidance (Victor Guo, yanme). Proposed test: one talkability moment against an equal-cost month of conversion content. Metric: branded search plus unattributed organic installs over 4 weeks. Guardrail: cost per payer.

Details are in `content/research/yasmin-saira-cult-brand-provenance.json`; four shared quality scenarios check retrieval.

## IKEA effect: features users build themselves

Filed November 12, 2026 as “shared general knowledge / product design / feature strategy” in `content/research/product-design-knowledge.json`, for questions about which feature to add to an app or SaaS. Two background notes:

- `ikea-effect-norton-labor-love`: the full [Norton, Mochon & Ariely working paper](https://www.hbs.edu/ris/Publication%20Files/11-091.pdf) (HBS 11-091, 2011; Journal of Consumer Psychology 2012), read in full. Four student lab experiments with IKEA boxes, origami and Lego. The widely quoted “63% more” is Experiment 1A’s $0.78 versus $0.48 bid. The effect disappeared when builds were unfinished or dismantled, held for non-DIYers, needed no customization and was retrospective: 92% of students said in advance they preferred pre-assembled products. Figures 2 and 3 are saved under `public/research/ikea-effect-norton-2011/`. The 2025 Pelled et al. meta-analysis (d = 0.57, 55 studies) is cited from its abstract only.
- `greg-isenberg-ikea-effect-app-features`: Greg Isenberg’s November 12, 2026 X post (Spotify playlists, Notion workspaces, Obsidian vaults), read from Dave’s screenshot only, plus a Sauce feature playbook and a proposed default-versus-one-edit retention test.

Comparison: no direct conflict found in the material checked. Complementary: Jesse Venticinque (Fitbod’s personalized first workout), App Mafia’s QUITTR personalized result, Wyatt Feaster’s first-invoice empty state, Tim Gabe on Spotify Wrapped and Tibo on configuration without deceptive lock-in. Context-dependent: Alex Vech and Marc Lou favor less onboarding before value, and Gabriel A.’s friction cuts were flat. The research supports building after value, not effort gates before it. A third note, `feature-choice-viral-aha-or-build-it-yourself`, added at Dave’s request, makes feature recommendations choose by the weak number: [David Attias’s viral aha feature](https://x.com/david_attisaas/status/2116883958969651638) for installs, a build-it-yourself feature for retention, or a mix where the user’s own creation (a room, world, pet or recap) is the two-second shareable payoff. The combination is unmeasured Sauce synthesis. Details are in `content/research/ikea-effect-provenance.json`; four shared quality scenarios check retrieval.

## Reddit App Marketer: Matt Neves's Reddit guide (19 November 2026)

Filed as "Reddit App Marketer persona / organic acquisition / Reddit community marketing, first users and beta testers" in `content/founders/reddit-app-marketer/library.json` (13 `verified` notes, IDs beginning `reddit-app-users-`), plus four shared notes with visuals in `content/research/marketing-knowledge.json` (IDs beginning `agenticmatt-reddit-`). The persona is a source-built expert like the Adapty and AppsFlyer analysts: an independent AI, not Matt Neves and not affiliated with Reddit, credited to the author in every note.

Sources: [How to get app users from Reddit without getting banned](https://agenticmatt.co/guides/reddit-app-users) by Matt Neves (@agenticmatt), updated 19 October 2026, read in full (13 sections, both tables, every template) with its five inline screenshots; and Matt's [Instagram reel](https://www.instagram.com/reel/DeuaAHUJ6Ig/) ("Reddit is the best place to find beta testers"), read from Instagram's public embed page without logging in, its 55-second audio transcribed locally and 12 frames inspected. The reel repeats the guide's tester advice and adds the on-screen "Before you post" checklist; no new figures, and no reel frame is saved because every frame shows the presenter.

Visuals: the guide's five screenshots (removed r/baseball post, "So this is an ad" replies, the r/DynastyBaseball tester post, text-only versus screenshot post, the DM to a commenter) are under `public/research/agenticmatt-reddit-app-users/`, lossless WebP with decoded pixels identical; usernames were already blurred by the author. Hashes and reviews are in `content/research/agenticmatt-reddit-app-users-provenance.json`.

Evidence limits: Matt's outcomes come from one app (Prospect Ping) and are self-reported anecdotes (3 versus 26 upvotes with other changes in between; one DM reply; one tester turned advocate), with no install, signup or revenue counts. Other founders' outcomes are their reports as the guide relays them. Reddit rules are quoted as of 19 October 2026; Reddit does not disclose community karma or account-age thresholds. Search and AI-citation figures (Reddit's Q1 2026 logged-out visitors, Sistrix, Semrush, the Google partnership) are third-party claims the guide cites.

Comparison: no direct conflict with reviewed advice. Complementary: [Tibo Maker's Reddit workflow](https://x.com/tibo_maker/status/2121188913255415933) and the App Mafia Reddit lessons (participate transparently, promote where rules allow); the guide also answers [David Attias's open 2025 question](https://x.com/david_attisaas/status/1973058288942985715) about promoting in niche subreddits, with disclosure rather than concealment. Context-dependent: Tibo favours fresh threads and daily replies; Matt adds that old threads keep being found and limits DMs to a few a day, one per person. Rob Hoffman's YouTube-over-Reddit AI Overview figure and the guide's Semrush figures measure different engines. Direct conflict, preserved: [Alex Slater's r/NoFap account](https://www.youtube.com/watch?v=FvY8RZHTwTU&t=11814s) of commenting as an ordinary user to slip past rules, already marked off-limits; the open founder post in that account agrees with Matt. Proposed test: a disclosed tester post with one real screenshot versus text only, judged on activated testers through a tracked link on your own site, with removals and moderator warnings as the guardrail. Eight persona scenarios and four shared scenarios check retrieval; DeepSeek screen 12/12.

## Mini-Drama Director: AI story videos on X (24 November 2026)

Filed as "Mini-Drama Director persona / organic short-form / AI mini-dramas, AI anime, animated story Shorts and story-led indirect promotion" in `content/founders/mini-drama-director/library.json` (10 `verified` notes from X and 3 `secondary` format notes, IDs beginning `mini-drama-`), plus one shared note with two charts in `content/research/marketing-knowledge.json` (`avery-500-animated-shorts-five-beat-script-2026-11-10`). Dave asked for a persona on the mini-drama, AI anime and indirect-promotion sauce shared on X, with @AveryRunsAI as the example; his Grok was not reachable from the cloud session, so the creators were found with DeepSeek search and read through the FxTwitter mirror.

Sources: Avery's X articles on 500 viral animated Shorts (Nov 10) and the Stickman Video Director workflow (Nov 22); Mei's (@CrazyKaomei) B3 and B4 style posts and her book-account and promo-film posts; Ross's (@rossark0) AI-character and wise-stranger threads for apps; PJ Ace's 23-minute AI anime episode thread; 李岳's 15-second Seedance episodes; BigWiz Media's micro-drama master prompt (full Google Doc read); Adrian Punk's five short-drama skills. Attached videos were not transcribed. Format data on acted sketches (1,028 videos), confrontations with proof (222) and AI character animation (2) comes from a third-party library of 25,713 tracked app UGC videos; the notes link the original TikTok posts and the tool stays in `content/research/mini-drama-director-provenance.json`.

Evidence limits: no source reports app installs or revenue from AI story videos; follower and view counts mostly describe other people's accounts; Avery's sample has winners only; several authors sell or built the tools they teach.

Comparison: no direct conflict. Complementary: Instagram's AI-generated profile label and original content guidelines (Adam Mosseri library) bound Ross's method to footage you own and labelled AI people; Tibo Maker's reaction-hook demos are the screen-demo counterpart. Context-dependent: Avery's YouTube Shorts story data is judged on views, app notes on installs. Proposed test: one recurring character, one setting, daily five-beat Shorts for 30 days with the app inside the story, judged on tracked installs against the account's current best format, with AI labels and platform warnings as the guardrail. DeepSeek screen: 10/10 on the persona and shared scenarios, priority regression set 30/30.

## AppsFlyer Mobile Marketing analyst

`appsflyer` is an independent AI analyst persona, not AppsFlyer or an ad network. Its first source is [Best mobile ad networks in 2026: The AppsFlyer Performance Index](https://www.appsflyer.com/blog/measurement-analytics/best-mobile-ad-networks/) by Shani Rosenfelder (AppsFlyer, November 9, 2026), filed as “AppsFlyer persona / paid acquisition / ad-network selection”. The complete article text was read on November 10, 2026: methodology, four global ranking tables (iOS and Android, gaming and non-gaming), takeaways and FAQ. The library holds six section notes under IDs beginning `appsflyer-pi-2026-`; the four ranking charts are also shared visuals available to every mentor. The full Performance Index report was not reviewed.

Evidence limits: ranks cover AppsFlyer-measured apps from April 2025 to June 2026 and were not independently audited. The 2026 power rank combines install volume with quarter-over-quarter ad-spend change, replacing retention, so it is not comparable with earlier editions and is not ROAS, payer cost or incrementality. Causal explanations in the article are AppsFlyer's or AppLovin's interpretations.

Comparison: no direct conflict found in the material checked. The Wave product case (Josh Mohrer: Apple Search Ads on iOS and Google Ads on Android after Meta deteriorated) and App Mafia's Apple Search Ads lesson complement the non-gaming ranks. Adapty State of Meta Ads 2026 is context-dependent: it measures Meta payer cost and D7 ROAS for subscription apps, while AppsFlyer ranks networks by volume and spend movement. Proposed next step: test one higher-ranked network per platform-and-genre slice with a fixed budget, cost per payer or matched-maturity cohort revenue as the decision metric, refunds, retention and fraud as guardrails, and a holdout before scaling. Discovery leads for later passes (unreviewed): the full Performance Index, AppsFlyer State of Gaming for Marketers 2026, State of App Monetization 2026, the quarterly benchmarks site and the gaming Q3 2026 benchmark post.

### AppsFlyer second pass (November 10, 2026)

Added as “AppsFlyer persona / mobile games / UA benchmarks” and “AppsFlyer persona / benchmark methodology”:

- **[Gaming app market benchmarks for Q3 2026](https://www.appsflyer.com/blog/measurement-analytics/gaming-app-market-benchmarks-q3/)** (Shani Rosenfelder, November 5, 2026). Full text and all six tables read. The library gains seven notes (overview, CPI, D1/D7 retention, 30-day payer conversion, normalized spend trend, top-country spend share, country movers) with the exact rows, and 44 per-genre charts are shared visuals. The payer table contains Hypercasual rows although the text excludes Hypercasual; both are preserved and flagged.
- **[Benchmarks FAQ](https://www.appsflyer.com/benchmarks/faq/)** and **[metric definitions](https://www.appsflyer.com/benchmarks/metric-definitions/)**: methodology (per-app averages with 10% trimming versus aggregated trends, two-month cohorts, thresholds, Sensor Tower taxonomy, media-type groups) and definitions.
- **Landing-page summaries only:** [Performance Index 2026 report](https://www.appsflyer.com/resources/reports/performance-index/) and [State of Gaming for Marketers 2026](https://www.appsflyer.com/resources/reports/gaming-app-marketing/). The full reports and the interactive [benchmarks site](https://www.appsflyer.com/benchmarks/) require name, work email and company. The persona is instructed never to invent figures from them. (AppsFlyer's State of Subscriptions report was later excluded at Dave's request.)

Comparison: no direct conflict found in the material checked. Complementary: Adapty State of Meta Ads 2026 page 17 (Meta CPI $2.73 iOS vs $0.85 Android for subscription apps) and AppMagic's Match-3 concentration. Context-dependent: AppsFlyer RPG CPI is higher on Android than iOS in Japan and the US; AppMagic reports hybridcasual IAP growth while AppsFlyer reports Hypercasual UA spend falling three straight quarters, which reflects different monetization models. Proposed next step for a game choosing markets: compute cost per payer as CPI divided by 30-day payer share for the same genre and platform, then run a capped two-market test with D7 retention and refund guardrails.

### AppsFlyer third pass: gated reports through public releases (November 10, 2026)

The gated reports' published findings come from public sources:

- **[State of Gaming for Marketers 2026 press release](https://www.appsflyer.com/company/newsroom/pr/gaming-marketing/)** (January 14, 2026; German release PDF cross-checked) and **[GameDev Reports' summary](https://gamedevreports.substack.com/p/appsflyer-the-state-of-the-mobile)** (secondary, labeled curated). Covers $25B gaming UA spend, AI-driven creative volume, China-based publishers, paid share by genre, media mix and hybrid monetization. Shared note `appsflyer-gaming-2026-market` uses the mobile-games scope. The report slides GameDev Reports reposts were not saved, because they come from the gated report.
- **[PPC Land's Performance Index analysis](https://ppc.land/ad-spend-rose-on-9-of-the-top-10-mobile-media-sources-appsflyer-finds/)**: an independent critique of the spend-based quality signal (it cannot separate price inflation from buying more installs) and comparison with the 2025 edition.

Dave's decision (November 10, 2026): AppsFlyer's State of Subscriptions report is excluded. Adapty's State of In-App Subscriptions remains the subscription reference, and the AppsFlyer analyst refers subscription questions to the Adapty Subscriptions Expert.

### AppsFlyer fourth pass: Top 5 data trends of 2026 (8 December 2026)

Filed as “AppsFlyer persona and shared general knowledge / paid acquisition / market trends: UA spend, retargeting, ChatGPT ads, cross-platform users, marketing agents, web vs app”. Source: [Top 5 data trends of 2026 and predictions for 2027](https://www.appsflyer.com/resources/reports/top-5-data-trends-report/) by Shani Rosenfelder (AppsFlyer, published 7 December 2026), shared by Dave from an AppsFlyer email (tracking parameters stripped). The full public page was read on 8 December 2026; it has no gate. Six `verified` notes under IDs beginning `appsflyer-top5-2026-`, in both the AppsFlyer analyst library and shared marketing knowledge:

- `ua-spend`: UA spend $102.0B (+20%), gaming $41B (+32%) vs non-gaming $61.1B (+12%); like-for-like CPI +26% overall but +4% for non-gaming, Android non-gaming flat; category and country tables with platform change.
- `retargeting`: $40.3B (+51%), iOS +98% and Android -6%, led by Shopping on iOS and, per AppsFlyer, Meta.
- `chatgpt-ads`: installs from ChatGPT ads since July 2026: Software 42%, Jobs & Education and Finance 10% each; US 27%, India 24%; organic ChatGPT about 91% of ChatGPT-attributed installs vs 9% paid.
- `cross-platform-users`: 7.8% of users, 24% of revenue (non-gaming 6.9% and 18.5%), by region.
- `custom-agents`: what marketers build in Agent Hub (retention and funnel 18.4%, reports 15.8%, geo 13.2%, alerts 13.2%...).
- `web-vs-app-conversions`: organic is 62% of web new users vs 46% on apps; conversion mix by vertical and region, October 6-November 4, 2026.

Images: all 14 Infogram charts on the page were rendered in every tab state; 30 lossless WebP renders saved under `public/research/appsflyer-top-5-trends-2026/` and inspected, with hashes in `content/research/appsflyer-top-5-trends-2026-provenance.json`. Only the decorative hero and Open Graph art, logos and the author photo were skipped. Evidence limits: AppsFlyer-measured data; spend totals are scaled to a market estimate with a new ad-spend model and a projected full year; spend, install and conversion shares only, no ROAS, payer cost or incrementality; no subscription-app split. Discrepancies kept: iOS gaming +36% in the text vs +31.5% in the chart; country totals in the text do not match the per-platform charts; the new $41B gaming figure is not comparable with January's $25B for 2025.

Comparison: no direct conflict. Complementary: Thomas Petit on ChatGPT ads (wait for CPA to mature), Tally and Brandon Holt on organic AI-assistant discovery, the Performance Index (Meta leads iOS), the Agent Hub sources, Khennavong Martin and Blinkist on retargeting. Context-dependent: the web-to-app, journey-matrix and web checkout notes concern paid subscription web funnels, while AppsFlyer's web data is eCommerce-heavy; Tally's 43% is a self-reported survey, not attributed installs. Proposed test (in the provenance file): size organic ChatGPT with a "how did you find us" question, then a capped ChatGPT ads test judged on cost per paying user at a matched cohort age. Course: one paragraph on ChatGPT ads in step 8 (paid) › “Choose the next network”; the other five notes stay out of the course (market context without a lasting maker decision, or no subscription-app evidence). Two AppsFlyer persona scenarios and four shared scenarios check retrieval.

## Thomas Petit: Apple Ads mentor (12 November 2026)

`thomas-petit` is an independent AI mentor inspired by Thomas Petit ([@Thomasbcn](https://x.com/Thomasbcn)), an independent mobile growth consultant who has run and audited Apple Ads since 2016. It is filed as “Thomas Petit persona / paid acquisition / Apple Ads (Apple Search Ads)”. The core is the [Apple Ads playbook skill](https://github.com/filippkowalski/apple-ads-playbook-skill) by Filip Kowalski (published November 12, 2026, MIT, commit `3d3f687`). It is an unofficial synthesis of Thomas’s public talks, guides, podcasts and posts, and is not written or endorsed by him. The full SKILL.md, sources table and outdated-advice table were read. Ten notes are labeled `curated` and say so in their text. They cover pre-spend checks, account structure, keywords, breakeven bids, Maximize Conversions and placements, brand defense, reporting, incrementality and scaling, workflows and outdated advice. Hashes are in `content/founders/thomas-petit/source.json`.

Primary sources read directly and labeled `verified`: his [RevenueCat ASA guide](https://www.revenuecat.com/blog/growth/apple-search-ads-guide) (2022, re-dated 2024), the [Redbox scaling article](https://redboxmobile.com/blog/guest-blog-from-thomas-petit-high-hopes-expectations-of-scaling-in-apple-search-ads-2023-07-20/) (2023), [MADV 009](https://madv.substack.com/p/madv-009-apple-and-ads-controversies) (2021), the [MDM Mailbag #8 transcript](https://mdm.co/podcast-mdm-mailbag-8-with-thomas-petit/) (2026), two original X posts ([content list](https://x.com/Thomasbcn/status/2120617209995444406), [Maximize Conversions](https://x.com/Thomasbcn/status/1996353968667267522)), and Apple’s [Maximize Conversions documentation](https://ads.apple.com/app-store/help/campaigns/0095-maximize-conversions), labeled as platform mechanics. The [Sub Club 2023 page](https://www.revenuecat.com/blog/growth/thomas-petit-podcast-paid-ua) was read as publisher notes only (`curated`). These primary sources confirm the skill’s core structure: no Basic, Exact match outside discovery, mirrored discovery negatives, CPT by default, CPA bidding mainly in discovery, screenshots 1–3 versus 4–6, the scaling levers and the poor Search tab results. The 2026 talks and AMAs the skill cites were not watched. Its thresholds (80% share, 20% bid step, 60–90% match rate, 5–20% of spend) are rules of thumb. The sources hold no images worth saving: no charts or framework slides were reviewed, and the X avatar is the persona portrait. Calls use the labeled generic AI voice.

Comparison: no direct conflict found in the material checked. Duplicate or complementary: Vahe Baghdasaryan’s [Superwall ASA article](https://superwall.com/blog/how-i-scaled-an-app-from-usd0-to-usd200k-arr-in-6-months-with-apple-search) (attribution first, no Basic, long-tail intent) and App Mafia lesson 4.3.7 (brand versus generic). Also complementary: Josh Mohrer and Connor Burd on brand defense, and the AppsFlyer Performance Index (Apple Ads ranks #1 for iOS non-gaming). Max Crakanthorp makes the same brand/non-brand separation for Google Ads. Context-dependent:

- **Payback window.** [Josh Mohrer](https://pod.wave.co/podcast/clock-speed-with-shamus-madan/how-this-guy-bootstrapped-a-6m-arr-ai-app) required positive same-day return on ad spend. The playbook sets breakeven from cohorts that have renewed at least once. Josh’s rule suits cash-limited apps, Thomas’s apps that can fund a payback period.
- **Custom product pages.** Vahe says keyword-themed custom product pages “all but guarantee” lower CPI. The playbook warns that such pages reach a different audience from the default page, so compare them with each other or before/after, on tap-through installs.
- **Competitor keywords.** Vahe (citing Zach Yadegari) reads weak competitor-keyword results as a sign the rival’s product is better. The playbook prices competitor terms by breakeven, so price, intent or store-page fit could also explain weak results.

Proposed next steps:

- Test custom product pages: one high-spend generic keyword, an intent-matched page against the current page, alternating weekly. Judge on cost per tap-through trial start, with tap-through rate and refunds as guardrails. A lower cost per start keeps the page.
- Test incrementality: pause the brand and non-brand campaigns separately for a week each. Compare total App Store search installs and trial starts with the week before.

Gaps: the Phiture AMA, Sub Club Live October 2026 and the Growth Phestival and App Growth Annual 2026 recaps, plus a reviewed voice recording.

## Adam Mosseri: Instagram performance mentor (18 November 2026)

Filed as “Adam Mosseri persona / organic content marketing / Instagram ranking, reach, originality, Trial Reels and Account Status” in `content/founders/adam-mosseri/library.json` (IDs beginning `adam-mosseri-`). Mosseri is Head of Instagram since October 2018 and previously led Facebook’s News Feed; he did not found Instagram (Kevin Systrom and Mike Krieger did).

Coverage: Instagram redirected every anonymous request for @mosseri (profile, Reels, highlights, single posts) to login, so none of his Instagram videos or highlights was read directly and no login or bot-check workaround was used. Instead: 133 Social Media Today articles were fetched, 122 mention him and 58 carry in-scope statements quoted or paraphrased from his weekly videos and Stories Q&As (2018 to November 2026); 17 public Threads posts (25 September to 18 November 2026, 3 in scope, one with a transcribed interview clip); 27 official pages on about.instagram.com, creators.instagram.com, the Edits blog and the Help Center (20 in scope, two bylined by him); and the full English automatic captions of 14 long interviews (12 in scope: Colin and Samir 2024, Grace Beverley, HugoDécrypte, Josh Peck, Semafor, Bloomberg Screentime, Waveform, Breakfast Club, Brut, MostlySane, Armchair Expert 2024 and 2026) plus a third-party re-upload of one weekly Q&A. Six interviews (Colin and Samir 2026, 20VC, Lenny's Podcast, Silicon Valley Girl, Kate Mackz, Throwing Fits) were found but YouTube refused their captions here. Result: 94 verified notes and two profile references. Each note keeps the source date, coverage, which words are his versus the journalist's or Instagram's, and “possibly outdated” when he later changed the position. Figures he cites are reported by Instagram and unaudited.

Excluded as consumer features with no effect on distribution or measurement: stickers, Notes, Close Friends, DMs and DM filters, chat widgets, Map, Flipside, the Creator POV and Algo Confessions series, teen accounts, the new logo, Instagram Rings, the iPhone Duo app, Muse voice chat, the TV app, Edits Plus pricing and Reels downloads beyond the creator opt-out, plus his Senate and court testimony.

Comparison (24 claims): 3 duplicates (posting time, AI labels, and his September 2026 ranked-feed defence, which repeats the 9to5Google item in The Mobile Takeaway of 14 September 2026), 8 complementary, 6 context-dependent, 2 direct conflicts, 5 with no conflict found. Direct conflicts: (1) Instagram's originality rules and November 2026 Content Protection versus the Clover cloning tool built to bypass duplicate detection (The Mobile Takeaway, 16 September 2026, https://www.youtube.com/watch?v=ka3gqzmUuvc); Dawson Gibbs's repost rule and reused demo footage are context-dependent. (2) His August 2025 statement that what you consume doesn't change who you reach versus the niche-browsing warm-up rationale of Jack Friks (https://www.youtube.com/watch?v=9tOmppsiO2w), Karol Zdebel (https://x.com/karolzdeb/status/2106390061906637271) and David Attias's Module 5. Context-dependent: new-account reach (Michael Que versus Karol's medians), cadence across many accounts, carousel reach (two truncated Short Form Savages posts need their full text), Trial Reels' 1,000-follower threshold for freshly warmed accounts, operator shadowban definitions and multi-account scale. Proposed tests are in the persona's Disagreements section. Four official Instagram notes with twelve diagrams and product screens are filed as shared knowledge (see the founder visual library); provenance in `content/research/instagram-mosseri-visual-provenance.json`.

## Shared product cases

Product comparisons use `content/research/product-cases.json`. Each product has one profile with its niche, audience, platform, business model, stage, and a separately sourced milestone. Add dated decisions under that profile. Attribute each action to the founder, operator or outside observer who described it. Record a measured or reported outcome with its limits, or use `null` when none was reported. Put an analyst’s suggested experiment in `proposedTest`. Roster links identify associated mentors and imply no personal involvement in an outside analysis.

Chat uses the question and current product context to find relevant cases. The direct MCP and HTTP lookup is `search_product_cases` and takes a public topic without a mentor name. These cases use local keyword matching. Founder semantic indexing and the scheduled founder refresh remain separate. Validate changes with the product case tests before publishing.

## Depth continuation — 1 November 2026

Recovered and completed the interrupted research batch: 138 new substantive source notes, three existing entries deepened, and sourced decision anchors added to ten persona packs. Nineteen existing people received library changes; no new mentors were added. The continuation includes long interviews, founder X Articles, dated operating examples, failed experiments and explicit tradeoffs. The source-by-source coverage and remaining gaps are in `content/research/thin-founder-depth-2026-11-01.json`.

Ten practical retrieval questions are checked in `tests/founder-depth.test.ts`. They verify that relevant evidence reaches the context; they do not establish the quality or voice of generated answers. The ten anchor packs were selected from recovered research coverage, not from a claimed analytics ranking. Prioritize depth and missing decision evidence over arbitrary source-count targets. Preserve useful long-form material as attributed paraphrases with transcript coverage, not whole copyrighted transcripts or invented catchphrases.

Revenue has a separate monthly research-and-publish routine; see `docs/revenue-refresh.md`. Checking a figure never changes its historical claim date without new evidence. All older counts below are labeled historical snapshots.

Manual research snapshot: 28 October 2026.

Each non-Adapty persona has `content/founders/<slug>/library.json`. These libraries combine existing source indexes, archived original-post excerpts, existing curated research, and newly checked original posts and articles. The original `persona.md` packs remain part of every chat. Adapty keeps its full published skill.

## What the counts mean

There are 914 indexed records across 37 libraries: 325 have notes or excerpts (111 checked-original notes, 176 archived excerpts, 38 curated notes). The remaining 589 are 385 unverified leads and 204 reference links. Counts are distinct URLs within each persona; the same source can appear under different people. They do not mean 914 newly read articles, full transcripts, or independent studies.

- **Original checked** (`verified`): original text or published transcript was read and paraphrased. This does not independently verify a self-reported claim. Date and attribution caveats stay in the notes.
- **Archived excerpt** (`captured`): a short excerpt from previously captured original X text. It is partial, not a full-post summary or proof that attached media was watched.
- **Curated research** (`curated`): existing research notes, selected interview material, publisher episode notes or a clearly attributed secondary newsletter summary. Evidence limits are included where relevant.
- **Unverified lead** (`secondary`): a link found in earlier Grok research that has not been checked against original content in this pass.
- **Reference link** (`reference`): source/profile link without substantive extracted notes.

Grok in the user-authorized Chrome session supplied discovery leads; accessible original X posts and publisher/author pages were read separately. Existing archives also supplied original-post excerpts. Full videos were not watched end-to-end. Revenue remains dated/self-reported where applicable; this update does not change the revenue badges.

Coverage is uneven. Jesse Venticinque, Luke Martin-Fuller and Yves Benchimol still have five indexed links each, and several others have fewer than ten. Sarah Perl has many old discovery leads but only one checked note. A thin library is an explicit research gap, not permission to invent posts or multiply one interview into several purported sources.

## How chat uses the library

The server selects up to eight matching notes from the selected persona under a 12,000-character source-record budget. The latest question has the highest weight, followed by up to two earlier questions from the same app context and the currently selected app's stage, business model, audience, goals, notes and recent confirmed memory. A concrete new topic takes priority over stale goals; a vague follow-up can use the saved app context. Topic and phrase expansion connects ordinary problem descriptions to relevant research terms. Selection is local keyword/topic ranking, not embeddings or live browsing, and adds no model call. Source notes are delimited data with exact citation URLs and evidence labels. Reference-only links and unverified leads are excluded from this additional lookup; the older curated persona pack remains present and is not retroactively fully verified by this feature.

The browser gets source metadata, not the note bodies. The dossier defaults to sources with notes, supports title/topic search, and can reveal all indexed links. Chat history and API-key handling are unchanged. This is a versioned file-based knowledge library; no hosted database, automated research feed or new user-data storage is introduced.

## Updating

Automatic publication (29 October 2026): approved persona/roster knowledge changes pushed to `main` now trigger the **Update knowledge index** workflow. It embeds only new/changed passages, reuses the existing index, and deploys both together. Wait for the workflow before reporting an update live. Failures preserve the existing index and use keyword fallback for missing passages; check the run summary. See `docs/context-retrieval.md` for current hybrid retrieval, budgets and retry instructions; the counts and retrieval description above are the earlier research snapshot.

Edit a persona's `library.json`, keeping one document per canonical URL, then run `npm run founders`. New checked notes should contain a faithful short paraphrase, exact URL, content type, check date, reliable publication date when available, and attribution/metric caveats. Use `reference` or `secondary` if content has not been extracted. Do not copy full third-party articles into this library. Do not treat Grok summaries as first-person quotations. The build validates IDs, URLs, dates and evidence types and generates public metadata plus the server-only knowledge module.

## Coverage at this snapshot

| Persona | Indexed links | With notes/excerpts | Original checked |
| --- | ---: | ---: | ---: |
| Zach Yadegari | 47 | 18 | 0 |
| Henry Langmack | 9 | 5 | 5 |
| Blake Anderson | 60 | 37 | 0 |
| Matt Moss | 12 | 2 | 2 |
| Jake Mor | 42 | 4 | 4 |
| Roy Lee | 58 | 14 | 0 |
| Alex Slater | 57 | 20 | 0 |
| Connor McLaren | 40 | 3 | 3 |
| Sarah Perl | 40 | 1 | 1 |
| Nicole | 20 | 4 | 4 |
| Lucas | 52 | 7 | 7 |
| Aaron Paul | 18 | 6 | 6 |
| Ernesto Lopez | 28 | 3 | 3 |
| Jay Raavi | 7 | 2 | 2 |
| Michael Que | 46 | 5 | 5 |
| Nikita Bier | 45 | 14 | 0 |
| Jack Friks | 7 | 5 | 5 |
| Adam Lyttle | 26 | 4 | 4 |
| George Lampropoulos | 40 | 3 | 3 |
| Max Hirsch | 114 | 73 | 0 |
| Marc Louvion | 10 | 8 | 8 |
| Mau Baron | 8 | 4 | 4 |
| Ilias Ism | 16 | 7 | 7 |
| Hunter Isaacson | 9 | 5 | 5 |
| Josh Mohrer | 6 | 2 | 1 |
| Jesse Venticinque | 5 | 2 | 1 |
| Guillem Ros | 6 | 3 | 2 |
| Patrick Stuart-Constant | 8 | 5 | 3 |
| Anada Lakra | 9 | 6 | 4 |
| Luke Martin-Fuller | 5 | 2 | 1 |
| Yves Benchimol | 5 | 3 | 2 |
| Alex Vech | 6 | 4 | 2 |
| Lino Leighton | 7 | 5 | 3 |
| Julia Pintar | 12 | 9 | 4 |
| Matt Epstein | 10 | 8 | 3 |
| Tibo Maker | 13 | 13 | 3 |
| Pieter Levels | 11 | 9 | 4 |

## Think Media Podcast on YouTube

The entire [Think Media Podcast channel](https://www.youtube.com/@ThinkMediaPodcast) is a source for YouTube channel strategy. Confirm the speaker and lesson format in each recording. Sean Cannell’s direct-to-camera teaching and solo keynotes go to his library. An interview or panel goes to shared marketing knowledge under YouTube, with the advice attributed to the individual speaker. Another teacher’s solo episode also goes to shared knowledge. A short excerpt of an interview keeps the original interview attribution. If a speaker or format cannot be established, keep the upload as a lead. Channel branding, titles and descriptions are insufficient.

Prefer recent uploads that teach a different decision from those already filed. As of November 7, 2026, eight distinct Think Media uploads have published notes: four in Sean’s library and four in shared YouTube knowledge. The founder refresh checks Sean’s source policy at extraction and verification.

- [Dr Plants interview](https://www.youtube.com/watch?v=iYPcnhNNjW0) belongs to general YouTube knowledge. Dr Plants describes how he tests the opening with individuals. He also describes an outlier-inspired spectacle as his weakest video. [Victor Guo](https://x.com/victorgu0/status/2117693795076854052) uses repeated small-account outliers to select formats for shorter, repeatable productions. This is a difference in production time, audience and goal. The shared note proposes a comparison with a fixed budget and a returning-viewer guardrail. [Julia Pintar’s Playkit recap](https://playkit.substack.com/p/playkits-october-recap-the-bar-for) also describes reducing posting frequency to improve the idea and edit in app UGC campaigns.
- [Sean’s book lesson](https://www.youtube.com/watch?v=pKT5p7RnMbY) credits [Patrick Hanlon’s framework](https://www.simonandschuster.com/books/Primalbranding/Patrick-Hanlon/9781451655315). Sean supplies the Think Media examples. Rob Hallam’s [continuing public story](https://x.com/robj3d3/status/1991098552722812990) complements this approach. Sean adds a concrete action viewers can repeat together. The persona portrait is a frame from Sean’s lesson at 09:00.
- [Sean’s solo keynote](https://www.youtube.com/watch?v=mCk41eTXdmo) covers focusing an early channel, delegating one production task and evaluating opportunities. The notes use his onstage teaching, excluding the inserted ad. His advice on handing off an isolated production task complements [Tibo’s account of using freelance help and product partners](https://www.tmaker.io/blog/productivity-as-a-dad) to reduce reliance on daily founder attention.
- Nathan Eswine identifies himself in [the channel audit](https://www.youtube.com/watch?v=i68QR3MN7Ms) and [the client-inquiry lesson](https://www.youtube.com/watch?v=FRdgtvHjxOY). Both belong to general YouTube knowledge. The latter complements the [Bannerbear product case](https://www.bannerbear.com/blog/one-year-of-marketing-a-saas-from-10k-to-20k-mrr/), where visitors could try the promised output before signing up. The product case has a different acquisition surface. It supplies no YouTube CTA timing or conversion benchmark.

### Recent additions checked November 7, 2026

- Sean’s [November 2 goal-setting Short](https://www.youtube.com/watch?v=w7CZ8HyRNBo) applies [Todd Henry’s goal framework](https://www.toddhenry.com/dieempty) to an individual creator. It adds a way to turn a long-term subscriber target into work for today. Nathan’s [channel audit](https://www.youtube.com/watch?v=i68QR3MN7Ms) instead uses previous uploads to choose which topics deserve another video.
- Sean’s [October 30 AI search lesson](https://www.youtube.com/watch?v=nnjVrqd0t4I) complements [Ilias Ism’s repeatable prompt panel](https://il.ly/blog/aiseotracker). Sean adds a production decision: make one buyer comparison and chapter the questions that follow it. The [November 3 Short](https://www.youtube.com/watch?v=BLtzO6TDfKY) repeats the buyer-question advice and is not counted separately. No ranking or citation lift was verified.
- In the [November 5 interview](https://www.youtube.com/watch?v=wvCEyy3odI8&t=1330), Ruslan KD describes deciding whether a published video is worth repairing. [Matt Epstein](https://x.com/mattepstein/status/2077486346181226800) also pairs packaging with the opening. Ruslan adds the decision to leave a deliberately niche video alone or give a slow podcast more time. For a reach video, test one packaging change with comparable traffic and check retention as a guardrail. No direct conflict found in the material checked.

## Module 5 and Karol's phone-farm comment — 12 November 2026

David's owner-supplied French course text "Module 5 — Chauffer ses comptes et publier à grande échelle" is distilled into David Attias's persona as course methodology. It covers three warm-up options (yourself, rented remote iPhones, Pamba managed accounts), profile setup, replicating proven formats with Claude, a format library, slideshow and video formats, a comment keyword with a two-message DM, Instagram trial reels, cross-posting, AI labels, per-account campaign links and restriction recovery. The private document link is not published. Vendor prices are dated quotes. Platform thresholds and label rules are unverified course claims. Device or network steps meant to evade a ban are not imported as advice. Karol's private Discord comment, that a phone farm takes several engineers around the clock and vibe-coded or generic phone-use setups will not scale, is attributed to him in his persona as a private, vendor-side opinion. It sits next to his public build-versus-buy and proxy posts. The module's claim that Karol passed one billion views before Pamba is unsourced: Pamba's site reports 500M+ all-time Pamba views and a 24¢ CPM. Details are in `content/research/david-attias-2026-10-29.json`.

## David's 100-downloads-a-day live — 19 November 2026

Filed as "David Attias persona / acquisition before conversion / 100 downloads a day" in `content/founders/david-attias/persona.md`. Source: the owner-supplied recording of David's French live for the Cash App community on November 19, 2026, read from its automatic transcript on November 20 (the Claude-made slides were not available). The rule: once the app is live, reach at least 100 downloads a day before optimizing onboarding, the paywall or the feature set, except for bugs or one missing viral feature, because 20–30 a day gives too little data. It also records his channel comparison, the iPhone farm (about $4,100–4,500 for 20 phones the first month, with ALI Remote and Pamba as rented or managed alternatives), content costs, a 3–4-day TikTok warm-up with a 10-day one-post ramp, the variation and revenue feedback loop and the bio-link check. Comparison: consistent with his earlier 100-posts, views-versus-downloads and funnel-diagnosis posts; his newest statement on warm-up length and influencer returns; a preserved disagreement with Desmond Ho and Sylvain Gauchet (organic as validation, paid to scale) and a higher paid-learning bar from Thomas Petit. Proposed test: cost per paying user and payers per 1,000 views, farm cohort against Meta cohort, same app and market, four weeks. Member names, disparaging remarks and ban-evasion steps were not imported. Details are in `content/research/david-attias-2026-10-29.json`.

## Karol on proxies versus SIM-backed phones — 19 November 2026

Filed as "Karol Zdebel persona / account operations / proxies versus phones with real numbers" in `content/founders/karol-zdebel/persona.md`. Source: a Discord community channel screenshot supplied by David on November 19, 2026 (date divider cropped, not publicly verifiable). Karol says a $600 Pamba plan is six accounts a month on three recent iPhones with US data SIMs and real numbers, no proxies, and that Pamba loses money on most customers for a month or two; a ~$60 proxy gives data only, so no Meta or Gmail accounts without a number; and a Gmail sign-up that asks you to send an SMS, instead of receiving one, means Google already distrusts the network, with other platforms seeing the same flags. Comparison: consistent with his November 7 proxy and SIM posts and his November 10 $100-per-account pricing (which replaces the September $150 bundle under the recency rule); direct conflict with yanme's September 15 CPM model that budgets a $4 residential proxy and $0.05 SMS verification, preserved with both links. Next step that would settle it: reach and restriction rates by network type on the same content. The SMS-direction reading and shared-flag claim are Karol's inference; the Gmail check is recorded as his argument, not as an account-creation step. The screenshot holds no chart worth saving.

## Alex Slater: six-hour app blueprint (15 November 2026)

Filed as “Alex Slater persona / consumer subscription apps / idea to scale playbook” in `content/founders/alex-slater/library.json`, under IDs beginning `slater-blueprint-`. The source is Alex’s solo YouTube video [no one teaches this, so I’m leaking my $7.5M app blueprint (6+ hours)](https://www.youtube.com/watch?v=FvY8RZHTwTU), published November 14, 2026. The complete automatic English captions (6h22m) were read; the captions render QUITTR as “Twitter”. On-screen charts, dashboards and screenshots were not inspected, so no visuals were saved; a later pass could extract the Superwall, PostHog and meme-post frames, cropping out the webcam. Twenty-eight timestamped notes are labeled `verified` (original transcript read and paraphrased); every figure in them is Alex’s own and unaudited, and the video sells his paid mentorship.

The comparison found mostly complementary and duplicate evidence: the creator-deal terms repeat the February 2025 joint interview, and the hiring lesson repeats his December 2025 post with different durations. Context-dependent differences are recorded in his persona: three creator-pay models for different channels, onboarding obsession versus later “stop tinkering”, and Jack Friks’s case against long onboarding for apps without a painful problem. Open conflicts: Rift revenue (“50K a month” versus about $1K a day and unprofitable) and QUITTR still cash-flowing versus the unavailable U.S. listings checked November 3. Tactics he describes but Sauce does not coach (posing as a user on Reddit, a false “one-time” offer, a static analysis screen, competitor names as keywords, fake news-style memes) are marked as history in the notes and persona boundaries.

## David's October 2026 Live Formation replays — 21 November 2026

Filed as "David Attias persona / his own paid live trainings, October 2026 / idea validation, viral design and sharing, App Store screenshots, four-hour MVP" in `content/founders/david-attias/library.json` (nine `verified` notes with IDs starting `live-2026-10-`), a persona section and four decision scenarios. Source: three French lives David gave in the paid Cash App Elite community on Skool ("Lives et Rediffusions" › "Live Formation"): "Valider ton idée avant de développer" (October 15), "Comment faire un design viral ?" (about October 22, posted October 23) and "Coder une App en 4H, c'est possible" (posted October 30). Loom's automatic French transcripts were read in full in David's signed-in Chrome; no audio was downloaded. Raw transcripts stay outside the repository; the notes link to Sauce's summary page `public/research/david-attias-live-formation-2026-10/source-notes.html`, not to the members-only recordings. Slides, screen share and the attached PDFs were not seen, and each transcript stops before the end of its video, so no visuals were saved.

They add his pre-code niche checks (rising search, videos above 100,000 views, two to four competitors near $100,000 a month with recent one-star reviews about bugs or broken promises), identity as the reason people share, design references from top-earning apps through Mobbin or Screens Design, outcome-first screenshot copy, a four-hour MVP scope and workflow, and Q&A answers on Android pricing, churn sanity checks, Meta objectives and TikTok Spark Ads. Comparison: duplicate of his Module 2 sharing principle; complementary to his store-roast rules, Alex Slater's Mobbin references and Mau Baron's Spark Ads system; context-dependent against Josh Mohrer's November 6 move from React Native to native code. Two conflicts within David's own statements were settled by the recency rule: his November 7 clarification (original copy, colors, imagery and flows; no close copy in public) outranks the October "copy as close as possible" lines, and his November 19 "about 50 a week" Meta threshold outranks the October 22 "50 per day". Proposed tests and hashes are in `content/research/david-attias-live-formation-2026-10.json`. He is an Adapty employee, so his Adapty statements are not independent; all figures are his own.

## David's November 19, 2026 live as a citable note — 21 November 2026

Filed as "David Attias persona / his own paid live, November 19, 2026 / distribution before funnel optimization" in `content/founders/david-attias/library.json` (one `verified` note, `live-2026-11-19-100-downloads`), linking to Sauce's summary page `public/research/david-attias-live-2026-11-19/source-notes.html`. The content was already imported into his persona on November 20 from the owner's recording (automatic French transcript, slides unavailable); this note only makes the 100-downloads-a-day rule, its funnel order and its two exceptions citable by the course. Comparison: consistent with Alex Slater's download milestones (1, 10, 100) and Jack Friks's report of 60 to 100 downloads a day from millions of monthly views; no conflict found. It is David's teaching view, not a measured experiment. The course now places the App Store page and organic growth (to 100 downloads a day) before the first-session and paywall steps, with a chapter "Not before 100 downloads a day" opening the first-session step. `npm run knowledge:answers -- --mentor=david-attias` on the rule: 1/1 pass.

## David's attribution deck — 22 November 2026

Filed as "David Attias persona / his own teaching deck for mentored app makers, November 2026 / app attribution without ads" in `content/founders/david-attias/library.json` (five `verified` notes with IDs starting `deck-2026-11-22-`), a persona section and three decision scenarios. Source: the 31-slide French deck "Attribution pour apps" David presented in a Cash App live for the group he mentors, supplied as a PDF; Sauce publishes summaries only (`public/research/david-attias-attribution-2026-11/`). Provenance, source checks and comparison: `content/research/david-attias-attribution-2026-11.json`.

It adds his three crossed signals (a campaign link per account, a keyword or code per account, the "How did you hear about us?" question), one account name followed from the video to the revenue, a weekly per-account table, attribution versus analytics tools, influencer dashboards, and web-to-app and app-to-web economics. ATT 35%, Apple's five-download campaign threshold, SegmentStream's 85-95% and the AppsFlyer and Adjust free tiers were confirmed at their sources; the "75% of installs without a source" figure was not found and is labelled unverified. Course: new organic chapter "Attribution: know which account brings payers", and the paywall web-to-app chapter updated.

## Adapty Attribution sales deck — 22 November 2026

Filed as "Adapty Meta Ads persona / vendor sales material, November 2026 / attribution: subscription ROAS per creative, predicted payback, qualified-trial and predicted-LTV signals" in `content/founders/adapty-meta-ads/library.json` (`adapty-attribution-sales-deck-2026-11`), one decision scenario and one sourced principle. Source: Adapty's four-page sales deck supplied by David, read in full; its claims match adapty.io/attribution and the Welmi case study. Dashboards are demo data; Welmi's $60K to $200K+ MRR and Appsolut's quotes are self-reported (Appsolut was not found on Adapty's public pages). No image was saved: the pages are promotional mock-ups with demo data.

Comparison: complementary to Marcus Burke's trial cutoffs (15% of cancellations within 10 minutes, 30% by hour 10 for one client) and Gessica Bicego's qualified trials and predicted-LTV value signals, with her condition that signal engineering comes after product-market fit and spend; consistent with David's June 2026 X post on 24-hour trials, predicted LTV and day-three forecasts, and with his November 22 deck pricing Adapty Attribution per attributed install. Context-dependent with the course's "judge ads on matured cohorts" rule: forecasts serve to cut clear losers early, matured cohorts confirm winners. Next step proposed: on one Meta campaign, compare a 24-hour qualified-trial event with the app's own cancellation-time cutoff, judged on cost per paying subscriber at day 30, with daily optimization events as the guardrail. Course: two paragraphs added to the paid step (Meta signals and trustworthy numbers); personalized flows per creative left out, already taught as promise continuity.

## Adapty Attribution as an MMP replacement — 24 November 2026

Filed as "Adapty Ads persona / vendor product description, November 2026 / attribution: replacing or keeping an MMP, ad-network connections, tracking links and One Link, Apple Search Ads, web funnels, SDK setup" in `content/founders/adapty-meta-ads/library.json` (`adapty-attribution-mmp-setup-2026-11`), one decision scenario and one sourced principle. Source: Adapty's own description of Adapty Attribution, supplied by David, checked claim by claim on November 24, 2026 against [adapty.io/attribution](https://adapty.io/attribution/) and the docs ([overview](https://adapty.io/docs/adapty-user-acquisition), [tracking links](https://adapty.io/docs/ua-tracking-links), [integrations](https://adapty.io/docs/ua-integrations), [SDK setup](https://adapty.io/docs/user-acquisition), [attribution data](https://adapty.io/docs/ua-attribution-data), [FunnelFox](https://adapty.io/docs/ua-funnelfox), [web pixel](https://adapty.io/docs/ua-web-pixel), [AppsFlyer](https://adapty.io/docs/appsflyer), [Adjust](https://adapty.io/docs/adjust), [Branch](https://adapty.io/docs/branch), [Tenjin](https://adapty.io/docs/tenjin)); no page is dated. Confirmed: Meta, TikTok and Google Ads connected by OAuth with spend pulled in, custom tracking links for other networks, One Link, Apple Search Ads without a link, FunnelFox, Stripe, Paddle and web pixel, revenue from the purchases Adapty already processes, the `adaptyAttributionEnabled` flag (off by default from SDK 4.1), no API keys beyond the public SDK key, $0.04 per attributed install above $5K tracked revenue. Corrected or unconfirmed: refunds are confirmed only for Stripe and Paddle web purchases; "keep your MMP and compare" conflicts with the AppsFlyer page, which says Adapty accepts one attribution source per profile and to turn off other attribution integrations; the Attribution pages never mention ATT, IDFA or the matching method (only "probabilistic signals" in the FAQ; Apple Search Ads is called device-level and deterministic); deferred deep links are documented for iOS and Android. On November 24 David shared two answers from Adapty's internal assistant (Clawdapty). Following its own split, only the general level was imported, labelled as Adapty's account and not public docs, pending its Attribution team's confirmation: Android matching is exact through the Google Play install referrer; iOS matching is modelled from network and device signals without the IDFA, so it works with or without ATT consent; revenue is exact. Left out on purpose: scoring rules, match windows, thresholds, the iOS fallback method, and any SKAdNetwork or AppLovin/Unity support claim. A second decision scenario covers the ATT question. No image was saved: the pages hold product screenshots and code, no chart that answers a decision.

Comparison: complementary to the November 22 sales deck note (same product, signals and prediction) and to David's November 22 tools slide (Adapty enough for organic growth and subscriptions). Context-dependent with David's rule "an MMP only with ads on several networks" and Carl's "an MMP first": Adapty covers Meta, TikTok, Google Ads and Apple Search Ads natively, so several networks among those do not by themselves call for an MMP; an MMP earns its place for networks or reporting Adapty does not cover. Next step proposed: before running Adapty Attribution beside AppsFlyer or Adjust, ask Adapty in writing which source wins on a profile, then compare one campaign's attributed installs and day-30 subscribers in both tools for two weeks. Course: one paragraph added to the organic step's "Attribution tools, analytics tools, and when to add them" sub-chapter; no quiz change (the chapter already has six questions).

## David's iPhone-farm call — 23 November 2026

Filed as "David Attias persona / his own call with an iPhone-farm operator, November 2026 / account farming" in `content/founders/david-attias/library.json` (four `curated` notes with IDs starting `call-2026-11-23-`), a persona section and three decision scenarios. Source: the Granola AI notes of David's November 23, 2026 call with Gia, an operator running a self-hosted iPhone farm, read in full in his Chrome (no transcript); Sauce publishes summaries only (`public/research/david-attias-farm-call-2026-11-23/`). At David's request, everything about the automation product discussed (GhostFarm) was left out; ban-evasion steps were not imported. The notes cover four ways to post at scale and their cost (Pamba's price taken from Karol Zdebel's newer $100 per account), API versus manual posting, 5 accounts per phone (8 allowed, bans from 6), ban isolation per account, iPhone versus Android, zero views versus the 300-700 plateau, cadence, outliers and Instagram versus TikTok. Comparison: complementary with yanme (5 per phone, cadence ceiling), Alexis Hedley and David's own shadowban advice; context-dependent against Pamba's and Module 5's one account per phone and Mosseri's Trial Reels rule; direct conflict, preserved, on posting without SIM cards versus Karol Zdebel and David's SIM-per-phone setup, with a proposed test. Course: new sub-chapter "Several accounts: phones, accounts per phone and cost" and a shadowban paragraph in the organic step's volume chapter. Provenance: `content/research/david-attias-farm-call-2026-11-23.json`.

## Gump viral format library: 71 edits in nine families — 28 November 2026

Filed as "shared general knowledge / organic short-form video / viral format library: 71 edits in nine families (Gump)" in `content/research/marketing-knowledge.json` (ten `verified` notes with IDs starting `gump-viral-formats-`: one overview and one per family). Source: the "Viral formats" wall of [gump.io](https://gump.io/), which David shared on 28 November 2026 asking for a Sauce page explaining why each format is good, for the formats to join the viral-format knowledge and for an X article with the images. Gump is a paid tool that finds viral videos and applies their edit to your footage. The public record of each of the 71 formats was read that day (name, Gump's description of the edit, creator, view count, a 3-second preview); the full videos were not watched. The library is undated, so the notes carry a check date only.

What it adds: 71 named edits with one example and its view count each (57 on TikTok, 14 on Instagram; 39 above 1 million views, 11 above 10 million, from 55K to 78.3M), grouped by Sauce into nine families: two takes side by side, paid vs free, sorting into columns, three tiers, levels and ladders, scores out of 10, rankings and tier lists, steps and tables, illustrated talking head. The descriptions of each edit are Sauce's wording; why each format holds attention and how an app can use it are Sauce's reading, labelled as such in every note. Gump's own descriptions stay in `content/research/gump-viral-formats-provenance.json`.

Comparison: no direct conflict found in the material checked. Complementary with Robin Dormion (filed the same day; he demonstrates his method inside Gump and names its universal formats as his third layer), Jeremy Pitault's seven formats, Victor Guo and Tuan Le. A one-example library is below Dormion's bar of 3 videos above 100K views before copying a format, and its raw views are not Jake Coppen's outlier multiples: both are recorded as limits. Context-dependent with Martin Wang (copy the reason, not the surface: three near-identical rating edits by three dermatologists have 229K, 1M and 2.7M views), Briar Cochran (get away from the talking head) and Pitault (the most viral app videos film the app on a real phone, often with no face). Two tests are proposed in the provenance file: same ten subjects in two edits of one family, and talking head against phone-in-hand for an app.

Images: 71 stills (one frame of each 3-second preview, 360x640 WebP) for the page and nine family grids attached to the family notes, under `public/research/gump-viral-formats/`; nothing was added to any frame. TikTok's own counters, read the same day for 55 examples, were equal to or above Gump's. Course: one paragraph in the organic step ("Borrow why a format works, not its surface"); the family catalogue stays out of the course and lives on the new Learn page `/viral-formats` (`src/lib/seo/viral-formats.ts`, checked against the notes and the provenance by `tests/viral-formats.test.ts`).

## David Park's creator playbook, summarised by Matt Gittleson — 28 November 2026

Filed as "shared general knowledge / creator and influencer marketing / David Park's Jenni AI playbook as summarised by Matt Gittleson" in `content/research/marketing-knowledge.json` (two `verified` notes with IDs starting `david-park-creator-playbook-`, one per page), and in two mentor libraries: Matt Gittleson's (`david-park-creator-playbook-2026-11-27`, his own post) and David Park's (`gittleson-playbook-summary-2026-11-27`, labelled secondhand). Source: Matt Gittleson's [X post of 27 November 2026](https://x.com/mattgittleson/status/2126411881674125369), which David shared on 28 November. Both authors were already Sauce mentors. The post text and its two images (two pages of text, David Park tagged on both) were read in full; replies were not read.

What it adds: a ladder by revenue (copy proven formats at $20k MRR, original content about the product's pain point at $100k MRR, winning formats spread across a creator network at $1M MRR); the point that a copied competitor format is often near the end of its life; UGC run as a small company with its own data and owner; and Matt's report that David regretted pausing UGC to diversify, re-tested in 2025 and reached 148 active creators, 3,800 videos and 35.6M views in roughly 90 days, then $1M MRR in April 2026. Those last points have no public statement by David that Sauce found, so they are labelled as Matt's report, and David's 2024 channel order stays his last first-hand position under the recency rule. Matt runs a UGC agency, which the notes state.

Comparison: most of the post restates David Park's own [X article of 12 May 2024](https://x.com/Davidjpark96/status/1789773192435060737), which was re-read in full; his library note `growth-channel-playbook` now carries the article's own figures ($4000 for 20 videos a month on a new dedicated account and 7 million+ impressions, 30 million versus 50k views, the "POV you have an essay due" series at 300 million+ views and over half a million dollars, 48 versus 55k followers); its `curated` label is unchanged. Matt's wording differs in places ("ten" failed partnerships where David wrote "several"). No direct conflict found in the material checked. Complementary with Hector Serrano, Praktika, Andrew Shin's fresh brand accounts, Victor Guo and Matt's own earlier notes. Context-dependent with Alex Olim (app never on screen), Nick Lawton (view-gated pay), Jake Coppen and Robin Dormion (start from copied formats). One difference is unresolved: "copycats exhaust a format" against Dormion's formats that last months with new hooks. Two tests and the next step (find David's own statement on pausing UGC) are in `content/research/david-park-creator-playbook-provenance.json`.

Images: both pages saved losslessly under `public/research/david-park-creator-playbook/`, attached one per note, basis `self-reported`. Course: three paragraphs in the organic step (finding creators, pay, repeating a winner) and one quiz question. Four shared and three mentor quality scenarios, and a regression test.

## Denis Kim: the creative system of large DTC advertisers — 4 December 2026

Filed as "shared general knowledge / paid ads creative strategy (Meta) / creative system at large DTC brands" in `content/research/marketing-knowledge.json` (five `verified` notes with IDs starting `denis-kim-`). Sources: Denis Kim's [X post of 3 December 2026](https://x.com/_deniskim/status/2128577885900353799) with its 26:15 video (transcribed locally and read in full, frames inspected) and the post it quotes, his [30 November 2026 post](https://x.com/_deniskim/status/2127518193497346331) (read in full). No persona was created.

What it adds: "ascension rate" (the share of a month's ads reaching each spend step) next to win rate; three variables to recombine (mechanism, script structure, visual format) and his 300-combination arithmetic; market diversity versus executional diversity, tied to his picture of how Meta shortlists ads; an opportunity map and a format gap analysis from the whole market down to the account; strategist pods with a quality-control editor, accountability on incremental spend and a weekly bet cadence; reading the mix by angle and format with new-visitor share and spend concentration.

Comparison: no direct conflict found in the material checked. Near-duplicate team structure with Jamil Rashid (`jamil-rashid-creative-team-pipeline-daily-updates-2026-11-22`), kept as a second practitioner's account. Complementary with Hamza Alsamraee's hit rate, Hector Serrano and Gessica Bicego on creative diversity, and Jamil's research engine. Context-dependent with Jamil's single hero mechanism (Denis multiplies mechanisms for a multi-benefit product at very large spend) and with Alex's "iterate the winner first" rule. New-visitor share is a proxy, weaker than the incrementality testing in Gessica's measurement note. Limits: DTC supplements at $400K to $1M a day, not apps; track record self-reported; both tables are dummy data; he sells consulting.

Images: eight slides saved losslessly under `public/research/denis-kim-creative-system/`, webcam excluded. Course: two paragraphs in the paid step (`creative-testing`), on concentration by angle and format with ascension rate, and on the two kinds of diversity with the gap grid; the team note stays out of the course (an org chart for large teams). Five shared quality scenarios and a regression test. No live check was run.


## Doomers AI: launch-day distribution on X (6 December 2026)

Filed as “shared general knowledge / product launch / launch-day distribution on X” in `content/research/marketing-knowledge.json`, under IDs beginning `doomers-` (five `verified` notes). Dave shared the pages as launch-strategy knowledge for GimmeTheSauce; no persona was created. Sources: Doomers AI's [Product Launch Strategy guide](https://doomers.ai/guides/product-launch-strategy), [/playbook](https://doomers.ai/playbook), [/thesis](https://doomers.ai/thesis), the [guides](https://doomers.ai/guides) and [breakdowns](https://doomers.ai/breakdowns) indexes, and four breakdowns (Pine Computer, Skyfall SKY-001, Mubit, Grok Bot changelog), read in full as text on 6 December 2026. No page shows an author or publication date.

- Launch-day timeline: founder posts first, 50–100 people engage in 10 minutes, carriers at 15 minutes, founder answers every comment for an hour, second wave at 4 hours, follow-up at 24 hours, DMs at 48 hours.
- Carriers: pick by median views, not followers; a different angle per account; warm-up at T-2; competitor exclusivity; paid-partnership label.
- Positioning: one sentence with the job, the buyer and a measured edge, arguable enough to start replies; map the buyer's ~200 trusted accounts.
- Cadence and measurement: impressions peak within 48 hours; ship on a cadence (Higgsfield, six releases in four months); measure qualified inbound per carrier, credible reposts, median views, reply quality.
- Small founder accounts (340–1,200 followers) reaching 3–24M views by leading with an argument or benchmark.

Evidence limits: Doomers AI sells paid creator distribution on X; figures are its own, unaudited, with no method or failed launches published; X-only. Early engagement must stay genuine (X forbids coordinated inauthentic engagement). No image saved: the pages read are text and tables. Comparison: no direct conflict; complementary with Ayman's top-100 launch videos, Matt Epstein, Andrey Chernyshuk, Touch Grass, Mubbu and An Nayal; context-dependent with Ayman's like-rate check on bought reach (a paid-versus-unpaid first-wave test is proposed) and with Rhys Kentish on posting time. Details in `content/research/doomers-launch-strategy-provenance.json`. Three shared scenarios check retrieval. Course: one paragraph added to “Launch posts on X” (organic step); the carrier, positioning and measurement notes stay out of the course because they assume a paid creator network or B2B buyers.
