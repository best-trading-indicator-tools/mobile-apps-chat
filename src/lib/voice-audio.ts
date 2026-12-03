import { encodeVoiceWav, MAX_VOICE_SECONDS, MIN_VOICE_SECONDS, VOICE_SAMPLE_RATE } from './voice';

export async function decodeVoiceFile(file: File): Promise<AudioBuffer> {
  if (file.size > 100_000_000) throw new Error('Upload a short recording under 100 MB. Trim a long podcast first.');
  const context = new OfflineAudioContext(1, 1, VOICE_SAMPLE_RATE);
  let audio: AudioBuffer;
  try { audio = await context.decodeAudioData(await file.arrayBuffer()); }
  catch { throw new Error('This browser cannot read that audio track. Try an MP3, WAV, M4A or an MP4 with AAC audio.'); }
  if (audio.duration < MIN_VOICE_SECONDS || audio.duration > 300) throw new Error('Choose a recording between 10 seconds and 5 minutes long.');
  return audio;
}
export async function voiceClip(audio: AudioBuffer, start: number, duration: number): Promise<Blob> {
  if (!Number.isFinite(start) || !Number.isFinite(duration) || start < 0 || duration < MIN_VOICE_SECONDS || duration > MAX_VOICE_SECONDS || start + duration > audio.duration + 0.01) throw new Error('Choose 10–30 seconds inside the recording.');
  const render = new OfflineAudioContext(1, Math.round(duration * VOICE_SAMPLE_RATE), VOICE_SAMPLE_RATE);
  const source = render.createBufferSource(); source.buffer = audio; source.connect(render.destination); source.start(0, start, duration);
  return new Blob([encodeVoiceWav((await render.startRendering()).getChannelData(0))], { type: 'audio/wav' });
}

/** Reassemble signed 16-bit PCM even when network chunks split a sample. */
export class PCMDecoder {
  private carry: number | undefined;
  decode(chunk: Uint8Array): Float32Array<ArrayBuffer> {
    const bytes = new Uint8Array(chunk.length + (this.carry === undefined ? 0 : 1));
    if (this.carry !== undefined) { bytes[0] = this.carry; bytes.set(chunk, 1); } else bytes.set(chunk);
    this.carry = bytes.length % 2 ? bytes[bytes.length - 1] : undefined;
    const samples = new Float32Array(Math.floor(bytes.length / 2)), view = new DataView(bytes.buffer);
    for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
    return samples;
  }
  finish() { if (this.carry !== undefined) throw new Error('The voice stream ended with an incomplete audio sample.'); }
}

export class VoicePlayer {
  private sources = new Set<AudioBufferSourceNode>();
  private nextTime = 0;
  private disposed = false;
  constructor(private context: AudioContext) {}
  stop() { this.disposed = true; for (const source of this.sources) { try { source.stop(); } catch {} } this.sources.clear(); }
  pauseBetweenPhrases(seconds: number) {
    if (this.nextTime) this.nextTime += seconds;
  }
  async play(response: Response, signal: AbortSignal, onSpeaking: () => void, onScheduled?: (start: number, duration: number, samples: Float32Array) => void) {
    if (!response.body) throw new Error('No audio was returned.');
    const reader = response.body.getReader(), decoder = new PCMDecoder();
    const abort = () => { this.stop(); void reader.cancel().catch(() => {}); };
    signal.addEventListener('abort', abort, { once: true });
    let total = 0;
    try {
      await this.context.resume();
      while (true) {
        signal.throwIfAborted(); if (this.disposed) throw new DOMException('Cancelled', 'AbortError');
        const { done, value } = await reader.read(); if (done) break;
        total += value.length; if (total > 12_000_000) throw new Error('The spoken reply was too long.');
        const samples = decoder.decode(value); if (!samples.length) continue;
        const buffer = this.context.createBuffer(1, samples.length, 24000); buffer.copyToChannel(samples, 0);
        const source = this.context.createBufferSource(); source.buffer = buffer; source.connect(this.context.destination);
        this.sources.add(source); source.onended = () => { this.sources.delete(source); source.disconnect(); };
        this.nextTime = Math.max(this.context.currentTime + 0.04, this.nextTime);
        source.start(this.nextTime); onScheduled?.(this.nextTime, buffer.duration, samples); this.nextTime += buffer.duration; onSpeaking();
        // Bound scheduled audio without dropping samples. Cancellation also clears this wait.
        if (this.nextTime - this.context.currentTime > 4) await this.wait(2, signal);
      }
      decoder.finish(); if (!total) throw new Error('Fish Audio returned an empty voice stream.');
    } finally { signal.removeEventListener('abort', abort); await reader.cancel().catch(() => {}); }
  }
  async drain(signal: AbortSignal) {
    // Re-check after each wait: a paused (suspended) context stops its clock until playback resumes.
    for (let left = this.nextTime - this.context.currentTime; left > 0.01; left = this.nextTime - this.context.currentTime) await this.wait(Math.min(left, 0.5), signal);
  }
  private wait(seconds: number, signal: AbortSignal) {
    signal.throwIfAborted();
    return new Promise<void>((resolve, reject) => {
      const cancel = () => { clearTimeout(timer); signal.removeEventListener('abort', cancel); reject(new DOMException('Cancelled', 'AbortError')); };
      const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, seconds * 1000);
      signal.addEventListener('abort', cancel, { once: true });
    });
  }
}

export class LocalCallTranscriber {
  private worker: Worker;
  private pending = new Map<number, { resolve: (text: string) => void; reject: (error: Error) => void; timer: ReturnType<typeof setTimeout> }>();
  private id = 0;
  readonly ready: Promise<void>;
  constructor(progress: (text: string) => void) {
    this.worker = new Worker('/call-speech-worker.js', { type: 'module' });
    this.ready = this.request('init').then(() => {});
    this.worker.onmessage = ({ data }) => {
      if (data.type === 'progress') { progress(data.text); return; }
      const id = data.type === 'ready' ? 0 : data.id ?? 0, item = this.pending.get(id);
      if (!item) return;
      clearTimeout(item.timer); this.pending.delete(id);
      if (data.type === 'error') item.reject(new Error(data.text)); else item.resolve(data.text || '');
    };
    this.worker.onerror = () => this.dispose();
  }
  private request(type: string, audio?: Float32Array, language?: string): Promise<string> {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('Speech recognition timed out. Try dictating a shorter passage.')); }, type === 'init' ? 240_000 : 60_000);
      this.pending.set(id, { resolve, reject, timer }); this.worker.postMessage({ type, id, audio, language });
    });
  }
  transcribe(audio: Float32Array, language?: string) { return this.request('transcribe', audio, language); }
  dispose() { this.worker.terminate(); for (const item of this.pending.values()) { clearTimeout(item.timer); item.reject(new Error('Speech recognition stopped.')); } this.pending.clear(); }
}
