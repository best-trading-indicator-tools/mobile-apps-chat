import { needsPlanningReview } from '@/lib/planning-guidance';
import { PLANNING_REVIEW_GUIDANCE } from '@/lib/planning-review';
import { ANSWER_REVIEW, REVIEW_TASK } from '@/lib/answer-review-policy';
import { knowledgeQuery } from '@/lib/knowledge';
import { estimateVoiceReply, VOICE_PRICE_DATE, VOICE_PRICE_SOURCES } from '@/lib/voice-cost';
import { smallJson } from '@/lib/small-json';
import { isProvider, PROVIDERS } from '@/lib/provider-catalog';
import { cleanMessages } from '@/lib/chat-validation';
import { mentorParticipants, mentorContext } from '@/lib/mentor-context';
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
    const question = knowledgeQuery(messages).focus;
    // The provenance packet is already included in prompt.context for both calls.
    const reviewBytes = new TextEncoder().encode(ANSWER_REVIEW + REVIEW_TASK + (needsPlanningReview(question) ? PLANNING_REVIEW_GUIDANCE : '')).length;
    const rows = participants.map(slug => {
      const founder = getFounder(slug)!;
      const prompt = buildChatPrompt(founder, messages, body.mode as string, participants, appleRulesApply(founder, messages) ? apple : null, (body.mediaCount as number) > 0, undefined, body.delivery === 'voice' ? 'voice' : undefined);
      const history = mentorContext(messages, slug, body.hostSlug as string);
      const teamContextAllowance = body.delivery === 'voice' ? '' : ' '.repeat(Math.min(100000, participants.indexOf(slug) * 12000));
      return { slug, name: founder.name, ...(body.delivery === 'voice' ? estimateVoiceReply(body.provider as string, body.model as string, prompt.persona, prompt.mode + prompt.context + JSON.stringify(history), (body.mediaCount as number) > 0) : estimateTextReply(body.provider as string, body.model as string, prompt.persona, prompt.mode + prompt.context + JSON.stringify(history) + teamContextAllowance, Date.now(), true, reviewBytes)) };
    });
    return Response.json({ rows, ...totalCost(rows), model: body.model, mediaCount: body.mediaCount, checkedAt: body.delivery === 'voice' ? VOICE_PRICE_DATE : PRICE_CHECKED_AT, source: body.delivery === 'voice' ? VOICE_PRICE_SOURCES[body.provider] : PRICE_SOURCE }, { headers });
  } catch { return Response.json({ error: 'Could not estimate this request. Nothing has been sent to an AI provider.' }, { status: 400, headers }); }
}
