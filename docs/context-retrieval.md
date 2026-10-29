# Knowledge retrieval and API costs

Sauce uses local lexical retrieval (a form of RAG), not a vector database or an extra LLM call. The full canonical personas and source library remain on disk. New research is ingested by the existing build script.

For each reply:

1. Preserve the selected persona's identity, writing style and evidence rules in a stable instruction prefix.
2. Search only that persona's research. Weight the current question above recent questions and the selected app profile. Retrieved source notes retain their URLs and evidence labels.
3. Retrieve up to 12,000 characters of persona passages and 8,000 characters of sourced notes. Older oversized prose dossiers are split at paragraph/post boundaries; tables stay intact.
4. Add up to 10,000 characters of shared paywall reference data plus methodology only for relevant questions. The dedicated expert retrieves from its own full skill. Keep the persona's advice primary and preserve report-specific citation restrictions.
5. Fetch Apple's current guidelines as before, then select applicable complete rule families with parents and exceptions. A comprehensive review can still need the full rules. Keep the failed-live-check warning and checked date outside the cached prefix.

Missing evidence is unknown, not permission to invent an answer. Retrieval relevance is lexical and cannot guarantee recall for every paraphrase. The next scaling step is a hybrid lexical/embedding index with persona, source and date filters, followed by the same fixed-budget passage selection. A vector database alone does not reduce token usage; the context assembly budget does. Do not send the entire library to a model to choose passages.

## Caching and helper models

GPT-5.6 and GPT-6 requests use one explicit 30-minute cache breakpoint after stable instructions. Changing research, timestamps, mode, conversation and media are outside that boundary. Legacy OpenAI models use their existing implicit behavior. Anthropic caches only the explicit stable system block. Real cache hits depend on the provider and are not guaranteed by request-shape tests.

OpenAI titles and shared web lookup use GPT-6 Luna, regardless of the selected answer model. Gemini titles use 2.5 Flash Lite, DeepSeek titles use the canonical Flash alias and Claude helpers use Sonnet 5.5. Grok retains its selected model. If a helper is unavailable, report failure or retain the fallback title; never retry on an expensive answer model. Mentor answer model selection and billing settings are unchanged.

## Cost preview

Team requests show a preview before any audio, web lookup or mentor call. Closing it preserves the draft and attachments. It needs no API key and calls no provider. It uses the same prompt builder and local Apple snapshot, UTF-8 text-size estimates, fresh cache-write rates and a 512–16,000 output-token range including reasoning. Standard OpenAI rates are dated and become unavailable after 30 days unless refreshed. Unknown rates are not displayed as zero.

The preview explicitly excludes media input charges, audio analysis, web lookup and its new findings, title helper calls, retries and tax/surcharges. It is a text-reply estimate, not a total quote or enforced spending cap. Price and token details are returned; keys, prompt contents and source dossiers are not returned by the estimate endpoint.

Pricing source: https://developers.openai.com/api/docs/pricing
Cache protocol: https://developers.openai.com/api/docs/guides/prompt-caching
Helper model: https://developers.openai.com/api/docs/models/gpt-6-luna
