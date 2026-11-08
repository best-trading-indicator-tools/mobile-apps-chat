import { outOfCredit } from './provider-credit';
import { voiceTokenUsage, type TokenUsage } from './voice-cost';
import { MAX_MENTOR_OUTPUT_TOKENS } from "./request-cost";
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { ChatTurn } from "./chat-types";
import { anthropicMessages, openaiMessages, chatCompletionMessages } from "./provider-messages";

import { PROVIDERS, type ProviderId } from "./provider-catalog";
import { openaiClient, anthropicClient } from './provider-transport';
export { PROVIDERS, isProvider, type ProviderId } from "./provider-catalog";

class IncompleteReplyError extends Error {
  constructor(limit = false) {
    super(limit
      ? 'The model reached its reply limit before finishing. Ask it to continue.'
      : 'The model stopped before finishing this reply. Try asking again.');
  }
}

export type ChatRequest = {
  apiKey: string;
  model: string;
  persona: string; // stable, cacheable system block
  context?: string; // retrieved evidence, never part of the stable cache boundary
  mode: string; // per-mode system block
  effort: "low" | "medium";
  maxOutputTokens?: number;
  // Short routing requests should return JSON without DeepSeek's default high-effort thinking.
  fastJson?: boolean;
  backgroundTask?: boolean;
  messages: ChatTurn[];
  signal?: AbortSignal;
  // Called once when the model starts reasoning, so callers can show progress before any text.
  onThinking?: () => void;
  onUsage?: (usage: TokenUsage) => void;
};

// Lists supported models available to this key, in recommendation order. Doubles as key validation.
export async function listModels(provider: ProviderId, apiKey: string, signal?: AbortSignal): Promise<string[]> {
  const ids: string[] = [];
  if (provider === "anthropic") {
    const client = anthropicClient(apiKey);
    for await (const m of client.models.list({ limit: 100 }, { signal })) ids.push(m.id);
  } else {
    const client = openaiClient(provider, apiKey);
    for await (const m of client.models.list({ signal })) ids.push(provider === "gemini" ? m.id.replace(/^models\//, "") : m.id);
  }
  const available = new Set(ids);
  const ranked = PROVIDERS[provider].preferred.filter((id) => available.has(id));
  // Never offer embeddings, audio or image-generation models as chat fallbacks.
  return ranked;
}

// Streams plain text deltas for one assistant turn.
export async function* streamChat(provider: ProviderId, req: ChatRequest): AsyncGenerator<string> {
  if (provider === "anthropic") yield* streamAnthropic(req);
  else if (provider === "openai" || provider === "grok") yield* streamResponses(provider, req);
  else yield* streamCompletions(provider, req);
}

async function* streamAnthropic(req: ChatRequest): AsyncGenerator<string> {
  const client = anthropicClient(req.apiKey);
  const stream = client.beta.messages.stream({
    model: req.model,
    max_tokens: req.maxOutputTokens ?? MAX_MENTOR_OUTPUT_TOKENS,
    // Server-side fallback: if the model declines on policy grounds, the API retries
    // on its default fallback model inside the same call.
    ...(req.backgroundTask ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
    output_config: { effort: req.effort },
    system: [
      { type: "text", text: req.persona, cache_control: { type: "ephemeral" } },
      { type: "text", text: `${req.mode}\n\n${req.context || ""}` },
    ],
    messages: anthropicMessages(req.messages),
  }, { signal: req.signal });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
  const final = await stream.finalMessage();
  const usage = voiceTokenUsage('anthropic', final.model, final.usage);
  if (usage) req.onUsage?.(usage);
  if (final.stop_reason === 'max_tokens') throw new IncompleteReplyError(true);
  if (final.stop_reason === "refusal") {
    yield "\n\n_(The model declined to answer this one. Try rephrasing it.)_";
  }
}

async function* streamResponses(provider: "openai" | "grok", req: ChatRequest): AsyncGenerator<string> {
  const client = openaiClient(provider, req.apiKey);
  const stream = await client.responses.create({
    model: req.model,
    // Cache only stable instructions on models that charge for cache writes.
    // Changing evidence, timestamps and history must stay after the boundary.
    ...(provider === "grok" ? {
      input: [{ role: "system" as const, content: `${req.persona}\n\n${req.mode}\n\n${req.context || ""}` }, ...openaiMessages(req.messages)],
    } : /^(gpt-6(?:[.-]|$)|gpt-5\.6(?:[.-]|$))/.test(req.model) ? {
      prompt_cache_options: { mode: "explicit" as const, ttl: "30m" as const },
      input: [
        { role: "developer" as const, content: [{ type: "input_text" as const, text: req.persona, prompt_cache_breakpoint: { mode: "explicit" as const } }] },
        { role: "developer" as const, content: `${req.mode}\n\n${req.context || ""}` },
        ...openaiMessages(req.messages),
      ],
    } : {
      instructions: `${req.persona}\n\n${req.mode}\n\n${req.context || ""}`,
      input: openaiMessages(req.messages),
    }),
    reasoning: { effort: req.effort },
    max_output_tokens: req.maxOutputTokens ?? MAX_MENTOR_OUTPUT_TOKENS,
    store: false,
    stream: true,
  }, { signal: req.signal });
  for await (const event of stream) {
    if ((event.type === 'response.completed' || event.type === 'response.incomplete') && req.onUsage) {
      const usage = voiceTokenUsage(provider, event.response.model, event.response.usage);
      if (usage) req.onUsage(usage);
    }
    if (event.type === "response.output_text.delta") yield event.delta;
    else if (event.type === 'response.incomplete' && event.response.incomplete_details?.reason !== 'steered') {
      throw new IncompleteReplyError(event.response.incomplete_details?.reason === 'max_output_tokens');
    }
    else if (event.type === "error") throw Object.assign(new Error(event.message), {code:event.code});
    else if (event.type === "response.failed") throw Object.assign(new Error("The provider could not complete this response."), {code:event.response.error?.code});
  }
}

async function* streamCompletions(provider: "deepseek" | "gemini", req: ChatRequest): AsyncGenerator<string> {
  const client = openaiClient(provider, req.apiKey);
  const stream = await client.chat.completions.create({
    model: req.model,
    messages: [
      { role: "system", content: `${req.persona}\n\n${req.mode}\n\n${req.context || ""}` },
      ...chatCompletionMessages(req.messages),
    ],
    max_tokens: req.maxOutputTokens ?? MAX_MENTOR_OUTPUT_TOKENS,
    ...(provider === "gemini" ? { reasoning_effort: req.effort } : {}),
    // DeepSeek ignores effort and thinks at high effort for minutes, so low-effort modes skip thinking.
    ...((req.fastJson || req.backgroundTask || req.effort === "low") && provider === "deepseek" ? { thinking: { type: "disabled" } } : {}),
    ...(req.fastJson && provider === "deepseek" ? { response_format: { type: "json_object" as const } } : {}),
    stream: true,
    ...(req.onUsage ? { stream_options: { include_usage: true } } : {}),
  }, { signal: req.signal });
  let thinking = false, limited = false;
  for await (const chunk of stream) {
    const usage = voiceTokenUsage(provider, chunk.model || req.model, chunk.usage);
    if (usage) req.onUsage?.(usage);
    if (chunk.choices[0]?.finish_reason === 'length') limited = true;
    const delta = chunk.choices[0]?.delta as { content?: string | null; reasoning_content?: string | null } | undefined;
    if (delta?.reasoning_content && !thinking) { thinking = true; req.onThinking?.(); }
    if (delta?.content) yield delta.content;
  }
  // Read the final usage-only chunk before reporting truncation.
  if (limited) throw new IncompleteReplyError(true);
}

// Turns SDK errors into a short message that's safe to show the user (never echoes the key).
export function describeError(err: unknown): { status: number; message: string } {
  if (outOfCredit(err)) return { status: 402, message: 'This provider account has run out of API credit.' };
  if (err instanceof IncompleteReplyError) return { status: 502, message: err.message };
  // Google and xAI can report invalid keys as HTTP 400, with different error shapes.
  const providerError = err instanceof OpenAI.APIError ? err.error : undefined;
  const details = providerError?.details;
  const message = typeof providerError === "string" ? providerError :
    typeof providerError?.message === "string" ? providerError.message : "";
  const invalidKeyReason = Array.isArray(details) && details.some(detail =>
    detail?.reason === "API_KEY_INVALID" || detail?.reason === "API_KEY_EXPIRED");
  const invalidKeyMessage = err instanceof OpenAI.BadRequestError &&
    /API key not valid|Please pass a valid API key|Incorrect API key provided|API key expired/i.test(message);
  if (invalidKeyReason || invalidKeyMessage || err instanceof Anthropic.AuthenticationError || err instanceof OpenAI.AuthenticationError) {
    return { status: 401, message: "That API key was rejected by the provider. Double-check it in Settings." };
  }
  if (err instanceof Anthropic.PermissionDeniedError || err instanceof OpenAI.PermissionDeniedError) {
    return { status: 403, message: "Your key doesn't have access to this model. Pick another model in Settings." };
  }
  if (err instanceof Anthropic.NotFoundError || err instanceof OpenAI.NotFoundError) {
    return { status: 404, message: "This model isn't available on your account. Pick another model in Settings." };
  }
  if (err instanceof Anthropic.RateLimitError || err instanceof OpenAI.RateLimitError) {
    return { status: 429, message: "The provider rate-limited your key (or you're out of credits). Try again in a moment." };
  }
  if (err instanceof Anthropic.BadRequestError || err instanceof OpenAI.BadRequestError) {
    return { status: 400, message: "The provider rejected this request. Try a different model, a shorter chat, or fewer images." };
  }
  if (err instanceof Anthropic.APIError || err instanceof OpenAI.APIError) {
    return { status: 502, message: `Provider error (${err.status ?? "network"}). Try again.` };
  }
  return { status: 500, message: "Something went wrong talking to the model. Try again." };
}
