import { fishFetch, FishError, voiceAuth, voiceError, VOICE_HEADERS } from '@/lib/fish-audio';
import { smallJson } from '@/lib/small-json';
import { isVoiceId } from '@/lib/voice';
export async function POST(request: Request) {
  const key = voiceAuth(request); if (key instanceof Response) return key;
  try {
    const body = await smallJson(request, 1000);
    if (!isVoiceId(body.id)) throw new FishError('Enter a Fish Audio voice ID.', 400);
    const voice = await (await fishFetch(`/model/${body.id}`, key, { signal: request.signal })).json();
    if (voice.type !== 'tts' || voice.state !== 'trained') throw new FishError('This voice is not ready. Finish creating it in Fish Audio first.', 409);
    return Response.json({ id: body.id, title: String(voice.title || 'Saved voice').slice(0, 120) }, { headers: VOICE_HEADERS });
  } catch (error) { return voiceError(error); }
}
