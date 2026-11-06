import { estimateVoiceReply, priceVoiceUsage, VOICE_MAX_OUTPUT, type CallReplyCost } from '@/lib/voice-cost';
import { requestKey, rejectCrossOrigin } from '@/lib/key-request';
import { buildChatPrompt } from "@/lib/chat-prompt";
import { getFounder } from "@/lib/founders";
import { describeError, isProvider, streamChat, PROVIDERS } from "@/lib/providers";
import { cleanMessages } from "@/lib/chat-validation";
import { MAX_REQUEST_BYTES, supportsImages } from "@/lib/chat-types";
import { PERSONAS } from "@/data/personas.generated";
import { appleRulesApply, currentAppleGuidelines } from "@/lib/apple-guidelines";
import { FREE_MAX_OUTPUT_TOKENS, FREE_MODEL, FREE_PROVIDER, freeRoastKey, reserveFreeRoast } from "@/lib/free-roast";
import { mentorParticipants, mentorContext, cleanTeamRound, teamDeliveryContext, roundWordLimit } from "@/lib/mentor-context";
import { streamCheckedChat } from '@/lib/answer-quality';
import type { AnswerNotice } from '@/lib/answer-errors';
import { retrieveHybrid } from '@/lib/search/retrieval';
import { authorizeSearch } from '@/lib/search/access';
import { knowledgeQuery } from '@/lib/knowledge';

export const maxDuration = 300;
function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}
async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) throw new Error("Request too large. Start a new chat or attach fewer screenshots.");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Empty request.");
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > MAX_REQUEST_BYTES) {
      await reader.cancel();
      throw new Error("Request too large. Start a new chat or attach fewer screenshots.");
    }
    text += decoder.decode(chunk.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const userKey = requestKey(request);
  if (userKey && userKey.length > 512) return error("Add your API key in Settings to start chatting.", 401);
  let body;
  try { body = await readBody(request); }
  catch (e) { return error(e instanceof SyntaxError ? "Invalid request." : (e as Error).message, 400); }
  if (!body || typeof body !== "object") return error("Invalid request.", 400);
  // Without a key, a visitor's first message can use the owner-funded free roast.
  const free = !userKey && body.free === true;
  if (body.delivery === 'voice' && !userKey) return error('Connect your own AI provider key to start a call.', 401);
  if (!userKey && !free) return error("Add your API key in Settings to start chatting.", 401);
  const apiKey = userKey || freeRoastKey() || "";
  const provider = free ? FREE_PROVIDER : body.provider, model = free ? FREE_MODEL : body.model;
  const { slug, mode } = body;
  if (!isProvider(provider) || typeof model !== "string" || (!free && !PROVIDERS[provider].preferred.includes(model)) || typeof slug !== "string") {
    return error("Choose a supported chat model in Settings.", 400);
  }
  const founder = getFounder(slug);
  const persona = PERSONAS[slug];
  if (!founder || !persona) return error("Unknown persona.", 404);
  let messages;
  let participants;
  let round;
  try {
    participants = mentorParticipants(body.participants, slug, body.hostSlug);
    round = cleanTeamRound(body.round, participants, slug);
    messages = cleanMessages(body.messages, body.delivery === 'voice' ? [] : round?.respondents.slice(0, round.index));
  }
  catch (e) { return error((e as Error).message, 400); }
  if (free && (participants.length > 1 || messages.length !== 1 || messages[0].role !== "user" || messages[0].video)) {
    return error("The free roast covers one first message with text or screenshots. Add your API key in Settings to keep chatting.", 402);
  }
  if (messages.some(m => m.images?.length || m.video) && !free && !supportsImages(provider, model)) {
    return error("This model cannot read images or video frames. Choose a vision-capable model in Settings.", 400);
  }
  if (provider === "grok" && messages.some(m => m.images?.some(image => image.mediaType === "image/webp"))) {
    return error("Grok accepts PNG or JPEG screenshots. Reattach this image so Sauce can prepare a JPEG copy.", 400);
  }
  const abort = new AbortController();
  const onAbort = () => abort.abort(request.signal.reason);
  // Return a readable error before the hosting platform cuts off the response.
  const deadline = setTimeout(() => abort.abort(new DOMException('Reply deadline reached', 'TimeoutError')), 270000);
  deadline.unref?.();
  request.signal.addEventListener("abort", onAbort, { once: true });
  if (request.signal.aborted) onAbort();
  const cleanup = () => { clearTimeout(deadline); request.signal.removeEventListener("abort", onAbort); };
  // Only App Store topics pay for the live Apple check, its prompt context and the reply footer.
  let apple = null;
  try { if (appleRulesApply(founder, messages)) apple = await currentAppleGuidelines(abort.signal); }
  catch (err) { cleanup(); const detail = describeError(abort.signal.reason || err); return error(detail.message, detail.status); }
  const conversation = mentorContext(messages, slug, body.hostSlug || slug);
  let retrieval: Awaited<ReturnType<typeof retrieveHybrid>> = {};
  try {
    abort.signal.throwIfAborted();
    const actors = free || body.hybridSearch === false || process.env.SAUCE_HYBRID_SEARCH !== 'enabled' ? null : await authorizeSearch(request, provider, apiKey);
    retrieval = actors ? await retrieveHybrid(slug, messages, participants, apiKey, body.retrievalToken, abort.signal, actors) : {};
  } catch (err) { cleanup(); const detail = describeError(abort.signal.reason || err); return error(detail.message, detail.status); }
  let markThinking = () => {};
  const thinking = new Promise<"thinking">(resolve => { markThinking = () => resolve("thinking"); });
  const prompt = buildChatPrompt(founder, messages, typeof mode === "string" ? mode : undefined, participants, apple, false, retrieval.selection, body.delivery === 'voice' ? 'voice' : undefined);
  if (body.delivery !== 'voice') prompt.mode += teamDeliveryContext(messages, round);
  if (free) {
    // Worst-case cost: bytes / 2 per token, plus 1,500 tokens per screenshot.
    const inputTokens = Math.ceil(new TextEncoder().encode(prompt.persona + prompt.mode + (prompt.context || "") + JSON.stringify(conversation.map(m => m.content))).length / 2)
      + 1500 * (messages[0].images?.length || 0);
    const result = await reserveFreeRoast(request, inputTokens);
    if (result !== "ok") {
      cleanup();
      return error(result === "used" ? "You've used today's free roast. Add your API key in Settings to keep chatting. Sauce is free; you only pay your AI provider."
        : "Free roasts are unavailable right now. Add your API key in Settings to chat. Sauce is free; you only pay your AI provider.", 402);
    }
  }
  let usageCost: CallReplyCost | undefined;
  let progress: 'thinking' | 'checking' | 'repairing' = 'thinking';
  const notices: AnswerNotice[] = [];
  const chatRequest = {
    apiKey, model, ...prompt, messages: conversation, signal: abort.signal,
    ...(free ? { maxOutputTokens: FREE_MAX_OUTPUT_TOKENS } : body.delivery === 'voice' ? { maxOutputTokens: VOICE_MAX_OUTPUT, onUsage: (usage: import('@/lib/voice-cost').TokenUsage) => { usageCost = priceVoiceUsage(provider, usage); } } : {}),
    onThinking: () => markThinking(),
  };
  const deltas = free || body.delivery === 'voice' ? streamChat(provider, chatRequest)
    : streamCheckedChat(provider, chatRequest, { wordLimit: roundWordLimit(messages, round), originalQuestion: knowledgeQuery(messages).focus, planningConversation: messages, onPlanningDiagnostics: counts => console.info(JSON.stringify({ marker: 'sauce_planning_health', version: 1, ...counts })), onChecking: () => { progress = 'checking'; markThinking(); }, onRepairing: () => { progress = 'repairing'; markThinking(); }, onNotice: notice => notices.push(notice) });
  // Reasoning can take minutes. Once it starts the provider has accepted the request, so stream progress now.
  const first = deltas.next();
  let started: IteratorResult<string> | "thinking";
  try { started = await Promise.race([first, thinking]); }
  catch (err) { cleanup(); const detail = describeError(abort.signal.reason || err); return error(detail.message, detail.status); }
  const encoder = new TextEncoder();
  const encode = (event: object) => encoder.encode(JSON.stringify(event) + "\n");
  let firstPending = true, cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      if (body.delivery === 'voice') controller.enqueue(encode({ type: 'call-cost', cost: { ...estimateVoiceReply(provider, model, prompt.persona, prompt.mode + prompt.context + JSON.stringify(conversation.map(({ images, video, ...m }) => ({ ...m, media: !!images?.length || !!video }))), conversation.some(m => !!m.images?.length || !!m.video)), model, basis: 'estimated' } }));
      if (apple) controller.enqueue(encode({ type: "apple-policy", check: apple.check }));
      if (retrieval.token) controller.enqueue(encode({ type: 'retrieval-context', token: retrieval.token }));
      if (started === "thinking") controller.enqueue(encode({ type: progress }));
    },
    async pull(controller) {
      try {
        const next = firstPending ? first : deltas.next();
        // Keep the connection live and show progress while drafts are held for review.
        let timer: ReturnType<typeof setInterval> | undefined;
        if (!free && body.delivery !== 'voice') timer = setInterval(() => {
          if (!abort.signal.aborted && !cancelled) controller.enqueue(encode({ type: progress }));
        }, 4000);
        let chunk;
        try { chunk = await next; } finally { if (timer) clearInterval(timer); }
        firstPending = false;
        if (cancelled) return;
        for (const notice of notices.splice(0)) controller.enqueue(encode({ type: 'notice', notice }));
        if (chunk.done) {
          if (usageCost) controller.enqueue(encode({ type: 'call-cost', cost: usageCost }));
          controller.enqueue(encode({ type: "done" })); controller.close(); cleanup();
        } else controller.enqueue(encode({ type: "delta", text: chunk.value }));
      } catch (err) {
        if (!cancelled) {
          if (usageCost) controller.enqueue(encode({ type: 'call-cost', cost: usageCost }));
          controller.enqueue(encode({ type: "error", message: describeError(abort.signal.reason || err).message })); controller.close();
        }
        cleanup();
      }
    },
    async cancel() { cancelled = true; abort.abort(); cleanup(); await deltas.return(undefined).catch(() => {}); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
