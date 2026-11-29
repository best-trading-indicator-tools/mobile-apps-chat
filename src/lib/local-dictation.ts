import { LocalCallTranscriber } from './voice-audio';
import { VOICE_SAMPLE_RATE } from './voice';

// Keep the microphone open only while recording. Decoding, language detection
// and transcription happen after Stop, entirely on the visitor’s device.
export async function transcribeDictation(signal: AbortSignal, onRecording: (stop: () => void) => void, onProgress: (text: string) => void, language?: string) {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined' || typeof OfflineAudioContext === 'undefined') {
    throw new Error('On-device recording is unavailable. Choose a language to use browser dictation.');
  }
  signal.throwIfAborted();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const stopTracks = () => stream.getTracks().forEach(track => track.stop());
  let clip: Blob;
  try {
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream);
    clip = await new Promise<Blob>((resolve, reject) => {
      const chunks: Blob[] = [];
      const stop = () => { if (recorder.state === 'recording') recorder.stop(); };
      const abort = () => { stop(); reject(new DOMException('Cancelled', 'AbortError')); };
      const timer = setTimeout(stop, 90_000);
      const clean = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); };
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => { clean(); resolve(new Blob(chunks, { type: recorder.mimeType })); };
      recorder.onerror = () => { clean(); reject(new Error('The microphone recording stopped unexpectedly.')); };
      signal.addEventListener('abort', abort, { once: true });
      for (const track of stream.getAudioTracks()) track.addEventListener('ended', stop, { once: true });
      try { recorder.start(); onRecording(stop); }
      catch (error) { clean(); reject(error); }
    });
  } finally { stopTracks(); }
  signal.throwIfAborted();
  if (!clip.size) throw new Error('No audio recorded. Check the selected microphone and try again.');
  onProgress('Transcribing on your device…');
  const context = new OfflineAudioContext(1, 1, VOICE_SAMPLE_RATE);
  const buffer = await context.decodeAudioData(await clip.arrayBuffer());
  signal.throwIfAborted();
  const samples = new Float32Array(buffer.length);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] += data[i] / buffer.numberOfChannels;
  }
  if (!samples.some(sample => Math.abs(sample) > 0.003)) throw new Error('No sound detected. Check the selected microphone and try again.');
  onProgress('Loading the speech model on your device. The first use downloads it once…');
  const transcriber = new LocalCallTranscriber(onProgress);
  const cancel = () => transcriber.dispose();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    await transcriber.ready;
    signal.throwIfAborted();
    onProgress('Transcribing on your device…');
    const text = (await transcriber.transcribe(samples, language)).trim();
    if (!text || /^\[(?:blank_audio|silence|music)\]$/i.test(text)) throw new Error('No speech detected. Try again.');
    return text;
  } finally { signal.removeEventListener('abort', cancel); transcriber.dispose(); }
}
