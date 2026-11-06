# Knowledge retrieval and API costs

Sauce combines local keyword retrieval with optional semantic retrieval from a file-based index. It does not need an extra answer-model call to choose passages. The full canonical personas and source library remain on disk. New research is ingested by the existing build script.

For each reply:

1. Preserve the selected persona's identity, writing style and evidence rules in a stable instruction prefix.
2. Search only that persona's research. Weight the current question above recent questions and the selected app profile. Retrieved source notes retain their URLs and evidence labels.
3. Retrieve up to 12,000 characters of persona passages and 8,000 characters of sourced notes. Older oversized prose dossiers are split at paragraph/post boundaries; tables stay intact.
4. Add up to 10,000 characters of shared paywall reference data plus methodology only for relevant questions. The dedicated expert retrieves from its own full skill. Keep the persona's advice primary and preserve report-specific citation restrictions.
5. Fetch Apple's current guidelines as before, then select applicable complete rule families with parents and exceptions. A comprehensive review can still need the full rules. Keep the failed-live-check warning and checked date outside the cached prefix.

Missing evidence is unknown, not permission to invent an answer. Keyword search remains the fallback. When enabled, hybrid search combines keyword ranking with embedding similarity, filtered to the requested persona before ranking. Reciprocal rank fusion selects whole passages under the same 12,000/8,000-character budgets. Source URLs, dates and evidence labels stay attached. Unverified leads are not embedded as source notes. Ranking can still miss relevant evidence; it is not proof that the library contains every answer.

Reviewed shared knowledge, including EP, creator research, app experiments and source diagrams, has its own index scope. The website reuses the same query vector for both mentor and shared evidence: no second query-embedding call or budget increase. Shared sources retain their real authors; they never become the mentor's own experience. Partial archived excerpts stay keyword-only. Missing/stale shared vectors fall back to keyword ranking. MCP, HTTP and the portable skill use the same canonical sources and local selector, without anonymously charging the embedding budget; hosts can reformulate public topic queries with their own tools.

Shared selection reserves evidence for distinct requested mechanisms (for example onboarding, offer, placement and in-app ads) before filling remaining space. It retains complete source claims, coverage and limits. The ordinary shared budget is 8,000 characters; questions with at least three recognized decision facets get at most 16,000. An explicitly supplied budget remains binding. Editorial channel priorities, creator/app fit and duplicate filtering still apply. Distinct passages from one deck/article can coexist when they answer different requested decisions. Conservative follow-up resolution carries the prior topic into referential questions; concrete new topics do not inherit old campaign intent. Paid acquisition, in-app advertising and HTML search metadata remain distinct. These rules supplement semantic matching; they do not constitute coverage of every possible question.

## Hybrid search and the owner budget

Production uses OpenAI `text-embedding-3-small`, 512 dimensions. The index is a server-only file in `content/search/index.json`, not a database subscription or a browser download. Source passages are content-hashed; changed or new passages fall back to keyword matching until indexed. Existing vectors are reused during updates and deleted passages are removed. Apple's live rules and the shared paywall reference keep their existing separate retrieval paths.

Only a short excerpt of the current and recent user questions (at most 512 tokens total) is embedded. Uploads, transcripts, assistant answers and saved app profile fields are excluded. App profile keywords still help rank locally. This request uses Sauce's server credential, even when replies use another provider. Settings and onboarding disclose this and offer keyword-only search. No questions or user credentials are persisted by search. Invited mentors reuse a signed, ten-minute query vector in tab memory, bound to the question and user-key hash; it is never written to chat history. Each mentor still searches their own research.

Configuration, all server-only:

- `SAUCE_HYBRID_SEARCH=enabled` enables hybrid search. Removing it disables paid search.
- `SAUCE_EMBEDDING_API_KEY` is the owner's embedding credential, stored as a Vercel production Secret. It is never used for mentor replies or helper models.
- `SAUCE_RETRIEVAL_SECRET` signs transient query vectors and API-key verification proofs. Keep it private and rotate by replacing the secret.
- `BLOB_READ_WRITE_TOKEN` accesses the private `sauce-search-budget` store. No source documents, chat text, private vectors, raw IP addresses or keys are written there. It holds spending reservations, call counts and daily anonymous anti-abuse counters.

The $10 calendar-month cap covers embedding requests for both indexing and questions, across all users. The month resets at midnight on the first in Asia/Dubai. Before every provider request, an ETag conditional write atomically reserves the exact input-token cost. Failed or uncertain calls retain their reservation conservatively. No provider retries or automatic reindexing happen in builds. There is also a global 120 embedding-call/minute ceiling. Concurrent conflicts, unavailable/corrupt storage, provider failures, missing configuration, expired pricing or an exhausted budget all fall back to keyword search. Normal paid BYOK replies still work.

This is **not a $10 subscription**, not a prepaid purchase, and not a cap on the user's answer-model bill. It caps owner-funded embeddings at the verified pre-tax rate of $0.02 per million tokens. Vercel hosting/Blob operations and taxes are separate. OpenAI account/project budgets cover other uses independently. Prices were checked on 2026-10-29; paid embeddings automatically pause on 2026-12-01 until `NANODOLLARS_PER_TOKEN` and `PRICE_VALID_UNTIL` in `src/lib/search/budget.ts` are reviewed against the official rate. Do not silently extend the date or change the cap without checking the rate.

Knowledge changes on `main` automatically run `.github/workflows/knowledge-index.yml`. The path filter covers persona/roster changes, generated knowledge, the index and its extraction/indexing code. Ordinary UI/code changes outside those paths, chat requests, page loads and routine builds do not trigger indexing. The workflow rebuilds and validates the source modules, embeds only missing content hashes, commits derived files directly to `main`, and deploys the research and available index together to the existing Sauce project. It does not add research, approve sources or change evidence labels.

The workflow uses private Actions secrets `SAUCE_EMBEDDING_API_KEY` and `BLOB_READ_WRITE_TOKEN`, reserving costs through the same monthly ledger as live queries. `SAUCE_VERCEL_DEPLOY_TOKEN` is scoped to the Sauce project; project/team IDs are repository variables. Secrets are passed only to the steps that need them. The repository remains private, the workflow runs only on `main`, and no pull-request trigger can obtain these secrets. Action versions are pinned to commit IDs. The normal repository-scoped `GITHUB_TOKEN` commits the generated index; its pushes do not recursively trigger this workflow.

Unchanged knowledge is a true no-op: it does not need credentials, call OpenAI, rewrite the timestamp or create an empty commit. Successful new batches are checkpointed under ignored `.cache/knowledge-index/` and saved in the private Actions cache. If a later batch fails, the canonical index stays intact; a later run reuses completed batches while that cache is available. The workflow can still build and publish new knowledge with keyword fallback, then marks the run failed with a clear summary. Build/push/deployment failures can separately prevent publication and must be checked. There is no unbounded automatic retry loop. A lost/evicted checkpoint or an uncertain provider response can require a charged retry; the monthly cap still applies.

One indexing job runs at a time. It checks the current remote `main` before pushing derived files and again before and after creating an unpromoted production deployment. A changed main stops publication instead of force-pushing or promoting stale code, including when a concurrent push rejects the derived-files commit. A superseded publication exits cleanly with a notice, a summary and step outputs `status=superseded` and `published=false`; a green run alone is not proof of publication. Check the newer publishing run, or retry against current main with `gh workflow run knowledge-index.yml --ref main` if no replacement is queued. Blog editions use the same guard and submit URLs only after a verified promotion (`published=true`). Authentication, network, build, deployment and semantic-indexing failures still fail the run. The weekly research automation waits for this result and reports actionable issues; it does not launch a second deployment. CI runtime/cache and Vercel charges remain separate from the embedding cap.

The integration, indexing and founder-research workflows set `ONNXRUNTIME_NODE_INSTALL=skip` only during dependency installation. This skips ONNX Runtime's external CUDA download, which these jobs do not use, while preserving other package install scripts and bundled browser speech assets.

`npm run knowledge:check` rebuilds source modules and prints local index coverage without credentials or network calls. `npm run knowledge:index` remains available for authorized local maintenance; it uses the same incremental engine and checkpoint, and logs successful embedding tokens/cost separately from the ledger's conservative reservations. `npm run knowledge:index -- --status` reads the current month's reservations without calling OpenAI. Credentials belong outside the repository and must never be passed on a command line or printed.

Embedding model and rate: https://developers.openai.com/api/docs/models/text-embedding-3-small
Storage concurrency and consistency: https://vercel.com/docs/vercel-blob/using-blob-sdk
Storage operation charges: https://vercel.com/docs/vercel-blob/usage-and-pricing

## Abuse protection

Paid query embeddings require a valid user API key, verified by the provider's model-list endpoint when the user connects. A signed proof binds that provider and key for 24 hours and is saved in the browser alongside the key and removed with it; neither enters the preferences record. Before an opted-in website turn, an expired/missing proof is refreshed through the same model-list endpoint with a five-second timeout. The renewed proof is reused in memory, with a ten-minute failure backoff; the saved key and selected model are unchanged. Opt-out and free replies skip this refresh. Missing, forged or expired proofs still fail closed on the server and use keyword search without reading the spending ledger or calling the embedding API. Revoking a key at the provider does not instantly revoke an already-issued proof, so quotas and bot checks still apply.

Vercel BotID Basic checks browser requests before owner-funded retrieval. Both client and server explicitly select **Basic**, which is free; do not enable billable Deep Analysis. Bots, bypassed checks, verified crawlers and failed checks get keyword search. This safeguard does not block MCP or require an account/CAPTCHA flow. In development, a bypassed check also falls back to keywords; tests mock an explicit human verdict.

Every new query embedding atomically reserves all of these limits in the same private Blob ledger:

- 10 per minute and 200 per Dubai calendar day per verified provider key.
- 30 per minute and 500 per day per IP. IPv6 privacy addresses share a /64 quota.
- $0.50 per day for all query embeddings combined, inside the existing $10 monthly embedding cap.
- The existing global 120 embedding requests per minute ceiling.

Daily HMAC identifiers prevent storing raw keys/IPs and change each day. Production trusts only Vercel's overwritten `x-vercel-forwarded-for` header, not client-provided forwarding headers. Daily counters are replaced on the next day's request; the ledger preserves the month's spend. At most 4,000 daily actor entries are accepted; filling this bound falls back to keywords rather than evicting active quotas. Operator indexing is covered by the monthly cap but not visitor quotas or the daily query cap.

Repeated queries for the same key share in-flight work and a bounded ten-minute per-instance vector cache. Failures back off for ten seconds. The signed vector also avoids repeat charges across invited mentors and server instances. Cache hits cost no embeddings, including after a spending cap is reached. Durable quotas cover cold starts and multiple instances; the cache itself is an optimization, not the security boundary.

The Vercel project firewall limits combined `POST /api/chat` and `POST /api/models` traffic to 60 requests per minute per IP before application execution. An exceeded edge limit returns HTTP 429; it does not call the app. Other paths, including integrations, are unchanged. The rule is project infrastructure configured with `vercel firewall`, not part of a deployment's code. Review the staged diff before publishing firewall changes. Keep any unrelated rules.

These controls bound embedding spend at the configured token rate. They do not make the service immune to distributed abuse: attackers can exhaust shared search capacity and force keyword fallback, and Vercel/Blob traffic costs are separate. Monitor those costs and tighten/challenge abusive traffic at the edge if necessary. No provider secret is exposed to the client, and indexing cannot be triggered by a public request.

BotID Basic: https://vercel.com/docs/botid
Rate limiting and pricing: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting

## Caching and helper models

GPT-5.6 and GPT-6 requests use one explicit 30-minute cache breakpoint after stable instructions. Changing research, timestamps, mode, conversation and media are outside that boundary. Legacy OpenAI models use their existing implicit behavior. Anthropic caches only the explicit stable system block. Real cache hits depend on the provider and are not guaranteed by request-shape tests.

OpenAI titles and shared web lookup use GPT-6 Luna, regardless of the selected answer model. Gemini titles use 2.5 Flash Lite, DeepSeek titles use the canonical Flash alias and Claude helpers use Sonnet 5.5. Grok retains its selected model. If a helper is unavailable, report failure or retain the fallback title; never retry on an expensive answer model. Mentor answer model selection and billing settings are unchanged.

## Cost estimation endpoint

Website Send starts the selected mentor round directly. There is no cost-confirmation screen or pre-send estimation request. The standalone `/api/chat/estimate` endpoint remains available for explicit estimates; it is not part of the composer flow. It needs no API key and calls no provider. It uses the same prompt builder and local Apple snapshot, UTF-8 text-size estimates, fresh cache-write rates and a 512–16,000 output-token range including reasoning. Standard OpenAI rates are dated and become unavailable after 30 days unless refreshed. Unknown rates are not returned as zero.

The estimate excludes media input charges, audio analysis, web lookup and its new findings, title helper calls, retries and tax/surcharges. It runs keyword retrieval without calling the embedding provider; actual semantic matches may change the input size within the fixed research budget. It is a text-reply estimate, not a total quote or enforced spending cap. Price and token details are returned; keys, prompt contents and source dossiers are not returned by the estimate endpoint.

Pricing source: https://developers.openai.com/api/docs/pricing
Cache protocol: https://developers.openai.com/api/docs/guides/prompt-caching
Helper model: https://developers.openai.com/api/docs/models/gpt-6-luna
