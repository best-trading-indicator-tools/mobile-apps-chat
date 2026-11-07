import { ANSWER_REVIEW, REVIEW_TASK } from '@/lib/answer-review-policy';
import { estimateVoiceReply, VOICE_PRICE_DATE, VOICE_PRICE_SOURCES } from '@/lib/voice-cost';
import { smallJson } from '@/lib/small-json';
import { isProvider, PROVIDERS } from '@/lib/provider-catalog';
import { cleanMessages } from '@/lib/chat-validation';
import { mentorParticipants, mentorContext, teamDeliveryContext } from '@/lib/mentor-context';
import { buildChatPrompt } from '@/lib/chat-prompt';
import { appleRulesApply } from '@/lib/apple-guidelines';
import { getFounder } from '@/lib/founders';
import { estimateTextReply, totalCost, PRICE_CHECKED_AT, PRICE_SOURCE } from '@/lib/request-cost';
import snapshot from '../../../../../content/policies/apple-review.json';

const headers = { 'Cache-Control': 'no-store' };
// No provider SDK, key, network lookup or paid call. Use the local policy snapshot
// for a preview; generation still checks Apple's current document.
export async function POST(request: Request) {
  try {
    const body = await smallJson(request, 500000);
    if (!isProvider(body.provider) || typeof body.model !== 'string' || !PROVIDERS[body.provider].preferred.includes(body.model)
      || typeof body.hostSlug !== 'string' || typeof body.mode !== 'string'
      || !Number.isInteger(body.mediaCount) || (body.mediaCount as number) < 0 || (body.mediaCount as number) > 1000) throw new Error();
    const participants = mentorParticipants(body.participants, body.hostSlug, body.hostSlug);
    if (!Array.isArray(body.messages) || body.messages.some(m => !m || m.images || m.video)) throw new Error();
    const messages = cleanMessages(body.messages);
    const apple = { policy: snapshot, check: { status: 'fallback' as const, checkedAt: snapshot.fetchedAt, fetchedAt: snapshot.fetchedAt, sourceDate: snapshot.sourceDate } };
    // The provenance packet is already included in prompt.context for both calls.
    const reviewBytes = new TextEncoder().encode(ANSWER_REVIEW + REVIEW_TASK).length;
    const rows = participants.map((slug, index) => {
      const founder = getFounder(slug)!;
      const prompt = buildChatPrompt(founder, messages, body.mode as string, participants, appleRulesApply(founder, messages) ? apple : null, (body.mediaCount as number) > 0, undefined, body.delivery === 'voice' ? 'voice' : undefined);
      const history = mentorContext(messages, slug, body.hostSlug as string);
      const input = prompt.mode + prompt.context + JSON.stringify(history);
      if (body.delivery === 'voice') {
        // The last speaker receives the earlier short replies. Their actual lengths are unknown at preview time.
        const finalTurn = index > 0 && index === participants.length - 1
          ? teamDeliveryContext(messages, { respondents: participants, index }, 'voice') + ' '.repeat(index * 600) : '';
        return { slug, name: founder.name, ...estimateVoiceReply(body.provider as string, body.model as string, prompt.persona, input + finalTurn, (body.mediaCount as number) > 0) };
      }
      const teamContextAllowance = ' '.repeat(Math.min(100000, index * 12000));
      return { slug, name: founder.name, ...estimateTextReply(body.provider as string, body.model as string, prompt.persona, input + teamContextAllowance, Date.now(), true, reviewBytes) };
    });
    return Response.json({ rows, ...totalCost(rows), model: body.model, mediaCount: body.mediaCount, checkedAt: body.delivery === 'voice' ? VOICE_PRICE_DATE : PRICE_CHECKED_AT, source: body.delivery === 'voice' ? VOICE_PRICE_SOURCES[body.provider] : PRICE_SOURCE }, { headers });
  } catch { return Response.json({ error: 'Could not estimate this request. Nothing has been sent to an AI provider.' }, { status: 400, headers }); }
}
