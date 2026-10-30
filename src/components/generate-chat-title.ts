"use client";

import type { ChatHistory } from "@/lib/chat-history";
import { titleContext } from "@/lib/chat-titles";
import type { ProviderId } from "@/lib/provider-catalog";

export type TitleConnection = { provider: ProviderId; model: string; apiKey: string };

export async function generateChatTitle(repository: ChatHistory, slug: string, id: string, connection: TitleConnection, request: typeof fetch = fetch) {
  const pending = repository.beginTitle(slug, id);
  if (!pending) return;
  try {
    const response = await request("/api/chat/title", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${connection.apiKey}` },
      body: JSON.stringify({ provider: connection.provider, model: connection.model, messages: titleContext(pending.messages) }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) return;
    const data = await response.json();
    repository.applyTitle(slug, id, pending.attempt, data.title);
  } catch { /* A title failure never interrupts chat. Retry after a later completed exchange. */ }
}
