import { AUDIO_SAMPLE_RATE, MAX_AUDIO_WAV_BYTES, type AudioEvidence } from './audio-types';

export function cleanAudioEvidence(value: unknown, duration: number): AudioEvidence | undefined {
  if (value === undefined) return undefined;
  if (!value || typeof value !== 'object') throw new Error('Invalid audio evidence.');
  const a = value as AudioEvidence;
  if (!['ready', 'silent', 'unavailable'].includes(a.state) || !['detected', 'not-detected', 'unknown'].includes(a.speech)) throw new Error('Invalid audio evidence.');
  const result: AudioEvidence = { state: a.state, speech: a.speech };
  if (a.metrics) {
    const m = a.metrics;
    if (![m.duration, m.rmsDb, m.peakDb, m.nearClipPercent].every(Number.isFinite) || m.duration <= 0 || m.duration > duration + 1 || m.rmsDb < -120 || m.rmsDb > 12 || m.peakDb < -120 || m.peakDb > 12 || m.nearClipPercent < 0 || m.nearClipPercent > 100) throw new Error('Invalid audio measurements.');
    result.metrics = { duration: m.duration, rmsDb: m.rmsDb, peakDb: m.peakDb, nearClipPercent: m.nearClipPercent };
  }
  if (a.listening) {
    const l = a.listening;
    if (!['openai', 'gemini'].includes(l.provider) || typeof l.model !== 'string' || l.model.length > 80 || !Array.isArray(l.segments) || !l.segments.length || l.segments.length > 5) throw new Error('Invalid listening evidence.');
    result.listening = { provider: l.provider, model: l.model, segments: l.segments.map((s, i) => {
      if (!Number.isFinite(s.start) || !Number.isFinite(s.end) || s.start < 0 || s.end <= s.start || s.end > duration + 1 || s.end - s.start > 60.01 || (i > 0 && s.start < l.segments[i - 1].end) || typeof s.notes !== 'string' || !s.notes.trim() || s.notes.length > 6000) throw new Error('Invalid listening segment.');
      return { start: s.start, end: s.end, notes: s.notes };
    }) };
  }
  if (a.listeningFailed === true) result.listeningFailed = true;
  return result;
}

export function validateAudioWav(base64: unknown): { base64: string; duration: number } {
  if (typeof base64 !== 'string' || base64.length > Math.ceil(MAX_AUDIO_WAV_BYTES / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0) throw new Error('Invalid audio attachment.');
  const bytes = Buffer.from(base64, 'base64');
  if (bytes.length <= 44 || bytes.length > MAX_AUDIO_WAV_BYTES || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.readUInt32LE(4) !== bytes.length - 8 || bytes.toString('ascii', 8, 16) !== 'WAVEfmt ' || bytes.readUInt32LE(16) !== 16 || bytes.readUInt16LE(20) !== 1 || bytes.readUInt16LE(22) !== 1 || bytes.readUInt32LE(24) !== AUDIO_SAMPLE_RATE || bytes.readUInt32LE(28) !== AUDIO_SAMPLE_RATE * 2 || bytes.readUInt16LE(32) !== 2 || bytes.readUInt16LE(34) !== 16 || bytes.toString('ascii', 36, 40) !== 'data' || bytes.readUInt32LE(40) !== bytes.length - 44 || (bytes.length - 44) % 2 !== 0) throw new Error('Audio must be a prepared mono PCM WAV segment of up to 60 seconds.');
  return { base64, duration: (bytes.length - 44) / (2 * AUDIO_SAMPLE_RATE) };
}
