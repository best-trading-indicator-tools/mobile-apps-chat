import { z } from 'zod';
import { accountSession, sameOrigin } from '@/lib/workspace/server';
import { grade } from '@/lib/growth-iq/questions';
import { removePlayer, saveScore } from '@/lib/growth-iq/board';
import { TRACK_IDS, handleProblem } from '@/lib/growth-iq/tracks';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const answers = z.array(z.number().int().min(0).max(3)).min(1).max(20);
const body = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('grade'), track: z.enum(TRACK_IDS), answers }),
  z.strictObject({ action: z.literal('submit'), track: z.enum(TRACK_IDS), answers, handle: z.string().trim().toLowerCase().max(20) }),
  z.strictObject({ action: z.literal('remove') }),
]);

export async function POST(request: Request) {
  try {
    sameOrigin(request);
  } catch {
    return Response.json({ error: 'Request not allowed.' }, { status: 403, headers });
  }
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Answer every question, then try again.' }, { status: 400, headers });
  const input = parsed.data;
  try {
    if (input.action === 'grade') return Response.json(grade(input.track, input.answers), { headers });
    let user;
    try { ({ user } = await accountSession(request)); } catch { return Response.json({ error: 'Sign in to post your score.' }, { status: 401, headers }); }
    if (input.action === 'remove') return Response.json(await removePlayer(user.id), { headers });
    const problem = handleProblem(input.handle);
    if (problem) return Response.json({ error: problem }, { status: 400, headers });
    const result = grade(input.track, input.answers);
    const saved = await saveScore(user.id, input.track, result.score, result.total, input.handle);
    return Response.json({ ...result, ...saved }, { headers });
  } catch (error) {
    const message = error instanceof Error && error.message === 'Answer every question.' ? error.message : 'Could not save your score. Try again.';
    return Response.json({ error: message }, { status: message === 'Answer every question.' ? 400 : 503, headers });
  }
}
