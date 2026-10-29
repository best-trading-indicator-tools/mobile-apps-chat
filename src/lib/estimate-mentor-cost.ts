import type { HistoryMessage } from './chat-history';
import { mentorRequestHistory } from './mentor-round';
import { videoEvidence } from './video-types';
import type { RequestCost } from './request-cost';

export async function estimateMentorCost({ history, participants, hostSlug, provider, model, mode, savedImageCount, signal }: {
  history: HistoryMessage[]; participants: string[]; hostSlug: string; provider: string; model: string; mode: string; savedImageCount: number; signal: AbortSignal;
}, request: typeof fetch = fetch): Promise<RequestCost> {
  let mediaCount = savedImageCount;
  const messages = mentorRequestHistory(history).map(({ images, video, ...message }) => {
    mediaCount += (images?.length || 0) + (video?.frames.length || 0);
    return { ...message, content: message.content + (video ? videoEvidence(video) : '') };
  });
  const response = await request('/api/chat/estimate', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, model, mode, hostSlug, participants, messages, mediaCount }) });
  if (!response.ok) throw new Error('Could not estimate this request. Nothing has been sent to an AI provider.');
  return response.json();
}
