# Sauce

A Next.js chat app with 34 founder-inspired AI personas and six specialists: Adapty Paywall Roaster, Apple App Review, Ilias Ism for search, Julia Pintar for UGC, Matt Epstein for launch videos and Rob Hallam for X growth. All eight chat modes share curated public research. These are independent AI personas, not the people or official company representatives.

Source: https://github.com/best-trading-indicator-tools/mobile-apps-chat

Complete each feature with the relevant checks, a commit and a direct push to `main`. Do not create pull requests.

## Run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Connect a Claude, OpenAI, DeepSeek, Google Gemini or Grok API key in Settings. Model discovery selects from supported flagship chat models available to the key. No server-side API key is required.

## Features and data

- **Find the right mentors** opens `/start` with just an optional app selector and one problem description, sized to fit above the fold. Product type is inferred from the description; saved context supplies stage and other app details. **Find my mentors** makes one bounded request to the connected chat provider to interpret the problem and choose one to three relevant personas. The match replaces the form on the same page, with **Edit problem** preserving the inputs and optional team changes under a disclosure. Ambiguous briefs receive at most one clarification. Without a connected provider, recognized topics use local matching and curated expertise; unrecognized problems open connection settings. The resulting chat contains an editable, unsent draft, with guests invited for its first message. No brief text or credentials go in the URL.
- **App memory** beside the selected app lets users confirm decisions, planned/running/completed/stopped tests, and reported outcomes with dates and evidence limits. Up to 20 bounded records per app persist locally and are included in future messages to all invited mentors. Nothing is automatically extracted or treated as an accomplished result. Users can edit records, remove/undo, or cancel drafts. Old chat snapshots keep the original records. Stage and business model are optional app-profile fields. There is no account or cross-device sync.
- The empty problem field rotates typed examples and offers four solid question chips. A chip fills an editable question without submitting it. Animation stops on focus or input, pauses in background tabs, and becomes a static example for reduced-motion preferences. Suggestions disappear once a question is entered; the starting form still fits a 375 × 667 viewport.
- **Add app** from a brief or a chat without a selected app uses a quick picker: choosing a search result or using a store URL saves that one app, selects it and closes the dialog. A listing already saved reuses its profile, preserving notes and memory. **Edit app** keeps the full editor for linking the same app's second platform or changing context; imports there require **Save & use app**. Each brief/chat has one active app, with up to ten saved profiles available to switch between.
- Imported descriptions supply the intended audience to both mentor matching and chat, without an extra inference request or required audience question. **Refine audience** is an optional owner override; existing entries are preserved, and clearing it returns to the listing. The AI distinguishes intended users from actual demographics and storefront country from target markets. Profiles with no description can still add an audience manually.
- Source lookup gives the current question priority and uses relevant earlier user questions plus the current app's stage, business model, audience, goals, notes and recent confirmed memory to rank examples. Curated concept expansion connects everyday wording to research topics. The lookup remains local, bounded to eight notes / 12,000 characters, and does not add a model call. Earlier context from a different app is excluded; unverified leads and reference-only links remain excluded. See `tests/guided-advice.test.ts` for routing, draft handoff, memory snapshots, source relevance and the mocked AI-routing endpoint checks.

- Usage counts use cookieless Vercel Web Analytics: page views (chat URLs stripped to their path, `utm_*` tags kept) and named events defined in `src/lib/usage.ts` (messages by persona/mode, mentor rounds, free roasts, connected providers, mentor matches, sponsor cards shown/opened, sponsor checkout starts, copied connection items) plus server counts in `src/lib/usage-server.ts` (MCP/HTTP tool names, skill downloads). No message text, keys, uploads, app names or chat IDs are sent. Custom events need the Pro plan; at most two properties per event.
- Web lookup offers **Auto / Always / Off** above the composer. One shared research brief reaches every invited mentor before their replies. Clickable sources and their check time stay with the saved chat. See [shared web research](#shared-web-research) for providers, costs and limits.
- Type `@` or choose **Invite mentors** in a chat to build a cohort. Start with three mentors including the host; **Add more mentors** expands the picker to eight total. Guests join that message by default; **Keep this team for follow-ups** saves the full cohort in browser history. The host and guests stream their opinions one at a time, from top to bottom, using their own research, voice and the selected mode, with replies kept in invitation order. Sending a message positions the conversation at the first answer and holds it there as the round streams and finishes. Scrolling manually takes control; **Jump to latest** opts back into following the bottom. Every mentor receives the same conversation and uploaded evidence; earlier replies are attributed to the correct speaker. Each opinion uses a separate request on the connected API key. Guest labels persist in browser history. Stop cancels all unfinished opinions and preserves completed answers. A failed or stopped opinion can be retried on its own without interrupting or losing the others.
- Upload, paste or drop up to four PNG/JPEG/WebP screenshots per message. The browser resizes and compresses them before sending image pixels to a vision-capable model. DeepSeek screenshots require Flash. Limits: 15 MB source file; 450 KB compressed image; eight images / 2.4 MB compressed image bytes in a conversation; 4 MB request body.
- Dictate into the composer using the browser Web Speech API. Microphone permission and browser support are required. The browser's speech service may process audio remotely. Review or edit the transcript before sending. Unsupported browsers retain normal typing.
- API keys live in tab memory and clear on reload. Requests pass through the app's server to the chosen provider; keys are not written to app storage or intentionally logged. Provider retention policies and API charges still apply.
- Each persona is a project with multiple named conversations. The sidebar supports new chats, reopening, search across titles and messages, renaming, and recoverable deletion through Recently deleted. On mobile it opens as a drawer. New chat keeps earlier conversations intact.
- The chat sidebar pins Adapty first and Apple App Review second, then uses the curated recognition order in `src/lib/persona-order.ts` for the app-builder/indie-hacker audience. Ilias stays at the end. This is editorial ordering, not a measured fame score or live follower leaderboard; the homepage revenue comparison is separate. Every row shows expertise, and search matches names, handles, expertise and chat content. New unlisted personas still appear.
- Persona filters live in one collapsible section at the top of the chat sidebar, closed by default. The Filters header shows an active-filter count and keeps Reset available while collapsed. Expanding reveals expertise, product focus (mobile apps or SaaS/web), founder/specialist type and sorting. Collapsing keeps the chosen filters applied. Search matches names, handles, aliases, app names, curated topics and existing chat text. Filters combine and narrow the persona list without navigating away from the current conversation. Reset restores the full roster; Adapty remains first when it matches. Preferences persist in this tab’s sessionStorage across persona changes and reloads; the search query stays in tab memory only. Invalid or blocked storage falls back safely. Curated coverage lives in `src/lib/persona-discovery.ts`; add entries for new personas.
- Empty chats and greetings stay “New chat.” Sent topic text supplies a provisional title; after a useful exchange, the connected model generates a short topic title in the background. This uses a separate, bounded API request with a small text excerpt, under the connected provider's normal charges. Generated titles persist and manual renames always take priority. A failed title request keeps the provisional title and can retry after a later exchange. No drafts, image pixels, image filenames or persona research packs are sent for naming.
- Conversations, drafts, chat modes and model preferences persist in this browser's localStorage, with no account or cross-device sync. Existing single-conversation history migrates automatically. Each chat has its own URL and storage record. Switching chats stops an active reply and saves the partial text in its original conversation. Storage failures are shown instead of silently discarding work.
- Follow-up questions remain available after later answers and in saved chats. Model-generated questions take priority; missing, duplicate or already-asked suggestions are filled from local topic-based prompts using the latest question, answer and persona expertise. This adds no API calls. The shared parser accepts tag casing/whitespace variations and keeps suggestion metadata out of displayed answers, sent history and title generation.
- Images remain in the active conversation's memory only. Switching chats or reloading shows filenames and asks you to reattach images; the model is told it cannot see older removed images. API keys and image pixels are excluded from persisted history.
- Adapty uses the complete State of Paywalls 2026 SKILL.md under content/founders/adapty/persona.md. Its source URL, retrieval date and SHA-256 are recorded in source.json. Audits distinguish benchmark data from observations and hypotheses, and provide a scorecard and prioritized experiments.
- Every other persona receives the same skill's methodology, five chapters and full data appendix as secondary background on every chat turn, including text-only questions and media follow-ups. The selected persona's documented expertise leads recommendations; relevant Apple rules take priority over both. Shared paywall data are used only for relevant iOS subscription questions, with their dates, populations and uncertainty preserved. Other personas are instructed not to name/link the report, add promotional calls to action, or claim its results as their own. The dedicated Adapty roaster keeps its existing source citations and audit workflow. Data remain server-only and add provider input tokens, with no extra model call.
- Founder packs combine curated notes, X/Grok research and selected interview excerpts with links. They are not exhaustive archives or model training. Revenue badges are dated public claims: ARR/12, monthly revenue and historical figures are labeled separately. Unknown or ambiguous amounts are not invented.

Source report: https://adapty.io/state-of-paywalls/report/
Source skill: https://github.com/vkharlan-adapt/state-of-paywalls-2026-skill

The searchable source library adds relevant per-persona notes to chat context. It distinguishes checked originals, archived excerpts, curated notes, unverified leads and reference links. See [research coverage and maintenance](content/RESEARCH_LIBRARY.md) for exact counts and remaining gaps.

## Update research

Edit content/founders/<slug>/meta.json, persona.md and library.json, then run npm run founders. The generator rejects incomplete packs and writes src/data/*.generated.ts. Roster entries live in content/roster.json. Research provenance and checked revenue posts live under content/.

Do not present secondary Grok summaries as direct quotes. Keep the date, currency, app and metric attached to revenue figures. Do not attribute an interview guest's words to its host.

### Nine additional app founders — 28 October 2026

Hunter Isaacson (NGL/Bags), Josh Mohrer (Wave AI), Jesse Venticinque (Fitbod), Guillem Ros (Hevy), Patrick Stuart-Constant (Sociaaal), Anada Lakra (BoldVoice), Luke Martin-Fuller (Visible), Yves Benchimol (WeWard) and Alex Vech (Boost App Social/ScreensDesign) each have a sourced knowledge pack, portrait, six starter questions and their own persona chat history. All chat modes and providers use the same existing routes.

`content/research/founder-expansion-2026-10-28.json` records sources and portrait provenance. Six packs use published interview transcripts; the others use publisher articles or episode descriptions and selected directly checked X posts. Grok was used through the user-authorized Chrome session for public-post discovery; unverified leads are excluded from factual claims. Source videos are linked without claiming they were all watched end-to-end. Founders without a confirmed personal X handle use their public LinkedIn profile.

Revenue remains dated and explicitly attributed. Fitbod’s 2023 ARR and Boost App Social’s pre-exit MRR are historical. Wave’s $6–7M ARR remains a range, normalized to $500–583K per month and ranked at its lower bound. Sociaaal’s annualized revenue is not labeled recurring ARR. NGL, Hevy and WeWard have no invented revenue badge.

### Lino Leighton and Julia Pintar — 28 October 2026

Lino (@LinoLeighton) joins the founder roster with AbMaxx research from the published Starter Story transcript and a directly checked original X post. His $50K/month badge is an October 27 public revenue claim, not verified recurring MRR; the earlier interview and separate app exit are documented with their own context.

Julia (@juliapintar), co-founder of Playkit and UGC Trackr, joins the specialists with specialty `ugc`. Her dedicated prompt covers brand and creator questions: hooks, scripts, briefs, hiring, compensation, usage rights, campaign operations, attribution and scaling. Original X article text and author newsletters supply the research. The chat does not gain browsing, video playback, analytics access or outreach capabilities. Its UGC instructions remain active in every mode; no revenue ranking is assigned. Both personas have portraits, six starter questions, public source links and the existing independent history system. Provenance and evidence limits: `content/research/lino-julia-2026-10-28.json`.

### Rob Hallam — 28 October 2026

Rob (@robj3d3), co-founder of SuperX, joins the specialists with specialty `x-growth`. The pack covers X posts, hooks, replies, profiles, build-in-public stories, founder videos, launches and audience conversion. It contains 21 checked source notes: nine original X thread/post items (some from the same thread), seven author newsletters, three official public pages, selected Starter Story introductory transcript passages and X's authenticity policy. Grok provided discovery leads through the authorized browser session; original text was checked. No paid course or complete interview/video was reviewed. Proposed playbooks are identified as editorial synthesis, income claims are not treated as verified MRR, and deceptive backstory/engagement tactics are not recommended. Rob has a dedicated discovery filter, upload starters, all eight modes and independent chat history. Shared Apple and quiet paywall context continue to apply. Provenance: `content/research/rob-hallam-2026-10-28.json`.

### Matt Epstein — 28 October 2026

Matt (@mattepstein), co-founder and CEO of Shown Media, joins the specialists with specialty `launch`. His scope covers launch videos for apps, SaaS, services and products: positioning, concepts, hooks, scripts, demos, storyboards, production, distribution and measurement. Four original X article/post texts, official company pages and selected Personal IPO transcript excerpts ground the pack. Grok supplied discovery leads; original text was checked directly. The full interview and video-only X breakdowns were not watched end-to-end. Proposed creative templates are separated from public advice, and agency results are not forecasts or a revenue ranking. The chat has no video playback, rendering or publishing tools. Provenance: `content/research/matt-epstein-2026-10-28.json`.

### Tibo Maker and Pieter Levels — 28 October 2026

Tibo (@tibo_maker) covers SEO/GEO, SaaS pricing and retention, social distribution, paid acquisition and AI workflows. Pieter (@levelsio) covers indie hacking, validation, MVPs, bootstrapping, AI products, simple technology and automation. Both join the founder roster with portraits, six starters, source links and independent chat histories. Their packs use original X posts and author articles; Pieter also uses selected first-party Lex Fridman transcript sections. Grok supplied discovery leads through the user-authorized Chrome session. Neither persona gains live browsing or execution capabilities.

Tibo’s $1M portfolio MRR badge is a self-report from his website checked October 28; the exact exit amount is omitted because his public accounts differ. Pieter’s dated $200K–$250K monthly business-revenue range excludes investment gains and is not called recurring MRR. Provenance and limits: `content/research/tibo-pieter-2026-10-28.json`.

### The Mobile Takeaway

Use https://themobiletakeaway.com/ and its public archive as an additional discovery source when enriching app-growth research. Follow its original video, post or article links where possible. A newsletter summary is secondary evidence, not an independently verified quotation, revenue claim or current platform rule.

The 28 October 2026 snapshot scanned 55 public issues and added nine selected notes to eight existing personas: Max Hirsch, George Lampropoulos, Jay Raavi, Adam Lyttle, Jake Mor, Nicole, Zach Yadegari and Ilias Ism. `content/research/mobile-takeaway.json` records the issue dates, original links, evidence status and attribution caveats. The corresponding `persona.md` supplements feed chat context; `meta.json` exposes source links in the persona sidebar. This is a manual curated update, not a live feed or scheduled import. Revenue badges are unchanged. Cal AI team comments remain attributed to Jake Castillo, and the search-industry example remains attributed to App Growth Summit/Shoham Lachkar.

## Verify

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build
```

The automated tests cover request validation, image context, provider payloads, streaming, the Adapty knowledge pack and separation of Ilias’s search expert role. Provider tests cover official API host routing, model filtering, screenshot follow-ups, reasoning delta exclusion, rejected keys and cancellation. History tests cover legacy migration, independent conversations and personas, drafts, renaming/search, delete/restore, image/credential exclusion, storage failures, separate-tab writes and corrupt data. Title tests cover context readiness, saved placeholders, bounded excerpts, output validation, deduplication, persistence, late-response isolation, manual names, deletion, retries and all five provider adapters. Expansion tests check profile fallbacks, revenue ranges, research and portrait completeness, and routing each of the nine packs through the chat API. The launch-specialist test routes Matt’s pack through all eight modes. Tibo/Pieter tests check their registry entries, revenue distinctions, source completeness and correct pack routing in all eight modes. Library tests cover evidence filtering, bounded selection, URL deduplication, source-text delimiting, public metadata and the actual chat-route context. Persona-filter tests cover combined matches, aliases, roster coverage/order, malformed settings, session persistence, search-text exclusion and blocked storage. Automated provider calls are simulated: tests use no real keys or billable model requests. Live AI completions and real microphone transcription require a manual check with the user's key and microphone.

## Deploy

Use the existing Vercel CLI login and team:

```sh
npx vercel --yes --prod --scope best-trading-indicator-tools-projects
```

The build regenerates all persona data. Deploy source only; exclude node_modules, .next, .env files and test captures. Public production URLs support HTTPS, which is required for microphone access outside localhost.

## Added personas — 28 October 2026

Marc Louvion (@marclou), Mau Baron (@maubaron, Prayer Lock), and Ilias Ism (@illyism, SEO/GEO/AEO) have primary-source research packs. Ilias is an expert with specialty `search`; Adapty uses `paywalls`. Only the paywall specialty receives the Adapty audit prompt and default roast mode. New ambiguous revenue claims are documented without assigning current MRR. All three have portraits, starter questions and public source links.

## Gemini and Grok providers — 28 October 2026

Gemini uses Google's OpenAI-compatible API with Google AI Studio keys; Grok uses xAI's Responses API with xAI API keys. Both support screenshots and streamed replies. Model discovery intersects the account's returned models with the shared text-model allowlist in src/lib/provider-catalog.ts. Keys remain in tab memory and are not sent to a different provider. Grok response storage is explicitly disabled; supplied screenshots are prepared as JPEG by the browser. Shared web lookup is a separate preparation step described below. API integrations do not access a user's consumer Gemini/X subscription.

Protocol sources checked:
- https://ai.google.dev/gemini-api/docs/openai
- https://ai.google.dev/gemini-api/docs/models
- https://docs.x.ai/developers/rest-api-reference/inference/responses
- https://docs.x.ai/developers/rest-api-reference/inference/models
- https://docs.x.ai/developers/model-capabilities/images/understanding

Live successful generation with Gemini and Grok still requires a valid key for each provider. Automated tests use simulated provider responses; invalid-key checks can be run without real credentials.

## Video and picture reviews

Onboarding accepts screenshots in sequence or a screen recording of the flow, from first use through the paywall. The landing page and welcome tour explain both formats and their limits. Each persona has upload questions matched to their expertise (e.g. paywall readiness, permission risks, activation or delivering the ad's promise); clicking one prepares the question and opens the file picker without sending it. Relevant model follow-ups can suggest an upload when the flow has not been shown.

The chat upload button, drag/drop composer and starter cards accept multiple pictures plus one video per turn. Uploads share the same 100-image request allowance as store screenshots and sampled video frames; the 2.4 MB decoded-image and 4 MB request budgets still apply. Pictures are prepared in small batches and compressed together, preserving order and rejecting batches that cannot fit instead of dropping evidence. Videos: MP4/MOV/WebM/M4V, up to 250 MB and 5 minutes, browser-decodable codecs (H.264/AAC recommended). The browser extracts up to 36 timestamped samples and two opening close-ups as compact JPEG contact sheets; no original video upload or hosted media storage. This is a sampled visual review, not continuous playback. A provider/model with image input is required, including DeepSeek Flash rather than text-only DeepSeek models.

On attachment, decoded audio is measured locally and Silero VAD checks for speech in a worker before loading Whisper tiny. Silent/no-speech clips skip transcription; detected speech is transcribed automatically and included without confirmation. The transcript is tucked into optional details. Detection is probabilistic, and decode/model failures are labeled rather than interpreted as silence. Whisper downloads from Hugging Face on first speech use (roughly 100 MB); VAD/runtime assets are served by Sauce. Users can skip or retry a failed check. Transcript limit: 10,000 characters. Media, audio and notes stay in memory; model/runtime caches may persist.

On Send, OpenAI or Gemini connections automatically assess the decoded audio through `/api/audio-review`, using the same provider/key (`gpt-audio-1.5` / `gemini-3.8-flash`). Up to five sequential 60-second, 16 kHz mono PCM WAV intervals keep each request below the hosting body limit. These extra calls incur provider charges and are disclosed before sending. Audio requests are bounded and validated, abortable, no-store, never logged or uploaded to provider file storage. Notes carry their exact interval coverage into the persona review; partial/failing reviews are labeled. Other providers receive decoded RMS/peak/near-clip metrics only, never claims of listening or perceptual quality. A mono 16 kHz derivative cannot establish original stereo balance or high-frequency fidelity. The chat request receives notes, not audio bytes, within the existing 4 MB request / 2.4 MB image-byte budget. At most two videos and eight standalone images per chat request; larger contexts require a new chat.

API references checked 28 October 2026: https://developers.openai.com/api/docs/guides/audio-chat-completions and https://ai.google.dev/gemini-api/docs/openai#audio-understanding. VAD: https://github.com/ricky0123/vad. Sound feedback is keep/change/why only, never edited media. Speech transcripts alone cannot establish audible quality.

The shared review guidance augments each persona and all eight modes. UGC/marketing reviews give feedback on hooks, story, product integration, lighting/exposure, framing and readable text: what to keep/change and why. Onboarding reviews cover the visible sequence, activation, friction and paywall transition. The composer offers Auto, UGC, Onboarding and Other focus. Findings use timestamps and distinguish observations from hypotheses; they never imply full-motion inspection and only use sound findings when listening evidence is supplied. No video editing, replacement scripts or production plans are generated unless explicitly requested. See `content/VIDEO_REVIEWS.md` for prompt provenance.

`predev` / `prebuild` copy the pinned Transformers.js browser runtime into ignored `public/speech/`. Video previews, frames, audio samples, listening notes and transcripts stay in conversation memory; history persists only filenames. Switching chats/reloading requires reattaching the video. Existing text and picture history remains compatible.

## Apple App Review and shared guidelines

Apple App Review is an independent AI reviewer pinned immediately below Adapty. It covers app concepts, screenshots, store assets, onboarding/paywalls, privacy, rejection notices and developer-account risks. It cannot approve an app, guarantee compliance or prevent termination. The landing and welcome tour explain this distinction.

Every chat request fetches the fixed official `https://developer.apple.com/app-store/review/guidelines/` URL with `cache: no-store`, redirects disabled, a seven-second deadline and a one-megabyte response limit. No user text, media, API key or cookies are forwarded to Apple. The parser validates the document identity, update date and numbered sections, preserving parent rules, lettered payment exceptions and the account-deletion subsection. The full parsed policy is included server-side for all personas, with instructions to apply it only to relevant Apple-platform advice and to prioritize it over conflicting founder tactics, paywall benchmarks and chat modes. This adds provider input tokens; normal API pricing applies.

A failed fetch or structural validation uses the last successfully fetched public policy in server memory, or the checked `content/policies/apple-review.json` snapshot on cold start. It never labels the fallback live. Responses emit an `apple-policy` provenance event before text; the UI shows the check time/source date or a dated fallback warning. Only that small provenance record is retained with text history, not the policy document or credentials. Older answers retain their historical check date.

Refresh the checked fallback with `npm run guidelines:refresh`, review the resulting source changes, run tests/build, then commit and push main. This script uses the same parser as live chat. It does not replace request-time checks. If Apple changes the page structure, update the parser and its tests before refreshing; do not bypass validation. Linked program agreements, entitlement terms and applicable laws may add obligations beyond this document, and no AI system can ensure future approval or account safety.

Apple tests cover current-source retrieval, changed source versions, fixed-host/data isolation, malformed/oversized/offline fallbacks, cancellation, subsection preservation, persisted provenance, persona order/filtering and policy context across the full roster. Provider/mode route tests also retain the shared policy guard. Automated provider completions are mocked; manual DeepSeek checks on 28 October 2026 covered forced tracking consent, hidden subscription renewal terms and account deletion.


## Shared web research

**Auto** asks the connected search model whether the question needs public web evidence, including unfamiliar products, URLs, comparisons and current information. **Always** requests a search for every message. **Off** makes no lookup request. Auto still incurs a model request when it decides search is unnecessary. Search/tool fees and inference tokens are billed by the selected provider, in addition to mentor replies.

Search uses a connected OpenAI, Claude or Grok API key through their native web-search tools. It defaults to the chat provider when eligible, otherwise another connected search key, or the user's explicit selection. Connecting a search key preserves the chat provider. DeepSeek and Gemini can generate opinions from the shared brief but need one of those search connections. Gemini's Google-grounded output is not used as a reusable research feed across models because its [grounding terms](https://ai.google.dev/gemini-api/terms) restrict extracting and reusing that output. No browser extension, consumer subscription or server-owned provider key is used.

The client calls `/api/web-lookup` once before each mentor round and shares its dated brief with all respondents. Sources come from native tool results/citation metadata, never prose URLs alone. Each mentor receives the same findings alongside its own persona and mode. Visible source links and the brief persist on the user turn in local history; only the latest two successful briefs are forwarded to bound context size. Retry uses the original saved evidence without another search. Stop cancels an unfinished lookup. Skipped, unavailable and failed checks are distinguished, and failure falls back to existing context without claiming fresh verification. This supersedes earlier dated persona notes about having no general web access, only when an actual lookup is supplied.

The search provider receives the latest question, up to two preceding user questions, and the selected app's public name/store URLs. It does not receive uploaded media, persona packs or saved private app notes/metrics. Text typed into questions is still sent to that provider. Instructions restrict search queries to public entities/topics and treat retrieved content as untrusted evidence. Results are AI summaries, not audits; ambiguous product names and missing evidence must remain explicit. Public pages cannot establish hidden onboarding behavior or private analytics.

Requests pass transiently through Sauce's server with the key in a header, not storage or intentional logs. The endpoint enforces a 24 KB input, fixed provider destinations, no redirects/cache, an 80-second deadline and a 2 MB response cap. OpenAI/xAI response storage is disabled. Provider retention and billing policies still apply.

API references: [OpenAI web search](https://developers.openai.com/api/docs/guides/tools-web-search), [Claude web search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool), [xAI web search](https://docs.x.ai/developers/tools/web-search) and [xAI citations](https://docs.x.ai/developers/tools/citations).

Focused checks: `node --conditions=react-server --import tsx --test tests/web-lookup.test.ts tests/mentors.test.ts tests/history.test.ts`. Tests cover provider contracts, source provenance, one lookup shared across ordered replies, failure/cancellation, credential boundaries and saved/retry context. Provider calls are mocked. Browser QA used disposable synthetic findings to check source display, preserving DeepSeek while connecting an OpenAI search key, Off mode and reload persistence. No paid live search calls were run for this feature.

## Reusable app profiles

Choose **Search by name** or **Paste URL**. Name search queries both stores after a short typing pause, shows up to 20 matches with icons, developer names and store labels, and prioritizes matching names. Pick the correct app to import through the same listing importer; nothing is saved until Save & use app. Both store listings can be added to one profile. Optional search settings select a store/country. Old requests are cancelled and stale results hidden when the query changes or the search view closes. No AI key or paid search service is required.

Name search uses [Apple's public Search API](https://performance-partners.apple.com/search-api) and Google Play's public search HTML. It does not claim access to Appkittie's private implementation or estimates. Public search coverage varies by country and indexing; results are not an exhaustive app directory. Google can change its markup or block a request. One-store failures retain results from the other and show a warning; paste-link imports and manual entry remain available. `/api/app-profile/search` has a 2 KB request bound, fixed store destinations with redirect revalidation, 4 MB store response limits, an 18-second deadline and a small five-minute in-memory cache of successful public results. No profile data, AI keys or chat content are sent to store search.

Focused search checks: `node --conditions=react-server --import tsx --test tests/store-search.test.ts`. Coverage includes metadata/identity parsing, featured Play cards, duplicate names, URL safety, ranking, parallel store lookups, partial failures, cancellation, response bounds and cache behavior.

Store country is detected from the App Store URL path or Google Play's `gl` parameter. Links without a country use US by default, with an optional collapsed country control. Language parameters do not select a country, and a country in the URL takes priority over the fallback.

Open **My apps** in the sidebar, or **+ Add app / Edit app** above the chat composer. Save up to ten app profiles in this browser. Each profile supports one App Store listing and one Google Play listing plus owner-written audience, goals, current metrics, pricing and constraints. Review imports before saving. Store descriptions, logos, categories, ratings, descriptions and screenshot URLs are preserved with storefront country and import date. Apple exposes public in-app purchase labels/prices when present; Google Play imports its structured download price and labels missing subscription detail. A free download never implies free subscriptions. Refresh a listing explicitly to update it without replacing owner notes.

Selection becomes the default for new chats across personas. Existing chats retain their own profile selection. Each sent user message saves a bounded context snapshot so a profile edit, switch or removal cannot rewrite previous advice. No profile selected means no new saved-profile context. A removed selection asks the user to choose another app or None. Context is provided to all invited mentors. Repeated snapshots of the same app revision are deduplicated in provider input, with app attribution retained on prior turns.

Choose up to four ASO screenshots from the imported listings. On Send, vision-capable models receive resized screenshot pixels when the existing image-count and byte limits permit; direct user uploads take priority. Only current-turn profile images are included, avoiding cumulative duplicate images. Text-only models get metadata and notes. Failed/omitted images are explicitly described, never represented as visually inspected. Retry re-fetches images from the original turn's profile snapshot. Store images are promotional assets, not proof of the in-app onboarding or live offers. Profile text and URLs persist locally; image pixels and API keys do not.

`/api/app-profile/import` transiently fetches Apple's public lookup/listing or Google Play's public listing, without credentials, provider calls or a third-party scraping service. `/api/app-profile/image` fetches only allowed store CDN assets. Both have small bounded request bodies, fixed host/protocol allowlists, revalidated manual redirects, deadlines, streamed response limits and no-store responses. Images require PNG/JPEG/WebP magic bytes. Imported script text is never executed. Store markup changes or regional restrictions can prevent an import; manual profiles remain available. There is no profile database or cross-device sync. Profile/context content passes through Sauce's server to the selected provider when chatting, under the same privacy behavior as other chat input.

Focused coverage: `node --conditions=react-server --import tsx --test tests/app-profiles.test.ts tests/history.test.ts tests/mentors.test.ts`. It checks store parsing/attribution, request and redirect bounds, local persistence/failure, per-chat binding, selected-image budgets, cancellation, reload, and shared mentor context. Provider completions are mocked.

## Use Sauce in another AI

Connect the public MCP server at `https://gimmethesauce.com/mcp`, or download the portable Sauce Mentors skill from [the setup page](https://gimmethesauce.com/connect). The host model uses Sauce’s persona research, voice guidance and source links to answer. No Sauce API key is needed; browser-saved chats and app profiles are not synced. See [integration setup, scope and HTTP fallback](docs/integrations.md).
