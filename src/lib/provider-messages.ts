import type Anthropic from "@anthropic-ai/sdk";
import type OpenAI from "openai";
import type { ChatTurn } from "./chat-types";
import { videoEvidence } from "./video-types";

// All providers receive timestamped visual evidence plus the transcript as user data.
function withVideo(messages: ChatTurn[]): ChatTurn[] {
  return messages.map(m => m.video ? { ...m, content: m.content + videoEvidence(m.video), images: [...(m.images || []), ...m.video.frames] } : m);
}

export function anthropicMessages(messages: ChatTurn[]): Anthropic.MessageParam[] {
  return withVideo(messages).map(m => ({ role: m.role, content: m.images?.length ? [
    ...m.images.map(image => ({ type: "image" as const, source: { type: "base64" as const, media_type: image.mediaType, data: image.dataUrl.split(",")[1] } })),
    { type: "text" as const, text: m.content || "Please review these screenshots." },
  ] : m.content }));
}

export function openaiMessages(messages: ChatTurn[]): OpenAI.Responses.ResponseInput {
  return withVideo(messages).map(m => ({ role: m.role, content: m.images?.length ? [
    { type: "input_text" as const, text: m.content || "Please review these screenshots." },
    ...m.images.map(image => ({ type: "input_image" as const, image_url: image.dataUrl, detail: "high" as const })),
  ] : m.content }));
}

export function chatCompletionMessages(messages: ChatTurn[]): OpenAI.ChatCompletionMessageParam[] {
  return withVideo(messages).map(m => m.role === "assistant" ? { role: "assistant", content: m.content } : {
    role: "user", content: m.images?.length ? [
      { type: "text" as const, text: m.content || "Please review these screenshots." },
      ...m.images.map(image => ({ type: "image_url" as const, image_url: { url: image.dataUrl } })),
    ] : m.content,
  });
}
