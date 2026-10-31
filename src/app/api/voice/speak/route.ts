import { fishFetch, FishError, voiceAuth, voiceError, VOICE_HEADERS } from '@/lib/fish-audio';
import { smallJson } from '@/lib/small-json';
import { isFishModel, isVoiceId } from '@/lib/voice';
import { validateVoiceWav } from '@/lib/voice';
import { PREPARED_VOICES } from '@/lib/prepared-voices';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { encode } from '@msgpack/msgpack';
export const maxDuration = 120;
export async function POST(request: Request) {
  const key = voiceAuth(request); if (key instanceof Response) return key;
  try {
    const body = await smallJson(request, 1_500_000);
    const voice = body.voice as { id?: unknown; kind?: unknown; audio?: unknown; transcript?: unknown } | undefined;
    if (!isFishModel(body.model) || !voice || !isVoiceId(voice.id) || typeof body.text !== 'string' || !body.text.trim() || body.text.length > 1600) throw new FishError('Choose a voice and supported speech model.', 400);
    let reference: { audio: Uint8Array; text: string } | undefined;
    if (voice.kind === 'prepared') {
      const sample = Object.hasOwn(PREPARED_VOICES, voice.id) ? PREPARED_VOICES[voice.id] : undefined;
      if (!sample) throw new FishError('That prepared voice sample is unavailable.', 400);
      reference = { audio: new Uint8Array(await readFile(join(process.cwd(), 'public', sample.audio))), text: sample.transcript };
    } else if (voice.kind === 'sample') {
      if (typeof voice.audio !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(voice.audio) || voice.audio.length % 4 || typeof voice.transcript !== 'string' || !voice.transcript.trim() || voice.transcript.length > 5000) throw new FishError('Re-upload the voice sample and its transcript.', 400);
      reference = { audio: new Uint8Array(Buffer.from(voice.audio, 'base64')), text: voice.transcript };
      try { validateVoiceWav(reference.audio); } catch (error) { throw new FishError((error as Error).message, 400); }
    } else if (voice.kind !== undefined && voice.kind !== 'model') throw new FishError('Choose a supported voice source.', 400);
    const payload = { text: body.text.trim(), ...(reference ? { references: [reference] } : { reference_id: voice.id }), format: 'pcm', sample_rate: 24000, latency: 'balanced', normalize: true, chunk_length: 200 };
    const res = await fishFetch('/v1/tts', key, { method: 'POST', signal: request.signal,
      headers: { 'Content-Type': reference ? 'application/msgpack' : 'application/json', model: body.model },
      body: reference ? new Uint8Array(encode(payload)) : JSON.stringify(payload) });
    if (!res.body) throw new FishError('Fish Audio returned no audio.');
    return new Response(res.body, { headers: { ...VOICE_HEADERS, 'Content-Type': 'application/octet-stream', 'X-Audio-Sample-Rate': '24000' } });
  } catch (error) { return voiceError(error); }
}
