import { AUDIO_CHUNK_SECONDS, AUDIO_SAMPLE_RATE, encodeAudioWav, supportsAudioReview } from './audio-types';
import type { PreparedVideo } from './video-types';

// Audio is sent only at Send, only to the connected provider, never to a storage API.
export async function reviewVideoAudio(video: PreparedVideo, connection: { provider: string; apiKey: string }, signal: AbortSignal, progress: (text: string) => void): Promise<PreparedVideo> {
  if (!connection.apiKey || !supportsAudioReview(connection.provider) || video.audio?.state !== 'ready' || !video.audioSamples?.length || video.audio.listening) return video;
  const samples = video.audioSamples, step = AUDIO_CHUNK_SECONDS * AUDIO_SAMPLE_RATE;
  const segments: { start: number; end: number; notes: string }[] = [];
  let model = '';
  for (let offset = 0; offset < samples.length; offset += step) {
    signal.throwIfAborted();
    progress(`Listening to sound & voice… ${Math.floor(offset / step) + 1}/${Math.ceil(samples.length / step)}`);
    const bytes = encodeAudioWav(samples.subarray(offset, Math.min(samples.length, offset + step)));
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    try {
      const response = await fetch('/api/audio-review', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${connection.apiKey}` }, body: JSON.stringify({ provider: connection.provider, start: offset / AUDIO_SAMPLE_RATE, audio: btoa(binary) }) });
      if (!response.ok) throw new Error('Sound review unavailable.');
      const data = await response.json();
      if (typeof data.notes !== 'string' || !data.notes || data.notes.length > 6000 || typeof data.model !== 'string') throw new Error('Incomplete sound review.');
      model = data.model;
      segments.push({ start: offset / AUDIO_SAMPLE_RATE, end: Math.min(samples.length, offset + step) / AUDIO_SAMPLE_RATE, notes: data.notes });
    } catch {
      signal.throwIfAborted();
      return { ...video, audio: { ...video.audio, listeningFailed: true, ...(segments.length ? { listening: { provider: connection.provider, model, segments } } : {}) } };
    }
  }
  return { ...video, audio: { ...video.audio, listening: { provider: connection.provider, model, segments } } };
}
