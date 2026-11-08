import type { HistoryMessage } from './chat-history';
import { mentorRequestHistory } from './mentor-round';
import { videoEvidence } from './video-types';
import type { RequestCost } from './request-cost';

export async function estimateMentorCost({ history, participants, hostSlug, provider, model, mode, savedImageCount, signal, delivery }: {
  history: HistoryMessage[]; participants: string[]; hostSlug: string; provider: string; model: string; mode: string; savedImageCount: number; signal: AbortSignal; delivery?: 'voice';
}, request: typeof fetch = fetch): Promise<RequestCost> {
  let mediaCount = savedImageCount;
  const messages = mentorRequestHistory(history).map(({ images, video, ...message }) => {
    mediaCount += (images?.length || 0) + (video?.frames.length || 0);
    return { ...message, content: message.content + (video ? videoEvidence(video) : '') };
  });
  const response = await request('/api/chat/estimate', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, model, mode, hostSlug, participants, messages, mediaCount, delivery }) });
  const estimate: RequestCost | null = response.ok ? await response.json() : null;
  const validBound = (value: unknown) => value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0);
  if (!estimate || !validBound(estimate.low) || !validBound(estimate.high)
    || (estimate.low !== null && estimate.high !== null && estimate.low > estimate.high)) {
    throw new Error('Could not estimate this request. Nothing has been sent to an AI provider.');
  }
  return estimate;
}
