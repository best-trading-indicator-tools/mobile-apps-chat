import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cacheLife } from 'next/cache';

export type VoiceWaveform = { peaks: number[]; seconds: number };

/** Summarises a prepared 16-bit PCM reference in /public into loudness bars. */
export async function voiceWaveform(audio: string, bars: number): Promise<VoiceWaveform | null> {
  'use cache';
  cacheLife('max');
  try {
    const wav = await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), 'public', audio));
    let offset = 12, channels = 0, rate = 0, bits = 0, start = 0, size = 0;
    while (offset + 8 <= wav.length) {
      const id = wav.toString('ascii', offset, offset + 4), length = wav.readUInt32LE(offset + 4);
      if (id === 'fmt ') { channels = wav.readUInt16LE(offset + 10); rate = wav.readUInt32LE(offset + 12); bits = wav.readUInt16LE(offset + 22); }
      if (id === 'data') { start = offset + 8; size = Math.min(length, wav.length - start); break; }
      offset += 8 + length + (length % 2);
    }
    if (bits !== 16 || !channels || !rate || !size) return null;
    const frames = Math.floor(size / (2 * channels));
    const levels = Array.from({ length: bars }, (_, bar) => {
      const from = Math.floor(bar * frames / bars), to = Math.max(from + 1, Math.floor((bar + 1) * frames / bars));
      let sum = 0;
      for (let frame = from; frame < to; frame++) { const sample = wav.readInt16LE(start + frame * 2 * channels) / 32768; sum += sample * sample; }
      return Math.sqrt(sum / (to - from));
    });
    const loudest = Math.max(...levels) || 1;
    // Square root keeps quiet syllables visible next to the loudest ones.
    return { peaks: levels.map(level => Math.round(Math.max(0.1, Math.sqrt(level / loudest)) * 100) / 100), seconds: frames / rate };
  } catch {
    return null;
  }
}

/** Length of a reference from its "m:ss.xx–m:ss.xx" source interval, for when the file can't be read. */
export function intervalSeconds(interval: string) {
  const [from, to] = interval.split('–').map(time => time.split(':').reduce((total, part) => total * 60 + Number(part), 0));
  return Number.isFinite(to - from) ? Math.max(0, to - from) : 0;
}
