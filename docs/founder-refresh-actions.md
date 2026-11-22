# Founder maintenance in GitHub Actions

`Refresh founder evidence` (`.github/workflows/founder-refresh.yml`) owns source verification and publication. Revenue: first of each month at **09:17 Europe/Paris**. Knowledge: **Monday at 10:17 Europe/Paris**. GitHub's timezone-aware schedule follows DST. Scheduled jobs may start late; manual dispatch can recover a missed run.

## Monday founder news

At 08:17 Paris time, the saved “Refresh Sauce founder knowledge” automation uses the owner’s signed-in Chrome Grok session. It asks a separate question about each real founder’s latest news, explicitly including original video posts and practical lessons on X, YouTube, Instagram and TikTok. The roster supplies current names, handles and products. The first query covers 14 days. Later queries start one day before that founder’s last successful Grok answer. A blocked or rate-limited founder stays outstanding.

Use a clean checkout of current main. Run `node --import tsx scripts/weekly-grok.mts` to print the pending questions. Wait for an actual Grok answer per founder and collect exact primary-source links. Record each answered query in `content/research/grok-news/YYYY-MM-DD.json`, using the Monday date printed by the command. Use the following shape.

```json
{"week":"2026-11-09","answers":[{"slug":"mau-baron","askedAt":"2026-11-09T07:30:00Z","urls":[]}]}
```

An empty link list means Grok answered and supplied no usable new source. Omit unanswered founders. Save local progress after each answer and resume missing founders. Share only the dated roster entries and public links in this private repository. Keep browser transcripts, conversation URLs, cookies and credentials out of the handoff. Run `node --import tsx scripts/weekly-grok.mts --check` to list missing founders. Commit just the handoff and push directly to main, including a partial handoff when browser access blocks progress. A clean full handoff before 10:17 needs no manual dispatch.

At 10:17, the GitHub knowledge job reads the handoff. The existing original-text, independent verification and spending gates apply to every candidate. The hosted job supplements thin libraries and uses public web search for missing Grok queries. Its report and weekly email distinguish actual Grok coverage from source verification. If the handoff arrives after the scheduled start, dispatch the existing knowledge job once on main. It checks newly supplied links even for already checkpointed founders. Earlier handoffs remain available for founders deferred by the budget. Do not dispatch paid retries for budget or provider failures.

Tibo's weekly knowledge refresh also reads his official blog sitemap directly, even when Grok returns no links or a same-week checkpoint already exists. It compares every article URL with his verified/curated library, including the canonical aliases recorded in the November 5 archive import. New article links enter the existing original-text extraction and independent verification process; a sitemap entry alone cannot create a knowledge note. Already imported articles are skipped, and failed sitemap access is reported as incomplete coverage. The same Monday 10:17 Paris schedule, spending cap, source checks and indexing/publication flow apply. New blog discoveries receive the same priority as concrete Grok news; budget-deferred articles remain discoverable on the next run. Targeted inbox-only and revenue runs do not scan the blog. This watches new articles, not every edit to an already imported article.

## Credentials and cost

- `DEEPSEEK_API_KEY`: dedicated DeepSeek API credential for research extraction, verification, frame analysis and discovery search. Stored only as an Actions secret, never passed to source websites, builds or the deployed product.
- `SAUCE_RESEARCH_API_KEY`: dedicated OpenAI API credential, now used only for video audio transcription (`gpt-transcribe`). Same storage rules. Both use API billing, not an interactive Codex allowance.
- `BLOB_READ_WRITE_TOKEN`: the existing private Blob store holds a separate research ledger, checkpoints and URL/check history. Missing/unavailable storage stops research before a paid call.
- `GITHUB_TOKEN`: writes validated content directly to `main` and explicitly dispatches `knowledge-index.yml`. GitHub suppresses push-triggered workflows for bot-token pushes, so dispatch is essential. No pull requests are created.

The **shared $20/month ceiling (including video transcription and frame analysis)** is enforced in integer nanodollars by `scripts/research/budget.mts`. David can raise it live with the `RESEARCH_MONTHLY_CAP_USD` repository variable (a dollar amount between $20 and $200, e.g. `gh variable set RESEARCH_MONTHLY_CAP_USD --body 30`); an unset variable means $20. Only David raises it: an agent never sets it on its own initiative. The month resets in Europe/Paris. Embeddings retain their own existing $10 cap. GitHub runner minutes, Blob storage/bandwidth and taxes are separate; this is not an account-wide OpenAI billing limit.

Research runs on DeepSeek `deepseek-flash` (pinned version `DeepSeek-V4.1-Flash-1017`) through DeepSeek's OpenAI-compatible Responses API, with at most 6,000 output/reasoning tokens per response. DeepSeek runs server-side web search only on `deepseek-v4-pro`, so discovery uses the standalone DeepSeek Search API: one pass plans at most two queries, the Search API returns results, and a second pass answers only from those results, which become the search provenance. Before every run, the script reads DeepSeek's official Models & Pricing page and requires the pinned version, a 1M context, the peak rates ($0.30/1M uncached input, $1.20/1M output) and $0.75 per 1,000 searches. All charges use the peak rates even though off-peak hours cost half, and every attempted search is charged even though DeepSeek bills only successful ones. Unknown, changed or unavailable pricing stops spending; there is no automatic switch to a more expensive model. Video transcription remains on OpenAI `gpt-transcribe` with its own price check.

Before a provider call, reserve its conservative maximum cost atomically in `research-budget/v1/YYYY-MM.json`: maximum input for every possible model/search pass, maximum output, and every permitted search call. On a completed response, save the validated JSON result durably, then settle from returned usage at uncached input rates plus every web call. This deliberately overcounts cached input and non-search web actions; the report is a conservative usage estimate, not the provider's invoice. A timeout, uncertain write, missing usage or failed request retains its full reservation. SDK retries are disabled. There is no budget fallback to the embedding key, no cap increase, and no empty-run reset.

## Evidence and coverage

The roster is loaded each run; all real people, including future additions, are eligible. The three synthetic/report personas are excluded. Knowledge discovery covers the full roster, oldest checks first, and gives the ten thinnest libraries deeper historical searches. This is **coverage-based priority, not an analytics popularity ranking**. Founder sources, Mobile Takeaway and the Superwall, Adapty, RevenueCat and Starter Story public indexes inform discovery.

Search results and watched-sitemap entries are discovery leads only. Search-discovered URLs must appear in the provider's search provenance. The script fetches original public text, validates public DNS and redirects, and limits response size/time. It extracts concise paraphrases, then makes a separate evidence-check call against the same original text. A quote must match the fetched text. Search snippets, mirrors, blocked pages and video titles cannot create a verified note. Long pages disclose truncation; text-only pages are never described as watched videos. Original public videos follow the media workflow below. Login-only X/Grok sessions, paid transcripts and dynamically rendered pages may be inaccessible on GitHub; the report preserves these gaps and retries unresolved public URLs on later cycles.

For public X status URLs, first try X's official public oEmbed endpoint and verify the returned post URL and author. This reads embedded post text without a logged-in session or a paid X API key. It may be truncated and does not establish the contents of linked X Articles, videos, images, threads or replies. If both the embed and ordinary page are unavailable, retain the coverage gap. The knowledge run also attempts the original attached video independently of embed availability.

New notes preserve existing curated history and canonical URL identity. Authored persona principles and baseline review dates stay intact; the quality baseline records machine-added supplemental evidence separately. Generated-answer/voice quality is not certified by retrieval checks. Useful findings that need a changed principle or reinterpretation remain available in the report for editorial follow-up.

Revenue updates require a newer explicit measurement month, USD, a supported metric and company scope, original speaker attribution, a matching evidence excerpt and a separate verifier's agreement. ARR and annual revenue are divided by 12 only for ranking; their labels keep the original metric. No conversion of funding, GMV, profit, exits or uncertain currency into MRR. Unknown dates and changed scope stay unchanged pending review. The current claim is added to the persona's stable context; historical claims remain dated.

A bare `$` sign is not enough to establish USD: the fetched text must explicitly identify US dollars. Ranges, approximations and lower bounds retain those qualifiers. Earlier cached proposals lacking the current currency proof gate can contribute checked source notes, but their revenue badge stays held for review.

## Publication and recovery

1. Offline budget/evidence tests run before paid work.
2. Research outputs are cached by model, schema, cycle and exact input. Per-person progress is checkpointed; a manual rerun in the same monthly/weekly cycle reuses completed provider work.
3. Changes pass the full test suite, integrations, mentor quality, index coverage and production build.
4. A guarded publisher commits only allowed research/derived paths to `main`, without force-push. If main advanced, it stops; rerun on current main. A changed founder metadata hash holds cached proposals for review.
5. The publisher dispatches the existing **Update knowledge index** workflow, which alone owns paid embedding and deployment. Inspect that run before claiming the changes are live. An unchanged run makes no commit and no deployment.

To fix a failed run, reproduce the failure offline before dispatching again. The log reports the status, token counts and failing schema fields, never the answer itself. Add a regression test for that shape, run `npm run research:check` and dispatch once. On 12 November seven dispatches in two hours debugged one DeepSeek response format, each spending runner minutes and research budget.

Reports are retained as Actions artifacts for 90 days. Their source checks distinguish inaccessible pages, held evidence and inspected originals; they never label blocked access as a complete no-change check.

After a successful weekly knowledge refresh, GitHub Actions mentions the owner in [the private weekly summary thread](https://github.com/best-trading-indicator-tools/mobile-apps-chat/issues/1). GitHub delivers the email using the owner's **Participating, @mentions and custom** email preference. The summary includes counts and a run link, including for weeks with zero changes. A recovery run uses the same weekly receipt to avoid a duplicate. To replay a missed notification, run `weekly-founder-email.yml` on main with the completed refresh's `run_id`. Monthly revenue, diagnostics and failed runs do not post to the thread. Failure alerts still use the account's Actions settings.

If the shared cap is reached, stop before the next paid request, publish only completed and validated people, and list everyone deferred. David is told straight away: the run mentions him in [the weekly summary thread](https://github.com/best-trading-indicator-tools/mobile-apps-chat/issues/1) (GitHub emails the mention) with the spend, the cap, the deferred founders and the two commands to continue, then ends as failed so the weekly success email waits. Deferred founders do not wait for next week or the next month: once David raises `RESEARCH_MONTHLY_CAP_USD`, one knowledge dispatch in the same week resumes from the checkpoints, skips founders already done and buys no completed call twice; its success sends the weekly email. The cap is never increased automatically to finish a scan. Other provider, storage or validation failures block publication and retain progress for an inspected manual rerun.

Commands:

```sh
npm run research:check
npm run research:refresh -- --mode=revenue --plan  # no network or paid calls
gh workflow run founder-refresh.yml --ref main -f mode=smoke
gh workflow run founder-refresh.yml --ref main -f mode=storage-check # no AI/search calls
gh workflow run founder-refresh.yml --ref main -f mode=revenue-test # live revenue integration probe, shared cap
gh workflow run founder-refresh.yml --ref main -f mode=revenue
gh workflow run founder-refresh.yml --ref main -f mode=knowledge
```

Smoke mode checks pricing, the shared ledger, search, public-source reading, structured extraction and durable cache recovery without publishing content. It is billable and uses the same $20 cap. Paid research is restricted to Actions on main. Never delete a ledger or unresolved reservation to get a retry through. Inspect a failed request and provider usage before reconciling an uncertain reservation. Budget, authentication or pricing failures must not create repeated paid retries.

Private JSON reads request identity encoding to keep strong ETags for conditional writes. Compressed delivery can produce weak ETags even with cache bypass; never strip the weak prefix or pair stale content with a separately fetched current ETag. The storage diagnostic compares both representations and tests an isolated conditional overwrite without touching the budget ledger.

`revenue-test` uses the same extraction, independent verifier, revenue gates and metadata writer as the scheduled job. It searches for and reads a historical Remote OK disclosure, checks the expected USD 65,651 / September 2020 result, applies it only to a disposable content copy, and verifies the generated badge and persona context. It also rejects that old claim against current metadata and checks a real ambiguous Marc Lou claim. It never publishes test data. Results and conservative incremental spending are retained in `revenue-integration.json`; paid calls use the same $20 cap and durable cache. Explicit article author/publication metadata is retained even when publishers place it outside the article body.

Official references: [DeepSeek models and rates](https://api-docs.deepseek.com/quick_start/pricing), [DeepSeek Responses API](https://api-docs.deepseek.com/guides/responses_api), [DeepSeek Search API](https://api-docs.deepseek.com/guides/search), [scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

## Live integration verification — 2026-11-01

[Successful GitHub run](https://github.com/best-trading-indicator-tools/mobile-apps-chat/actions/runs/41293633194) exercised live search (including a verified link from a neighboring first-party post), original source retrieval, extraction, independent verification, the normal metadata writer, and generated card data. The historical positive control was Remote OK's USD 65,651 monthly revenue claim, September 2020. A disposable content copy produced the matching badge, source note and persona context; current production rejected that older claim. Marc Lou's current October post was read with its correction to $105,147; its normalized badge remained held because bare dollars do not establish USD. No test data was published. The live HTTP integration separately matched current canonical revenue metadata.

The test exposed and fixed missing article byline/publication metadata, speculative summaries of short financial posts, and rejection of authors' own republications. Explicit ISO publication timestamps are normalized to their stated calendar date; malformed and future dates still fail. The initial failed probes and successful probe together consumed $0.07661025 of the conservative shared ledger, bringing November to $3.2867125 at that point. This is budget accounting, not an invoice.


## Original videos and actionable lessons

Every real founder is eligible, including future roster additions. Both the Grok question and hosted discovery explicitly request original video URLs. Discovery is not an exhaustive feed crawl. User-supplied links belong in `content/research/source-inbox.json`; they are candidates, never evidence by themselves. The inbox is processed even when that founder already has a weekly checkpoint. Julia’s November 4 request is included explicitly.

The hosted reader uses pinned yt-dlp extractors for public X, YouTube, Instagram and TikTok posts, without cookies, logins, generic extraction or credentials. It validates source/uploader metadata, downloads only a bounded progressive HTTPS file from platform CDNs through public DNS checks, and decodes it locally. It reads the complete audio with `gpt-transcribe` and OCRs up to 12 frames spread from the opening to the ending. Both extraction and an independent verifier see the transcript, metadata, OCR and the same original sampled frames. Notes must contain supported, actionable guidance: a tactic, example, experiment or decision with its limitations. Empty promotion is held. Founder-shared examples are not automatically the founder’s personal results; unlabeled guest speech cannot be attributed to them. Visual sampling is not a complete viewing, and automatic speech/OCR can make errors.

The initial bounds are 30 minutes and 100 MB per video, with a 24 MB audio upload limit. Unsupported manifests, inaccessible/private posts, multi-video posts, missing identity, oversize media and extraction failures are reported as gaps. A readable post can still contribute explicitly text-only evidence; its video gap stays unresolved for later cycles. No access-control workaround or paid-provider retry is attempted. Supporting quotes remain capped at 25 words; only concise attributed paraphrases and coverage limits enter public knowledge. Raw media is temporary and deleted; bounded transcripts are cached in private research storage for repeat-run recovery, never committed to the repository.

Transcription uses the existing dedicated research key and shared ledger. Current verified official price: $0.0045/minute for `gpt-transcribe`. Its official model page is checked before a knowledge run; changed/deprecated pricing stops spending. Reserve rounded-up duration with padding before upload, store the result before settlement, and reuse it across weeks. Receipts use reported duration rounded up to whole minutes; missing usage retains the full reservation as a conservative estimate. Uncertain failures retain reservations and cannot be purchased again automatically. Frame analysis uses the existing research model and its full-context reservation. Provider invoices remain authoritative; runner/storage and the separate embedding ledger are unchanged.

A targeted incremental check can run through `founder-refresh.yml` with mode `knowledge`, `founder=<slug>`, and `inbox_only=true`. It uses the same evidence, budget, validation and publication gates and does not send or consume the weekly success email. Normal scheduled runs cover the entire real-founder roster. Existing text-only notes can gain materially new audio/frame evidence without inventing a newer publication date. The same canonical notes serve the website, MCP and portable skill; those client tools do not transcribe arbitrary URLs on demand.

Official transcription references: [model and duration price](https://developers.openai.com/api/docs/models/gpt-transcribe), [file transcription](https://developers.openai.com/api/docs/guides/speech-to-text).
