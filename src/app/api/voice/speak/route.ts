import { fishFetch, FishError, voiceAuth, voiceError, VOICE_HEADERS } from '@/lib/fish-audio';
import { smallJson } from '@/lib/small-json';
import { fishProsody, isFishModel, isVoiceSpeed } from '@/lib/voice';
import { fishReference } from '@/lib/fish-reference';
import { encode } from '@msgpack/msgpack';
export const maxDuration = 120;
export async function POST(request: Request) {
  const key = voiceAuth(request); if (key instanceof Response) return key;
  try {
    const body = await smallJson(request, 1_500_000);
    if (!isFishModel(body.model) || typeof body.text !== 'string' || !body.text.trim() || body.text.length > 1600) throw new FishError('Choose a voice and supported speech model.', 400);
    if (body.speed !== undefined && !isVoiceSpeed(body.speed)) throw new FishError('Choose a voice speed between 0.5× and 2×.', 400);
    const reference = await fishReference(body.voice);
    const payload = { text: body.text.trim(), ...reference, format: 'pcm', sample_rate: 24000, latency: 'balanced', normalize: true, chunk_length: 200, ...fishProsody(body.speed) };
    const res = await fishFetch('/v1/tts', key, { method: 'POST', signal: request.signal,
      headers: { 'Content-Type': reference.references ? 'application/msgpack' : 'application/json', model: body.model },
      body: reference.references ? new Uint8Array(encode(payload)) : JSON.stringify(payload) });
    if (!res.body) throw new FishError('Fish Audio returned no audio.');
    return new Response(res.body, { headers: { ...VOICE_HEADERS, 'Content-Type': 'application/octet-stream', 'X-Audio-Sample-Rate': '24000' } });
  } catch (error) { return voiceError(error); }
}
