import { boundedForm, fishFetch, FishError, voiceAuth, voiceError, VOICE_HEADERS } from '@/lib/fish-audio';
import { getFounder } from '@/lib/founders';
import { isVoiceId, MAX_VOICE_UPLOAD_BYTES, validateVoiceWav } from '@/lib/voice';
export const maxDuration = 120;
export async function POST(request: Request) {
  const key = voiceAuth(request); if (key instanceof Response) return key;
  try {
    const form = await boundedForm(request, MAX_VOICE_UPLOAD_BYTES + 20_000);
    const slug = form.get('slug'), audio = form.get('audio'), transcript = form.get('transcript');
    const founder = typeof slug === 'string' ? getFounder(slug) : null;
    if (!founder || !(audio instanceof File)) throw new FishError('Choose a mentor and a voice sample.', 400);
    const bytes = new Uint8Array(await audio.arrayBuffer());
    try { validateVoiceWav(bytes); } catch (error) { throw new FishError((error as Error).message, 400); }
    if (typeof transcript !== 'string' || transcript.length > 5000) throw new FishError('The sample transcript is too long.', 400);
    const upload = new FormData();
    upload.set('type', 'tts'); upload.set('train_mode', 'fast'); upload.set('visibility', 'private');
    upload.set('title', `${founder.name} · Sauce AI mentor`); upload.set('description', 'AI mentor voice cloned from a user-selected speaking sample.');
    upload.set('voices', new Blob([bytes], { type: 'audio/wav' }), 'reference.wav');
    if (transcript.trim()) upload.set('texts', transcript.trim());
    upload.set('generate_sample', 'false');
    const voice = await (await fishFetch('/model', key, { method: 'POST', body: upload, signal: request.signal })).json();
    if (!isVoiceId(voice._id)) throw new FishError('Fish Audio did not return a voice ID. Check your Fish voice library before retrying.');
    // Return the ID even if processing is still pending, so a retry never silently creates a duplicate.
    return Response.json({ id: voice._id, title: `${founder.name} · cloned voice`, ready: voice.state === 'trained' }, { headers: VOICE_HEADERS });
  } catch (error) { return voiceError(error); }
}
