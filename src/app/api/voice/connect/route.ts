import { fishFetch, voiceAuth, voiceError, VOICE_HEADERS } from '@/lib/fish-audio';
export async function POST(request: Request) {
  const key = voiceAuth(request); if (key instanceof Response) return key;
  try {
    const res = await fishFetch('/wallet/self/api-credit', key, { signal: request.signal });
    await res.body?.cancel();
    return Response.json({ connected: true }, { headers: VOICE_HEADERS });
  } catch (error) { return voiceError(error); }
}
