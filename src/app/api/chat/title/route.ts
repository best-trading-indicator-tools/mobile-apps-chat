import { requestKey, rejectCrossOrigin } from '@/lib/key-request';
import { utilityModel } from "@/lib/utility-model";
import { cleanGeneratedTitle, TITLE_INSTRUCTIONS } from "@/lib/chat-titles";
import { describeError, isProvider, PROVIDERS, streamChat } from "@/lib/providers";

export const maxDuration = 30;
const headers = { "Cache-Control": "no-store" };

async function bodyJson(request: Request) {
  if (Number(request.headers.get("content-length")) > 32_000) throw new Error("Too large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder();
  let text = "", size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 32_000) { await reader.cancel(); throw new Error("Too large"); }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally { reader.releaseLock(); }
}

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const apiKey = requestKey(request);
  if (!apiKey || apiKey.length > 512) return Response.json({ error: "Missing API key." }, { status: 401, headers });
  let body;
  try { body = await bodyJson(request); } catch { return Response.json({ error: "Invalid title request." }, { status: 400, headers }); }
  const { provider, model, messages } = body ?? {};
  if (!isProvider(provider) || typeof model !== "string" || !PROVIDERS[provider].preferred.includes(model)
    || !Array.isArray(messages) || !messages.length || messages.length > 8
    || messages.some(message => !message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string" || message.content.length > 1200 || message.images !== undefined)
    || messages.reduce((sum, message) => sum + message.content.length, 0) > 6000) {
    return Response.json({ error: "Invalid title request." }, { status: 400, headers });
  }
  const cancel = new AbortController();
  const signal = AbortSignal.any([request.signal, cancel.signal, AbortSignal.timeout(20_000)]);
  try {
    let result = "";
    for await (const delta of streamChat(provider, {
      apiKey, model: utilityModel(provider, model), persona: TITLE_INSTRUCTIONS, mode: "Return only the title or null.", backgroundTask: true, effort: "low", maxOutputTokens: 1024,
      messages: [{ role: "user", content: JSON.stringify(messages.map(message => ({ role: message.role, content: message.content }))) }], signal,
    })) {
      result += delta;
      if (result.length > 500) return Response.json({ title: null }, { headers });
    }
    return Response.json({ title: cleanGeneratedTitle(result) }, { headers });
  } catch (error) {
    const safe = describeError(error);
    return Response.json({ error: safe.message }, { status: safe.status, headers });
  } finally { cancel.abort(); }
}
