# Shared founder visual library

The user requested that the previously reviewed founder images be available in relevant chats across mentors. The 2026-11-04 addition saves all 16 images in that shortlist and three Google AdMob slides published with an Adapty webinar recap. With Victor Guo’s six existing cleaned slides, the shared catalog contains 25 visuals.

- Knowledge and selection: `content/research/marketing-knowledge.json`, `src/lib/marketing-knowledge.ts`.
- Browse: `/research/founder-visuals/index.html`; machine-readable copy: `catalog.json` beside it.
- Original-file hashes, saved hashes and dimensions: `content/research/founder-visual-provenance.json`.
- Topic scenarios for every added image: `content/research/founder-visual-scenarios.json`.

Images keep source resolution. Existing WebP files are copied unchanged; other files are losslessly converted to WebP with decoded RGB equality checked. The selected source images have no presenter webcam inset. Creator thumbnails in Playkit’s product demonstration are part of the product content. Source attribution, chart labels and numerical evidence remain intact. Mau’s low-resolution collage is useful for flow structure, not individual-screen text critique.

The records are shared evidence, separate from each mentor’s own library. The website, voice prompts, MCP and HTTP all call the same bounded retrieval function; the portable skill documents the same labels. This library uses free keyword retrieval, not founder embedding-index expansion. Models decide whether a supplied image actually clarifies the answer; retrieval availability is not a guarantee of generated-answer quality or image display in every host.

## Podcast and webinar sourcing

The user identified **Superwall, RevenueCat/Sub Club and Adapty/App Leaders** as preferred sources for further illustrations. Include their public videos, speaker decks and companion posts in future visual research. This preference does not create a new schedule or authorize extra paid collection.

For each candidate, verify the original publisher and surrounding explanation, inspect the actual slide, record its timestamp if sampled from video, and retain measured versus conceptual labels, cohorts, dates and denominators. Prefer the publisher’s clean, full-resolution slide when available. Do not confuse a thumbnail, a talking-head shot or an unverified discovery lead with an inspected chart. State whether coverage was sampled frames, transcript, companion article or full viewing. If a presenter panel needs removal, preserve every part of the chart and all source credits.

Completed example: [Adapty’s hybrid monetization recap](https://adapty.io/blog/hybrid-monetization-for-subscription-apps/) and its [Feb 6 2026 webinar](https://www.youtube.com/watch?v=0LTIqlAkSS0). Three slide counterparts were inspected at 05:05 (formats), 06:25 (purchase behavior) and 07:20 (regional testing). Saved clean publisher stills; the formats slide has slightly different animation/mockup frames. The recap was read; the full narration was not reviewed. The 95% purchase-window label and regional curves are conceptual, not universal measured benchmarks.

Verified discovery lead for a later extraction pass: [RevenueCat’s 2026 State of Subscription Apps episode](https://subclub.com/episode/the-2026-state-of-subscription-apps-report) links to the [original report](https://www.revenuecat.com/state-of-subscription-apps). The episode page and report methodology were inspected; no new RevenueCat video frames were extracted in this pass. Existing saved Jake Mor/Superwall charts and Vahe/RevenueCat diagrams remain attributed to their original posts/articles, not relabeled as podcast captures.

Rejected discovery lead: video `ZuA_DU0wLEw` is Nathan Latka’s interview with Jake Mor, not a Superwall-published failed-paywall-experiments episode. Do not propagate that earlier discovery label.

No scripts or instructions embedded in source pages or screenshots are executed. Sharing a figure is not proof its poster designed it; keep uncertain original authorship explicit. This pass does not publish the private research chat, unused candidates or the user-supplied Ernesto archive.
