import type { HistoryMessage } from './chat-history';
import type { ModeId } from './modes';
import type { ProviderId } from './provider-catalog';
import { cleanApplePolicyCheck } from './apple-policy-types';
import { MAX_REQUEST_BYTES } from './chat-types';
import { splitReply } from './chat-followups';
import { videoForRequest } from './video-types';

export function mentorRequestHistory(history: HistoryMessage[]) {
  return history.filter(m => m.content || m.images?.length || m.video || m.imageNames?.length || m.videoName).map(m => ({
    role: m.role,
    ...(m.role === 'assistant' && m.personaSlug ? { personaSlug: m.personaSlug } : {}),
    content: m.role === 'assistant' ? splitReply(m.content).text + (m.replyStatus === 'stopped' || m.replyStatus === 'error' ? '\n[This earlier reply was interrupted and may be incomplete.]' : '') : m.content
      + (m.videoName && !m.video ? `\n[Earlier video is no longer attached: ${m.videoName}. Its frames and transcript are unavailable. Ask for reattachment if needed.]` : '')
      + (m.imageNames?.length && !m.images?.length ? `\n[Earlier screenshots are no longer attached: ${m.imageNames.join(', ')}. Do not pretend to see them.]` : ''),
    ...(m.images?.length ? { images: m.images } : {}),
    ...(m.video ? { video: videoForRequest(m.video) } : {}),
  }));
}

type RoundOptions = {
  history: HistoryMessage[];
  hostSlug: string;
  participants: string[];
  // A retry can request just the failed guest while retaining the original round context.
  respondents?: string[];
  connection: { provider: ProviderId; model: string; apiKey: string };
  mode: ModeId;
  signal: AbortSignal;
  onReply: (slug: string, message: HistoryMessage) => void;
  request?: typeof fetch;
};

/** Independent opinions share one immutable input; failures never erase completed replies. */
export async function runMentorRound({ history, hostSlug, participants, respondents = participants, connection, mode, signal, onReply, request = fetch }: RoundOptions) {
  const messages = mentorRequestHistory(history);
  for (const slug of respondents) {
    let reply: HistoryMessage = { role: 'assistant', personaSlug: slug, content: '', mode, replyStatus: 'pending' };
    if (signal.aborted) { onReply(slug, { ...reply, replyStatus: 'stopped' }); continue; }
    onReply(slug, reply);
    try {
      const body = JSON.stringify({ provider: connection.provider, model: connection.model, slug, hostSlug, participants, mode, messages });
      if (new Blob([body]).size > MAX_REQUEST_BYTES) throw new Error('This chat is too large. Start a new chat or use fewer pictures/videos.');
      const res = await request('/api/chat', {
        method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-sauce-key': connection.apiKey }, body,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '', completed = false;
      const consume = (line: string) => {
        if (!line.trim()) return;
        const event = JSON.parse(line);
        if (event.type === 'error') throw new Error(event.message);
        if (event.type === 'done') completed = true;
        if (event.type === 'delta' && typeof event.text === 'string') reply = { ...reply, content: reply.content + event.text };
        if (event.type === 'apple-policy') reply = { ...reply, applePolicy: cleanApplePolicyCheck(event.check) };
      };
      try {
        while (true) {
          signal.throwIfAborted();
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          lines.forEach(consume);
          onReply(slug, reply);
        }
        consume(buffer + decoder.decode());
        signal.throwIfAborted();
        if (!completed) throw new Error('The connection ended before this reply finished.');
        if (!reply.content.trim()) throw new Error('The model returned an empty reply.');
      } finally { await reader.cancel().catch(() => {}); }
      onReply(slug, { ...reply, replyStatus: 'complete' });
    } catch (error) {
      onReply(slug, { ...reply, replyStatus: signal.aborted ? 'stopped' : 'error',
        ...(!signal.aborted ? { replyError: error instanceof Error ? error.message : 'This reply could not finish.' } : {}),
      });
    }
  }
}
