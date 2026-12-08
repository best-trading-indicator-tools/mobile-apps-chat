import { pastTurnMedia } from './turn-store-media';
import { deviceMentorReply, type DeviceConnection } from './device-connection';
import { cleanCallVisual } from './call-visual';
import type { CallReplyCost } from './voice-cost';
import type { HistoryMessage } from './chat-history';
import type { TeamRound } from './mentor-context';
import type { ModeId } from './modes';
import type { ProviderId } from './provider-catalog';
import { cleanApplePolicyCheck } from './apple-policy-types';
import { supportsImages, MAX_REQUEST_BYTES } from './chat-types';
import { splitReply } from './chat-followups';
import { videoForRequest } from './video-types';
import { prepareWebLookup, readableLinks } from './web-lookup-client';
import type { WebConnection, WebLookup, WebMode } from './web-lookup';
import { refreshSearchAccess } from './search-access-client';

export function mentorRequestHistory(history: HistoryMessage[]) {
  const lastUser = history.findLastIndex(m => m.role === 'user');
  history = [...pastTurnMedia(history.slice(0, lastUser)), ...history.slice(lastUser)];
  const recentLookups = history.filter(m => m.webLookup?.status === 'searched' || !!m.webLookup?.pages?.length || m.webLookup?.social?.status === 'found').slice(-2);
  return history.filter(m => m.content || m.images?.length || m.video || m.imageNames?.length || m.videoName).map(m => {
    const current = m === history[lastUser];
    const appImages = current ? m.appImages || [] : [];
    const images = [...(m.images || []), ...appImages];
    const context = m.appContext;
    // Repeated snapshots stay in saved history, but one copy per app revision is enough for the model.
    const latestVersion = context && !history.slice(history.indexOf(m) + 1).some(later => later.appContext?.id === context.id && later.appContext.updatedAt === context.updatedAt);
    return {
      role: m.role,
      ...(m.role === 'user' && context ? { contextAppId: context.id } : {}),
      ...(m.role === 'assistant' && m.personaSlug ? { personaSlug: m.personaSlug } : {}),
      content: m.role === 'assistant' ? splitReply(m.content).text
        + (m.callDisplay ? '\n' + m.callDisplay : '')
        + (m.callVisual ? `\n![${m.callVisual.title}](${m.callVisual.url})\n${m.callVisual.caption} [${m.callVisual.credit}](${m.callVisual.sourceUrl})` : '')
        + (m.replyStatus === 'stopped' || m.replyStatus === 'error' ? '\n[This earlier reply was interrupted and may be incomplete.]' : '') : m.content
        + (context ? `\n[App discussed in this turn: ${context.name}]` : current && history.some(h => h.appContext) ? '\n[No saved app profile is selected for this message. Use the question and conversation to determine which app, if any, is being discussed.]' : '')
        + (m.videoName && !m.video ? `\n[Earlier video is no longer attached: ${m.videoName}. Its frames and transcript are unavailable. Ask for reattachment if needed.]` : '')
        + (m.imageNames?.length && !m.images?.length ? `\n[Earlier screenshots are no longer attached: ${m.imageNames.join(', ')}. Do not pretend to see them.]` : ''),
      ...(images.length ? { images } : {}),
      ...(context && latestVersion ? { appContext: { ...context, documents:undefined,
        attachedScreenshots: current ? context.attachedScreenshots.slice(0, appImages.length) : [],
        screenshotNote: current && (appImages.length || !context.attachedScreenshots.length) ? context.screenshotNote : 'Store screenshot pixels from this profile are not attached to this request. Do not pretend to see them.',
      } } : {}),
      ...(m.video ? { video: videoForRequest(m.video) } : {}),
      ...(m.webLookup && (current || recentLookups.includes(m)) ? { webLookup: m.webLookup } : {}),
    };
  });
}

/** Rebuild the selected speaker's original turn, even if newer messages now follow it. */
export function mentorRetryContext(messages: HistoryMessage[], index: number, hostSlug: string) {
  const original = messages[index];
  if (original?.role !== 'assistant') return;
  const before = messages.slice(0, index);
  const userIndex = before.findLastIndex(m => m.role === 'user');
  if (userIndex < 0) return;
  const end = messages.findIndex((m, i) => i > index && m.role === 'user');
  const replies = messages.slice(userIndex + 1, end < 0 ? undefined : end);
  const respondents = [...new Set(replies.map(m => m.personaSlug || hostSlug))];
  const slug = original.personaSlug || hostSlug;
  const peers = before.slice(userIndex + 1).filter(m =>
    m.content.trim() && (!m.replyStatus || m.replyStatus === 'complete'));
  return {
    history: [...before.slice(0, userIndex + 1), ...peers], userIndex, slug,
    participants: [...new Set([hostSlug, ...respondents])],
    round: { respondents, index: respondents.indexOf(slug) },
  };
}

class ReplyRequestError extends Error {}
class CreditError extends ReplyRequestError {}

type RoundOptions = {
  history: HistoryMessage[];
  hostSlug: string;
  participants: string[];
  // Addressed turns and retries can request a subset of the conversation’s participants.
  respondents?: string[];
  connection: { provider: ProviderId; model: string; apiKey: string; searchAccess?: string; device?: DeviceConnection };
  backups?: { provider: ProviderId; model: string; apiKey: string }[];
  mode: ModeId;
  hybridSearch?: boolean;
  delivery?: 'voice';
  round?: TeamRound;
  onCost?: (cost: CallReplyCost, attempt:number) => void;
  signal: AbortSignal;
  onReply: (slug: string, message: HistoryMessage) => void;
  deviceWebMode?: WebMode;
  lookup?: { mode: WebMode; connection: WebConnection | null };
  onLookup?: (lookup: WebLookup) => void;
  onLookupStatus?: (status: string) => void;
  request?: typeof fetch;
};

/** Share the brief and completed earlier opinions; the final text turn synthesizes the decision. */
export async function runMentorRound({ history: originalHistory, hostSlug, participants, respondents = participants, connection: primary, backups = [], mode, hybridSearch = true, delivery, round, onCost, signal, onReply, lookup, deviceWebMode = lookup?.mode ?? 'auto', onLookup, onLookupStatus, request = fetch }: RoundOptions) {
  const history = originalHistory.slice();
  let connection = primary;
  let searchAccess = typeof window !== 'undefined' && hybridSearch && !connection.device
    ? await refreshSearchAccess(connection, signal, request) : connection.searchAccess;
  const searchHere = !!lookup && (!connection.device || (!connection.device.capabilities?.web && !!lookup.connection));
  const links = readableLinks(history).length > 0;
  if (lookup && (searchHere || links || lookup.mode !== 'off')) {
    onLookupStatus?.(links ? 'Reading the linked page…' : lookup.mode !== 'off' && lookup.connection ? 'Checking the web for this question…' : '');
    try {
      const result = await prepareWebLookup(history, searchHere ? lookup.mode : 'off', lookup.connection, signal, request, lookup.mode);
      if (searchHere || links || result.social) {
        const index = history.findLastIndex(m => m.role === 'user');
        history[index] = { ...history[index], webLookup: result };
        onLookup?.(result);
      }
    } finally { onLookupStatus?.(''); }
  }
  const needsImages = history.some(m => m.images?.length || m.appImages?.length || m.video);
  const hasWebp = history.some(m => [...(m.images || []), ...(m.appImages || [])].some(i => i.mediaType === 'image/webp'));
  const tried = new Set([primary.apiKey]);
  const available = primary.device ? [] : backups.filter(candidate =>
    (!needsImages || supportsImages(candidate.provider, candidate.model)) && !(hasWebp && candidate.provider === 'grok'));
  let retrievalToken: string | undefined;
  for (const [index, slug] of respondents.entries()) {
    let reply: HistoryMessage = { role: 'assistant', personaSlug: slug, content: '', mode, replyStatus: 'pending' };
    if (signal.aborted) { onReply(slug, { ...reply, replyStatus: 'stopped' }); continue; }
    for (;;) {
    if (connection !== primary) reply = { ...reply, backupModel: connection.provider + ' · ' + connection.model };
    onReply(slug, reply);
    try {
      const messages = mentorRequestHistory(history);
      const body = JSON.stringify({ ...(connection.device ? { deviceWebMode } : {}), provider: connection.provider, model: connection.model, slug, hostSlug, participants, mode, messages, retrievalToken, hybridSearch, round: round ?? (delivery ? undefined : { respondents, index }), ...(delivery ? { delivery } : {}) });
      if (new Blob([body]).size > MAX_REQUEST_BYTES) throw new ReplyRequestError('This chat is too large. Start a new chat or use fewer pictures/videos.');
      const res = connection.device ? await deviceMentorReply(connection.device, body, signal, request) : await request('/api/chat', {
        method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${connection.apiKey}`,
          ...(searchAccess ? { 'x-sauce-search-access': searchAccess } : {}) }, body,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        if (data.code === 'provider_credit') throw new CreditError('This provider is out of API credit.');
        throw new ReplyRequestError(typeof data.error === 'string' ? data.error.slice(0, 600) : `The request could not be completed (${res.status}). Please try again.`);
      }
      const reader = res.body.getReader();
      const cancelReader = () => { void reader.cancel().catch(() => {}); };
      signal.addEventListener('abort', cancelReader, { once: true });
      const decoder = new TextDecoder();
      let buffer = '', completed = false;
      const consume = (line: string) => {
        if (!line.trim()) return;
        let event;
        try { event = JSON.parse(line); } catch { throw new ReplyRequestError('The reply could not be read because the connection was interrupted. Please try again.'); }
        if (!event || typeof event !== 'object') throw new ReplyRequestError('The reply could not be read. Please try again.');
        if (event.type === 'call-cost' && event.cost && ['estimated', 'usage'].includes(event.cost.basis) && [event.cost.low, event.cost.high].every(n => n === null || (typeof n === 'number' && Number.isFinite(n) && n >= 0))) onCost?.(event.cost,tried.size);
        if (event.type === 'error' && event.code === 'provider_credit') throw new CreditError('This provider is out of API credit.');
        if (event.type === 'error') throw new ReplyRequestError(typeof event.message === 'string' ? event.message.slice(0, 600) : 'This reply could not finish. Please try again.');
        if (event.type === 'done') completed = true;
        if (event.type === 'delta' && typeof event.text === 'string') reply = { ...reply, content: reply.content + event.text };
        if (delivery === 'voice' && event.type === 'call-display' && typeof event.markdown === 'string') reply = { ...reply, callDisplay: event.markdown.slice(0, 16000) };
        if (delivery === 'voice' && event.type === 'call-visual') {
          const visual = cleanCallVisual(event.visual);
          if (visual) reply = { ...reply, callVisual: visual };
        }
        if (event.type === 'thinking') reply = { ...reply, thinkingSince: reply.thinkingSince || Date.now() };
        if (event.type === 'checking') reply = { ...reply, checking: true };
        if (event.type === 'apple-policy') reply = { ...reply, applePolicy: cleanApplePolicyCheck(event.check) };
        if (event.type === 'retrieval-context' && typeof event.token === 'string' && event.token.length <= 24000) retrievalToken = event.token;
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
        if (!completed) throw new ReplyRequestError('The connection ended before this reply finished. Please try again.');
        if (!reply.content.trim()) throw new ReplyRequestError('The model returned no answer. Please try again or choose another model in Settings.');
      } finally {
        signal.removeEventListener('abort', cancelReader);
        await reader.cancel().catch(() => {});
      }
      const completedReply: HistoryMessage = { ...reply, checking: false, thinkingSince: undefined, replyStatus: 'complete' };
      onReply(slug, completedReply);
      // A call schedules audio one speaker at a time and supplies earlier completed replies to its final speaker.
      if (!delivery) history.push(completedReply);
    } catch (error) {
      const backup = available.find(item => !tried.has(item.apiKey));
      if (error instanceof CreditError && backup && !signal.aborted && !reply.content && !reply.callDisplay && !reply.callVisual) {
        tried.add(backup.apiKey);
        connection = backup;
        retrievalToken = undefined;
        searchAccess = typeof window !== 'undefined' && hybridSearch ? await refreshSearchAccess(backup, signal, request) : undefined;
        continue;
      }
      onReply(slug, { ...reply, checking: false, thinkingSince: undefined, replyStatus: signal.aborted ? 'stopped' : 'error',
        ...(!signal.aborted ? { replyError: error instanceof ReplyRequestError ? error.message : 'The connection was interrupted. Check your connection and try again.' } : {}),
      });
    }
    break;
    }
  }
}
