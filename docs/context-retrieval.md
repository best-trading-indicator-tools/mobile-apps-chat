# Knowledge retrieval and API costs

Sauce uses local lexical retrieval (a form of RAG), not a vector database or an extra LLM call. The full canonical personas and source library remain on disk. New research is ingested by the existing build script.

For each reply:

1. Preserve the selected persona's identity, writing style and evidence rules in a stable instruction prefix.
2. Search only that persona's research. Weight the current question above recent questions and the selected app profile. Retrieved source notes retain their URLs and evidence labels.
3. Retrieve up to 12,000 characters of persona passages and 8,000 characters of sourced notes. Older oversized prose dossiers are split at paragraph/post boundaries; tables stay intact.
4. Add up to 10,000 characters of shared paywall reference data plus methodology only for relevant questions. The dedicated expert retrieves from its own full skill. Keep the persona's advice primary and preserve report-specific citation restrictions.
5. Fetch Apple's current guidelines as before, then select applicable complete rule families with parents and exceptions. A comprehensive review can still need the full rules. Keep the failed-live-check warning and checked date outside the cached prefix.

Missing evidence is unknown, not permission to invent an answer. Keyword search remains the fallback. When enabled, hybrid search combines keyword ranking with embedding similarity, filtered to the requested persona before ranking. Reciprocal rank fusion selects whole passages under the same 12,000/8,000-character budgets. Source URLs, dates and evidence labels stay attached. Unverified leads are not embedded as source notes. Ranking can still miss relevant evidence; it is not proof that the library contains every answer.

## Hybrid search and the owner budget

Production uses OpenAI `text-embedding-3-small`, 512 dimensions. The index is a server-only file in `content/search/index.json`, not a database subscription or a browser download. Source passages are content-hashed; changed or new passages fall back to keyword matching until indexed. Existing vectors are reused during updates and deleted passages are removed. Apple's live rules and the shared paywall reference keep their existing separate retrieval paths.

Only a short excerpt of the current and recent user questions (at most 512 tokens total) is embedded. Uploads, transcripts, assistant answers and saved app profile fields are excluded. App profile keywords still help rank locally. This request uses Sauce's server credential, even when replies use another provider. Settings and onboarding disclose this and offer keyword-only search. No questions or user credentials are persisted by search. Invited mentors reuse a signed, ten-minute query vector in tab memory, bound to the question and user-key hash; it is never written to chat history. Each mentor still searches their own research.

Configuration, all server-only:

- `SAUCE_HYBRID_SEARCH=enabled` enables hybrid search. Removing it disables paid search.
- `SAUCE_EMBEDDING_API_KEY` is the owner's embedding credential, stored as a Vercel production Secret. It is never used for mentor replies or helper models.
- `SAUCE_RETRIEVAL_SECRET` signs transient query vectors. Keep it private and rotate by replacing the secret.
- `BLOB_READ_WRITE_TOKEN` accesses the private `sauce-search-budget` store. No source documents, chat text, private vectors or keys are written there, only monthly spending reservations and call counts.

The $10 calendar-month cap covers embedding requests for both indexing and questions, across all users. The month resets at midnight on the first in Asia/Dubai. Before every provider request, an ETag conditional write atomically reserves the exact input-token cost. Failed or uncertain calls retain their reservation conservatively. No provider retries or automatic reindexing happen in builds. There is also a global 120 embedding-call/minute ceiling. Concurrent conflicts, unavailable/corrupt storage, provider failures, missing configuration, expired pricing or an exhausted budget all fall back to keyword search. Normal paid BYOK replies still work.

This is **not a $10 subscription**, not a prepaid purchase, and not a cap on the user's answer-model bill. It caps owner-funded embeddings at the verified pre-tax rate of $0.02 per million tokens. Vercel hosting/Blob operations and taxes are separate. OpenAI account/project budgets cover other uses independently. Prices were checked on 2026-10-29; paid embeddings automatically pause on 2026-12-01 until `NANODOLLARS_PER_TOKEN` and `PRICE_VALID_UNTIL` in `src/lib/search/budget.ts` are reviewed against the official rate. Do not silently extend the date or change the cap without checking the rate.

After a research update, explicitly run `npm run knowledge:index` in an authorized operator environment with the embedding and Blob credentials. It embeds only missing content hashes, includes the cost in the same monthly counter, checkpoints successful batches, and reports billed tokens/cost. Commit the resulting index with the research update. A failed run can be resumed without paying to regenerate completed vectors. `npm run knowledge:index -- --status` reads the current month's conservative reservation total; it does not call OpenAI. Credentials belong outside the repository and must never be passed on a command line or printed.

Embedding model and rate: https://developers.openai.com/api/docs/models/text-embedding-3-small
Storage concurrency and consistency: https://vercel.com/docs/vercel-blob/using-blob-sdk
Storage operation charges: https://vercel.com/docs/vercel-blob/usage-and-pricing

## Caching and helper models

GPT-5.6 and GPT-6 requests use one explicit 30-minute cache breakpoint after stable instructions. Changing research, timestamps, mode, conversation and media are outside that boundary. Legacy OpenAI models use their existing implicit behavior. Anthropic caches only the explicit stable system block. Real cache hits depend on the provider and are not guaranteed by request-shape tests.

OpenAI titles and shared web lookup use GPT-6 Luna, regardless of the selected answer model. Gemini titles use 2.5 Flash Lite, DeepSeek titles use the canonical Flash alias and Claude helpers use Sonnet 5.5. Grok retains its selected model. If a helper is unavailable, report failure or retain the fallback title; never retry on an expensive answer model. Mentor answer model selection and billing settings are unchanged.

## Cost preview

Team requests show a preview before any audio, web lookup or mentor call. Closing it preserves the draft and attachments. It needs no API key and calls no provider. It uses the same prompt builder and local Apple snapshot, UTF-8 text-size estimates, fresh cache-write rates and a 512–16,000 output-token range including reasoning. Standard OpenAI rates are dated and become unavailable after 30 days unless refreshed. Unknown rates are not displayed as zero.

The preview explicitly excludes media input charges, audio analysis, web lookup and its new findings, title helper calls, retries and tax/surcharges. It runs keyword retrieval without calling the embedding provider; actual semantic matches may change the input size within the fixed research budget. It is a text-reply estimate, not a total quote or enforced spending cap. Price and token details are returned; keys, prompt contents and source dossiers are not returned by the estimate endpoint.

Pricing source: https://developers.openai.com/api/docs/pricing
Cache protocol: https://developers.openai.com/api/docs/guides/prompt-caching
Helper model: https://developers.openai.com/api/docs/models/gpt-6-luna
