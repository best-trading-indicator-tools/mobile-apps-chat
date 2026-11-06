# Planning consistency

Connected website text chat uses the existing draft and review calls on the selected provider/model. For planning questions, the reviewer receives recent role-labelled conversation evidence and a focused checklist. It reviews the answer itself: populations and denominators, actuals versus earlier proposed targets, feasible commitments, boundary decisions, observation periods and conditional assumptions. An infeasible requested workload is valid to discuss; it must not be recommended as feasible.

DeepSeek planning reviews explicitly enable high-effort thinking, with the existing token and call limits. Routing/title utilities remain non-thinking. The previous blanket background-task switch had also disabled reasoning for substantive reviews. Current support was checked against [DeepSeek thinking-mode documentation](https://api-docs.deepseek.com/guides/thinking_mode/) on November 6, 2026. Other providers retain their existing reasoning settings. The review can take longer; the output-token and three-call ceilings are unchanged.

No separate JSON planning record is required. That approach was removed after live DeepSeek checks showed it blocked ordinary answers, including explanations of impossible workloads. Existing direct arithmetic, citation, visual and experimental-uncertainty checks remain. The normal two calls share one recovery allowance, with a maximum of three provider requests. The cost preview includes added review context; unavailable provider pricing stays unknown.

These are model-guided planning checks, not a mathematical proof of the prose. Live semantic review remains necessary. The focused planning checklist currently uses English planning-intent detection; general decision guidance remains present for other questions. Voice and MCP/portable hosts share planning guidance but do not execute the extra website model review.

Run `npm run answers:check` and `npm run integrations:check`. `tests/fixtures/planning-live-questions.json` freezes the live prompts and review rubric. For an isolated DeepSeek-only round, turn web lookup and hosted semantic search off, use the saved DeepSeek connection, and restore the prior settings afterward. This exercises library keyword retrieval and answer generation, not live embeddings. Keep failed attempts and completed answers in a local report. Never extract keys or put questions/answers into operational logs. The separate `answers:evaluate` CLI is not used by this browser round.

For the normal retrieval comparison, enable semantic search and keep external web lookup off. DeepSeek remains the answer/review provider; hosted embeddings use Sauce's separate search connection, not another saved answer-provider key. The current question, bounded recent questions and selected product context guide retrieval; the answer also receives attributed conversation history and mentor context. A returned answer or citation does not establish that every relevant source was retrieved.

## Live review, November 6, 2026

Six frozen questions completed on production revision `77eee09`, with `deepseek-v4-pro`, Normal mode, semantic search enabled and external web lookup off. Sampled production telemetry recorded successful vector lookup and hybrid ranking during the round; it does not expose the selected passages or prove semantic coverage for every request. A separate local trace records keyword-fallback context, not exact live hybrid selections. Code and prompts stayed fixed throughout the round.

| Case | Observed result |
| --- | --- |
| Work capacity | Correct one-hour shortfall, sequenced feasible alternatives and explicit changes to constraints. |
| Demand validation | Separates attention, actual payment and repeat use; retrieves Gabriel's relevant mockup caveat; participant targets are conditional. Overall closing gates are less precise than the individual stage rules. |
| Five-payer follow-up | Remaining gap: switches to an activated-payer denominator but then gives thresholds for five people, without resolving possible non-activation or consistently retaining the paid cohort. |
| Cancellation groups | Relevant sources and separate actions, but still assumes frequent users have received core value. Save acceptance is insufficient to justify a discounted offer's economics. |
| Staggered starts | Remaining gap: proposes an extra return window despite the request to preserve the metric, then shifts days 8–14 to days 19–26 rather than applying the same eleven-day offset. Correctly keeps late starters pending at day 14. |
| Known population | Correctly says five exceeds the target of three and preserves payment conversion 5/12; distinguishes gross paid-cohort and conditional activated-cohort rates. Eligibility/timing rules and the categorical claim that five users cannot support a controlled test remain too broad. |

These results do **not** establish that planning consistency is solved. The stronger reviewer and successful retrieval still allow unsupported assumptions and inconsistent prose. Do not convert successful completion, citations or automated fixture results into a passing live-answer score. Preserve these failures and the fixed prompts before any further change; avoid adding author-specific or example-specific patches. Other answer providers were not live-tested.
