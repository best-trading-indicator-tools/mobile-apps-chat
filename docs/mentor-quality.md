# Mentor evidence quality

Index coverage and answer quality are separate. An embedded passage is searchable;
it is not evidence that its content is accurate, sufficient for a question, or used
correctly by an answer model.

Every mentor in `content/research/mentor-quality-baseline.json` has two manually
authored decision scenarios, their supporting source, a concise application of the
evidence, and a specific limit on what an answer may claim. The sourced principles
also appear in the stable core of the canonical persona, so the website, voice
delivery, MCP and portable skill receive the same reasoning guidance. Each guide is
editorial synthesis, not a quotation or a claim that the real person is speaking.

Run `npm run knowledge:quality`. To save the detailed result, append
`-- --output /tmp/mentor-quality.json`. This rebuilds local source modules and makes
no network or billable model calls. The publication workflow runs the same checks.

The checks cover roster completeness, source attribution, question-based website
and MCP/HTTP retrieval, the keyword branch of hybrid search, context budgets and
the exclusion of other mentors' or unverified source notes. The ranker prioritizes
direct question terms over broad topic expansion, discounts short archived
excerpts, and preserves structured source metadata when prose repeats the source.
Recency does not multiply fused rank scores and erase relevance.

Two passing scenarios are a regression baseline, not a certificate of complete
knowledge. There is no automatic score based on number of links. Report specialists
use the report itself; a zero-note library is not automatically a deficiency.
Archived excerpts, substantive notes and unverified references are counted
separately. Specific research gaps remain recorded for every mentor.

For a new mentor or changed source, add or revise the scenarios and core guidance.
Prefer a concrete user decision, a plausible paraphrase and a known limit over a
question copied from a source title. Inspect an original source when a gap calls
for new evidence; do not upgrade old summaries to “original checked” merely because
this local check passed. Preserve interview-speaker attribution and dates.

For answer-model evaluation, use the saved scenarios and `answerRubric`. Run the
real answer pipeline, then separately review whether the answer applies the
documented reasoning, cites the actual evidence, respects the boundary and
distinguishes editorial advice from historical experience. Record the model,
settings, outputs, reviewer decisions and costs. Retrieval presence alone cannot
mark that review passed. The offline report explicitly labels both live semantic
retrieval and generated-answer quality as `not_run`.

The 1 November baseline reused existing source inspections. New inspections were
the complete BoringCashCow written Q&A with Alex Slater; the Product Market Fit
Show's Roy Lee transcript around 38:31–45:46 and 49:58; and Lenny's original Nikita
Bier episode show notes (not its full transcript or recording). Alex gained one
original source; Roy's existing note was deepened and dated; Nikita's existing
episode note gained publisher corroboration while retaining its curated label.
These are not three new independent interviews. No videos were claimed watched.

## Decision quality and checked written answers

Connected website text replies now use two calls on the selected provider/model:
a draft and one review. Neither draft is displayed before the review and final
deterministic checks complete. The review receives the same source context and
user constraints, including media attached to the request. It checks claim support,
image identity, units, decisions, past product experiments and requested deliverables.
This is model-assisted checking, not an independent source audit or a correctness
guarantee. A malformed visual, unprovided Markdown citation/image URL, detectable
explicit arithmetic error or over-budget answer fails with an actionable retry
message. The checks do not fetch arbitrary URLs or run model-generated code.

Voice retains one generation and the shared evidence/decision rules. There is no
owner-funded reply: every answer runs on the visitor's own AI (29 November 2026). Text cost estimates and the composer disclose two calls.
Cancellation propagates to either call; no hidden correction/retry loop is added.
Provider SDK transport retry behavior remains unchanged.

Visual evidence is selected independently of the prose-note budget, with product,
source, date, coverage and limitations intact. Weak matches are omitted; topical
stage hints do not suppress a strongly matched cross-stage comparison. Explicit
streak/missed-day requests exclude unrelated activation/acquisition images. Relevant
confirmed memories lead recency without crossing product boundaries. The decision
summary has six bounded memory excerpts and visuals are limited to two; existing
whole persona source-section budgets and provenance are preserved.

Written teams receive the completed earlier opinions from the same round. Failed
opinions are excluded. For a shared decision the final responding mentor supplies
one synthesis; separate explicitly assigned jobs remain separate. A total word
limit is allocated across the round, reserving more space for the final synthesis.
Voice keeps its conversational delivery. MCP/HTTP and the portable skill expose
the same research and behavioral guidance, but rely on the host for review,
calculations, synthesis and rendering; they cannot read browser product memories.

Run `npm run answers:check` for offline regressions. The eight frozen fictional
scenarios live in `tests/fixtures/answer-quality-cases.json`. `npm run answers:evaluate`
is a free dry run. A deliberate live run requires an in-memory `SAUCE_EVAL_API_KEY`,
`--run`, a fresh `--output=/absolute/path` and an estimate budget at most $10 via
`--budget=10`. It uses Astra, low reasoning and keyword retrieval, records every
draft/review output and returned usage, and does not use the weekly research budget.
Never put keys in files, command arguments or committed outputs.

An optional `--baseline=/absolute/path` reads the preserved earlier paired outputs
and produces randomized A/B `blind-review.json`, with a separate `blind-key.json`.
A reviewer should record preferences and rubric reasons before opening the key.
Generation, schema checks and an unscored review pack do not establish a blind
win rate or superiority over consumer ChatGPT. Record limitations and failures,
including any missing semantic, end-to-end rendering or independent human review.
