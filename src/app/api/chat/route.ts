import { getFounder, isAdaptyExpert, isPaywallExpert } from "@/lib/founders";
import { getMode } from "@/lib/modes";
import { modePrompt, personaPrompt } from "@/lib/prompt";
import { describeError, isProvider, streamChat, PROVIDERS } from "@/lib/providers";
import { cleanMessages } from "@/lib/chat-validation";
import { MAX_REQUEST_BYTES, supportsImages } from "@/lib/chat-types";
import { KNOWLEDGE } from "@/data/knowledge.generated";
import { retrieveKnowledge, knowledgeContext } from "@/lib/knowledge";
import { visualReviewPrompt } from "@/lib/visual-review";
import { paywallReference, PAYWALL_REFERENCE_PRIORITY } from "@/lib/paywall-reference";
import { PERSONAS } from "@/data/personas.generated";
import { currentAppleGuidelines, appleGuidelinesContext, APPLE_POLICY_PRIORITY } from "@/lib/apple-guidelines";
import { REVIEW_JUDGMENT } from "@/lib/review-judgment";
import { mentorParticipants, mentorContext, mentorRoundPrompt } from "@/lib/mentor-context";
import { replyStyle } from "@/lib/reply-style";
import { WEB_EVIDENCE_RULES } from '@/lib/web-lookup';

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
  const apiKey = request.headers.get("x-sauce-key")?.trim();
  if (!apiKey || apiKey.length > 512) return error("Add your API key in Settings to start chatting.", 401);
  let body;
  try { body = await readBody(request); }
  catch (e) { return error(e instanceof SyntaxError ? "Invalid request." : (e as Error).message, 400); }
  if (!body || typeof body !== "object") return error("Invalid request.", 400);
  const { provider, model, slug, mode } = body;
  if (!isProvider(provider) || typeof model !== "string" || !PROVIDERS[provider].preferred.includes(model) || typeof slug !== "string") {
    return error("Choose a supported chat model in Settings.", 400);
  }
  const founder = getFounder(slug);
  const persona = PERSONAS[slug];
  if (!founder || !persona) return error("Unknown persona.", 404);
  let messages;
  let participants;
  try {
    participants = mentorParticipants(body.participants, slug, body.hostSlug);
    messages = cleanMessages(body.messages);
  }
  catch (e) { return error((e as Error).message, 400); }
  if (messages.some(m => m.images?.length || m.video) && !supportsImages(provider, model)) {
    return error("This model cannot read images or video frames. Choose a vision-capable model in Settings.", 400);
  }
  if (provider === "grok" && messages.some(m => m.images?.some(image => image.mediaType === "image/webp"))) {
    return error("Grok accepts PNG or JPEG screenshots. Reattach this image so Sauce can prepare a JPEG copy.", 400);
  }
  const m = getMode(typeof mode === "string" ? mode : undefined);
  const abort = new AbortController();
  const onAbort = () => abort.abort();
  request.signal.addEventListener("abort", onAbort, { once: true });
  if (request.signal.aborted) abort.abort();
  const cleanup = () => request.signal.removeEventListener("abort", onAbort);
  const query = messages.filter(message => message.role === "user").slice(-3).reverse().map(message => message.content).join("\n");
  const research = knowledgeContext(retrieveKnowledge(KNOWLEDGE[slug] || [], query));
  const hasVisuals = messages.some(message => message.video || message.images?.length);
  let apple;
  try { apple = await currentAppleGuidelines(abort.signal); }
  catch { cleanup(); return error("Request cancelled.", 499); }
  const conversation = mentorContext(messages, slug, body.hostSlug || slug);
  const deltas = streamChat(provider, {
    apiKey, model, persona: personaPrompt(founder, persona) + research + (hasVisuals ? visualReviewPrompt(founder) : "") + paywallReference(founder) + appleGuidelinesContext(apple.policy, apple.check), mode: modePrompt(m, isAdaptyExpert(founder)) + (hasVisuals ? " For this visual review, preserve that tone but give feedback only: what to keep, what to change if warranted, and why. Do not generate scripts, hook variants or a production plan unless explicitly requested." : "") + (isPaywallExpert(founder) ? "" : "\n" + PAYWALL_REFERENCE_PRIORITY) + "\n" + replyStyle(founder.slug) + "\n" + REVIEW_JUDGMENT + "\n" + APPLE_POLICY_PRIORITY + mentorRoundPrompt(slug, participants) + WEB_EVIDENCE_RULES, effort: m.effort, messages: conversation, signal: abort.signal,
  });
  let first: IteratorResult<string>;
  try { first = await deltas.next(); }
  catch (err) { cleanup(); const detail = describeError(err); return error(detail.message, detail.status); }
  const encoder = new TextEncoder();
  const encode = (event: object) => encoder.encode(JSON.stringify(event) + "\n");
  let firstPending = true;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(encode({ type: "apple-policy", check: apple.check })); },
    async pull(controller) {
      try {
        const chunk = firstPending ? first : await deltas.next();
        firstPending = false;
        if (chunk.done) {
          controller.enqueue(encode({ type: "done" })); controller.close(); cleanup();
        } else controller.enqueue(encode({ type: "delta", text: chunk.value }));
      } catch (err) {
        if (!abort.signal.aborted) { controller.enqueue(encode({ type: "error", message: describeError(err).message })); controller.close(); }
        cleanup();
      }
    },
    async cancel() { abort.abort(); cleanup(); await deltas.return(undefined).catch(() => {}); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
