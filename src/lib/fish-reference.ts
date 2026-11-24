import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PREPARED_VOICES, GENERIC_REFERENCE } from './prepared-voices';
import { isVoiceId, validateVoiceWav } from './voice';
import { FishError } from './fish-audio';

/** Resolve only known local samples or a caller's bounded WAV; never fetch a supplied URL. */
export async function fishReference(value: unknown) {
  const voice = value as { id?: unknown; kind?: unknown; audio?: unknown; transcript?: unknown; language?: unknown } | undefined;
  if (!voice || !isVoiceId(voice.id)) throw new FishError('Choose a voice first.', 400);
  if (voice.language !== undefined && voice.language !== 'fr') throw new FishError('Choose a supported voice language.', 400);
  if (voice.kind === 'generic' && voice.id === 'generic') return { references: [{ audio: new Uint8Array(await readFile(join(/* turbopackIgnore: true */ process.cwd(), 'public', GENERIC_REFERENCE.audio))), text: GENERIC_REFERENCE.transcript }] };
  if (voice.kind === 'prepared') {
    const prepared = Object.hasOwn(PREPARED_VOICES, voice.id) ? PREPARED_VOICES[voice.id] : undefined;
    if (!prepared) throw new FishError('That prepared voice sample is unavailable.', 400);
    // Mentors without a French recording keep their usual reference for French text.
    const sample = voice.language === 'fr' && prepared.french ? prepared.french : prepared;
    return { references: [{ audio: new Uint8Array(await readFile(join(/* turbopackIgnore: true */ process.cwd(), 'public', sample.audio))), text: sample.transcript }] };
  }
  if (voice.kind === 'sample') {
    if (typeof voice.audio !== 'string' || voice.audio.length > 1_400_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(voice.audio) || voice.audio.length % 4 || typeof voice.transcript !== 'string' || !voice.transcript.trim() || voice.transcript.length > 5000) throw new FishError('Re-upload the voice sample and its transcript.', 400);
    const audio = new Uint8Array(Buffer.from(voice.audio, 'base64'));
    validateVoiceWav(audio);
    return { references: [{ audio, text: voice.transcript }] };
  }
  if (voice.kind !== undefined && voice.kind !== 'model') throw new FishError('Choose a supported voice source.', 400);
  return { reference_id: voice.id };
}
