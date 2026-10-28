import { MAX_TRANSCRIPT_CHARS, MAX_VIDEO_SECONDS, type PreparedVideo } from './video-types';
import { AUDIO_SAMPLE_RATE, measureAudio, type AudioEvidence } from './audio-types';

type Segment = { start: number; end: number };
type WorkerResult = { type: string; text?: string; segments?: Segment[] };
function runWorker(url: string, payload: object, signal: AbortSignal, progress: (text: string) => void, module = false): Promise<WorkerResult> {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const worker = new Worker(url, module ? { type: 'module' } : undefined);
    let settled = false;
    const finish = (value?: WorkerResult, error?: Error) => {
      if (settled) return; settled = true;
      clearTimeout(timer); worker.terminate(); signal.removeEventListener('abort', cancel);
      if (error) reject(error); else resolve(value!);
    };
    const cancel = () => finish(undefined, new DOMException('Cancelled', 'AbortError'));
    const timer = setTimeout(() => finish(undefined, new Error('The automatic speech check timed out. You can still send the video for feedback.')), 300000);
    signal.addEventListener('abort', cancel, { once: true });
    worker.onerror = () => finish(undefined, new Error('The automatic speech check is unavailable in this browser.'));
    worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
      if (data.type === 'progress' && data.text) progress(data.text);
      else if (data.type === 'done') finish(data);
      else finish(undefined, new Error('The automatic speech check could not finish.'));
    };
    if (signal.aborted) cancel(); else worker.postMessage(payload);
  });
}

export async function analyzeVideoAudio(file: File, signal: AbortSignal, progress: (text: string) => void): Promise<Pick<PreparedVideo, 'audio' | 'audioSamples' | 'transcript' | 'transcriptSource'> & { warning?: string }> {
  progress('Checking the audio automatically…');
  const context = new OfflineAudioContext(1, 1, 48000);
  let buffer: AudioBuffer;
  try { buffer = await context.decodeAudioData(await file.arrayBuffer()); }
  catch {
    signal.throwIfAborted();
    return { audio: { state: 'unavailable', speech: 'unknown' }, transcript: '', transcriptSource: 'none', warning: 'Audio could not be decoded (it may have no audio track). Visual feedback is still available.' };
  }
  signal.throwIfAborted();
  const metrics = measureAudio(Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i)), buffer.sampleRate);
  if (!metrics.duration || metrics.duration > 301) throw new Error('Audio must be no longer than 5 minutes.');
  if (metrics.peakDb <= -80) return { audio: { state: 'silent', speech: 'not-detected', metrics }, transcript: '', transcriptSource: 'none' };
  // Codec padding can run just beyond the video; keep the derived audio within the upload limit.
  const renderer = new OfflineAudioContext(1, Math.ceil(Math.min(buffer.duration, MAX_VIDEO_SECONDS) * AUDIO_SAMPLE_RATE), AUDIO_SAMPLE_RATE);
  const source = renderer.createBufferSource(); source.buffer = buffer; source.connect(renderer.destination); source.start();
  const audioSamples = (await renderer.startRendering()).getChannelData(0).slice();
  signal.throwIfAborted();
  const audio: AudioEvidence = { state: 'ready', speech: 'unknown', metrics };
  let segments: Segment[];
  try {
    progress('Detecting whether anyone speaks…');
    const detection = await runWorker('/vad-worker.js', { audio: audioSamples }, signal, progress);
    segments = [];
    for (const segment of detection.segments || []) {
      const previous = segments.at(-1);
      if (previous && segment.start <= previous.end) previous.end = Math.max(previous.end, segment.end);
      else segments.push({ ...segment });
    }
  } catch (e) {
    signal.throwIfAborted();
    return { audio, audioSamples, transcript: '', transcriptSource: 'none', warning: (e as Error).message };
  }
  audio.speech = segments.length ? 'detected' : 'not-detected';
  if (!segments.length) return { audio, audioSamples, transcript: '', transcriptSource: 'none' };
  try {
    progress('Speech detected — transcribing automatically…');
    const result = await runWorker('/speech-worker.js', { audio: audioSamples, segments }, signal, progress, true);
    const transcript = result.text?.trim() || '';
    if (transcript.length > MAX_TRANSCRIPT_CHARS) throw new Error('The transcript is too long; visual and sound checks are still available.');
    return { audio, audioSamples, transcript, transcriptSource: transcript ? 'automatic' : 'none', ...(!transcript ? { warning: 'Speech was detected, but the words could not be transcribed reliably.' } : {}) };
  } catch (e) {
    signal.throwIfAborted();
    return { audio, audioSamples, transcript: '', transcriptSource: 'none', warning: (e as Error).message };
  }
}
