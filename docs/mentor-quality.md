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
