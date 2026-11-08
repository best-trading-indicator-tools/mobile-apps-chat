import type { HistoryMessage } from './chat-history';
import { splitReply } from './chat-followups';

export type SharedTurn = { role: 'user' | 'assistant'; text: string; mentor?: string };
export type ChatSnapshot = { host: string; turns: SharedTurn[] };
export type PublishedChat = ChatSnapshot & { sharedAt: string };
export const SHARE_ID = /^[a-f0-9]{32}$/;
export const MAX_SHARE_BYTES = 512 * 1024;

export function completedReply(message: HistoryMessage) {
  return message.role === 'assistant' && (!message.replyStatus || message.replyStatus === 'complete') && !!message.content.trim();
}

// Explicitly select the visible text. History also carries files, product context and provider metadata.
export function chatSnapshot(host: string, messages: HistoryMessage[]): ChatSnapshot {
  const last = messages.findLastIndex(completedReply);
  const turns: SharedTurn[] = [];
  for (const message of messages.slice(0, last + 1)) {
    if (message.role === 'user') {
      turns.push({ role: 'user', text: message.content.trim() || '[Attachment omitted]' });
    } else if (completedReply(message)) {
      const text = [splitReply(message.content).text.trim(), message.callDisplay?.trim()].filter(Boolean).join('\n\n');
      if (text) turns.push({ role: 'assistant', mentor: message.personaSlug || host, text });
    }
  }
  return { host, turns };
}
