# Blind evaluation: Sauce corpus vs general assistant with web search (10 November 2026)

## Question

Does the Sauce research corpus, delivered through the production chat prompt, give app and SaaS makers better answers than a general assistant with web search? Pass mark set beforehand: Sauce wins clearly on 60–70% of real questions.

## Result

**Sauce lost all 30 questions, by all 3 judges (90 of 90 votes).** 0 ties. On most questions, at least two judges called the margin "clear".

| Mean score (1–5) | Sauce | General + web |
| --- | --- | --- |
| Decision value | 3.86 | 4.96 |
| Specificity | 3.71 | 4.77 |
| Evidence quality | 2.94 | 4.14 |
| Soundness | 4.46 | 4.61 |

Sauce answers were sound, scoring close to the web answers on soundness, but less specific and less evidenced. What the judges said decided it, repeatedly:

- The web answer found evidence specific to the question, such as Paystack fees for a Nigerian SaaS, Product Hunt featuring rates, Google Play refund policy, Lemkin's X vs LinkedIn data and manufacturer AI-trust surveys. Sauce had only its fixed library and often said so ("admits not covering PH rules", "admits little LinkedIn knowledge").
- Persona anecdotes were often off-target ("relies on unrelated persona anecdotes", "pushes daily short-form video that fits poorly").
- When both reached the same recommendation, the web answer usually added the benchmark, threshold or plan that made it actionable.

Per-question votes: `blind-eval-2026-11-10/scores.txt`. Judge reasons: `blind-eval-2026-11-10/judges/judge-*.json`.

## Method

- **Questions:** 48 real maker questions from Hacker News (Ask HN and text posts, February 2025 to November 2026), collected by an agent that knew nothing about Sauce. Each was rewritten as a self-contained message that keeps the poster's facts. 30 were drawn with a fixed seed and per-topic quotas: pricing 4, paid acquisition 4, organic social 4, ASO/SEO 3, launch 4, retention/onboarding 3, platform/App Review 3, validation 3, B2B SaaS 2. Files: `questions-raw.json`, `questions.json`.
- **Sauce arm:**
  - Mentor routing: the production `/api/advice-route` prompt and catalog, taking the first mentor (`routes-llm.json`).
  - Prompt: the exact production prompt from `buildChatPrompt`, including keyword research retrieval, the live Apple guideline check and mentor revenue (`scripts/qa/blind-eval-prompts.mts`).
  - Single mentor, normal mode, web lookup off.
- **Web arm:** the same model with web search, answering as a general assistant and citing sources.
- **Same answer model in both arms**, so the difference measures corpus plus prompt against web search, not model quality.
- **Judging:** 3 independent judges, each with a different random X/Y order (`blind-eval-pack.py`, seeds 11/22/33). The rubric (`judge-brief.txt`) tells judges not to reward length, citation count or voice. Scoring: `blind-eval-score.py`.

## Limits and what this does not show

- **Blinding failed.** Judges identified the Sauce answer 90 of 90 times, from the persona voice. A bias against first-person persona answers cannot be ruled out, but the margins and stated reasons are about evidence and specificity.
- **Same model family.** The judges are the same model family as both answer writers. No human founder has judged yet. `founder-blind-packet.md` is ready for that (pairing key: `judges/key-11.json`; do not send the key).
- **Web lookup was off for Sauce.** Production Sauce can add a shared web brief when the user connects a Claude, OpenAI or Grok search key. DeepSeek-only and free chats have no web lookup. This test therefore measures *corpus alone vs web*, not *Sauce with lookup vs web*.
- **Retrieval and review differences from production.** Keyword retrieval was used, as in free chats; hybrid semantic retrieval needs a provider key. The production draft-and-review pass was not run.
- **Question mix favours the web arm.** All questions come from HN, so they skew to SaaS and web. Few touch Sauce's strongest material: iOS subscription paywalls, Meta/TikTok app ads and UGC. Even so, the mobile and App Store questions (e04, e20, e23, e24) were also lost.
- **Unrendered diagrams.** 13 Sauce diagrams (`sauce-visual` blocks), which the app shows as images, reached the judges as raw JSON. The founder packet converts them to readable text.
- **Length difference.** Sauce answers were shorter, averaging 766 words against 986.

## Suggested next tests

1. **Corpus + web vs web alone:** Sauce with the web brief enabled, or the MCP research tools inside a general assistant, on the same 30 questions. This tests whether the corpus adds value on top of search, which is the realistic product shape.
2. **Sauce's strongest topics:** 20 real questions on mobile subscriptions, paywalls, Meta/TikTok app ads and UGC, ideally collected from X or from users rather than from the corpus.
3. **Human judging:** 2–3 founders score `founder-blind-packet.md`.
