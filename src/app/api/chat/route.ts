import { freeConversationAllowed } from '@/lib/free-allowance';
import { estimateVoiceReply, sumCosts, priceVoiceUsage, VOICE_MAX_OUTPUT, type CallReplyCost } from '@/lib/voice-cost';
import { requestKey, rejectCrossOrigin } from '@/lib/key-request';
import { chatReplyEvents } from '@/lib/call-visual-stream';
import { readMentorRevenue } from "@/lib/mentor-revenue";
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
import { retrieveHybrid } from '@/lib/search/retrieval';
import { authorizeSearch } from '@/lib/search/access';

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
    messages = cleanMessages(body.messages, round?.respondents.slice(0, round.index));
  }
  catch (e) { return error((e as Error).message, 400); }
  if (free && (!freeConversationAllowed(messages, participants))) {
    return error("Free chat includes three replies a day: one mentor and two follow-ups, or one opening round with up to three mentors, using text or screenshots. For more text replies and groups, pair your computer or use a provider key. Video reviews need a paired visual agent or a vision-capable API model.", 402);
  }
  if (messages.some(m => m.images?.length || m.video) && !free && !supportsImages(provider, model)) {
    return error("This model cannot read images or video frames. Choose a vision-capable model in Settings.", 400);
  }
  if (provider === "grok" && messages.some(m => m.images?.some(image => image.mediaType === "image/webp"))) {
    return error("Grok accepts PNG or JPEG screenshots. Reattach this image so Sauce can prepare a JPEG copy.", 400);
  }
  const abort = new AbortController();
  const onAbort = () => abort.abort();
  request.signal.addEventListener("abort", onAbort, { once: true });
  if (request.signal.aborted) abort.abort();
  const cleanup = () => request.signal.removeEventListener("abort", onAbort);
  // Only App Store topics pay for the live Apple check, its prompt context and the reply footer.
  let apple = null;
  try { if (appleRulesApply(founder, messages)) apple = await currentAppleGuidelines(abort.signal); }
  catch { cleanup(); return error("Request cancelled.", 499); }
  const conversation = mentorContext(messages, slug, body.hostSlug || slug);
  const actors = free || body.hybridSearch === false || process.env.SAUCE_HYBRID_SEARCH !== 'enabled' ? null : await authorizeSearch(request, provider, apiKey);
  const retrieval = actors ? await retrieveHybrid(slug, messages, participants, apiKey, body.retrievalToken, abort.signal, actors) : {};
  let markThinking = () => {};
  const thinking = new Promise<"thinking">(resolve => { markThinking = () => resolve("thinking"); });
  const revenueLast30Days = await readMentorRevenue(slug);
  const prompt = buildChatPrompt({ ...founder, revenueLast30Days }, messages, typeof mode === "string" ? mode : undefined, participants, apple, false, retrieval.selection, body.delivery === 'voice' ? 'voice' : undefined);
  prompt.mode += teamDeliveryContext(messages, round, body.delivery === 'voice' ? 'voice' : undefined);
  if (free) {
    // Worst-case cost: bytes / 2 per token, plus 1,500 tokens per screenshot.
    const inputTokens = Math.ceil(new TextEncoder().encode(prompt.persona + prompt.mode + (prompt.context || "") + JSON.stringify(conversation.map(m => m.content))).length / 2)
      + 1500 * messages.reduce((sum, m) => sum + (m.images?.length || 0), 0);
    const result = await reserveFreeRoast(request, inputTokens);
    if (result !== "ok") {
      cleanup();
      return error(result === "used" ? "You’ve used today’s three free replies. Come back tomorrow, or connect your AI in Settings."
        : "Today’s free chat budget is unavailable. Try again later, or connect your AI in Settings.", 402);
    }
  }
  let checking = false;
  const chatRequest = {
    apiKey, model, ...prompt, messages: conversation, signal: abort.signal,
    ...(free ? { maxOutputTokens: FREE_MAX_OUTPUT_TOKENS } : body.delivery === 'voice' ? { maxOutputTokens: VOICE_MAX_OUTPUT } : {}),
    onThinking: () => markThinking(),
  };
  const reviewedCall = body.delivery === 'voice';
  const callCosts: CallReplyCost[] = [];
  const measuredStream: typeof streamChat = (providerId, req) => {
    const index = callCosts.length;
    const hasMedia = req.messages.some(m => !!m.images?.length || !!m.video);
    const dynamic = req.mode + (req.context || '') + req.messages.map(m => m.content).join('\n');
    callCosts.push({ ...estimateVoiceReply(providerId, req.model, req.persona, dynamic, hasMedia), model: req.model, basis: 'estimated' });
    return streamChat(providerId, { ...req, onUsage: usage => { callCosts[index] = priceVoiceUsage(providerId, usage); } });
  };
  const finalCost = () => callCosts.length ? { ...sumCosts(callCosts), model, basis: callCosts.every(c => c.basis === 'usage') ? 'usage' : 'estimated' } : undefined;
  const deltas = reviewedCall ? streamCheckedChat(provider, chatRequest, { voice: true, stream: measuredStream, onChecking: () => { checking = true; } })
    : free ? streamChat(provider, chatRequest)
    : streamCheckedChat(provider, chatRequest, { wordLimit: roundWordLimit(messages, round), onChecking: () => { checking = true; } });
  // Reasoning can take minutes. Once it starts the provider has accepted the request, so stream progress now.
  const events = chatReplyEvents(deltas, reviewedCall ? prompt.callVisuals : undefined);
  const first = events.next();
  let started: Awaited<typeof first> | "thinking";
  try { started = await Promise.race([first, thinking]); }
  catch (err) { cleanup(); const detail = describeError(err); return detail.status === 402 ? Response.json({ error: detail.message, code: "provider_credit" }, { status: 402 }) : error(detail.message, detail.status); }
  const encoder = new TextEncoder();
  const encode = (event: object) => encoder.encode(JSON.stringify(event) + "\n");
  let firstPending = true;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const cost = finalCost();
      if (cost) controller.enqueue(encode({ type: 'call-cost', cost }));
      if (apple) controller.enqueue(encode({ type: "apple-policy", check: apple.check }));
      if (retrieval.token) controller.enqueue(encode({ type: 'retrieval-context', token: retrieval.token }));
      if (started === "thinking") controller.enqueue(encode({ type: "thinking" }));
    },
    async pull(controller) {
      try {
        const next = firstPending ? first : events.next();
        // Keep the connection live and show progress while drafts are held for review.
        let timer: ReturnType<typeof setInterval> | undefined;
        if (!free) timer = setInterval(() => {
          if (abort.signal.aborted) return;
          controller.enqueue(encode({ type: checking ? 'checking' : 'thinking' }));
          const cost = finalCost();
          if (cost) controller.enqueue(encode({ type: 'call-cost', cost }));
        }, 4000);
        let chunk;
        try { chunk = await next; } finally { if (timer) clearInterval(timer); }
        firstPending = false;
        if (chunk.done) {
          const cost = finalCost();
          if (cost) controller.enqueue(encode({ type: 'call-cost', cost }));
          controller.enqueue(encode({ type: "done" })); controller.close(); cleanup();
        } else controller.enqueue(encode(chunk.value));
      } catch (err) {
        if (!abort.signal.aborted) {
          const cost = finalCost();
          if (cost) controller.enqueue(encode({ type: 'call-cost', cost }));
          const detail = describeError(err);
          controller.enqueue(encode({ type: "error", message: detail.message, ...(detail.status === 402 ? { code: "provider_credit" } : {}) })); controller.close();
        }
        cleanup();
      }
    },
    async cancel() { abort.abort(); cleanup(); await events.return(undefined).catch(() => {}); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
