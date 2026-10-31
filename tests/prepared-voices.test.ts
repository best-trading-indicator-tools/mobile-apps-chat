import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { GENERIC_REFERENCE, PREPARED_VOICES } from '../src/lib/prepared-voices';
import { validateVoiceWav } from '../src/lib/voice';
import { getFounder } from '../src/lib/founders';

test('every published voice has a known mentor, a valid sample and source attribution', async () => {
  for (const [slug, sample] of Object.entries(PREPARED_VOICES)) {
    assert.ok(getFounder(slug)); assert.equal(sample.audio, `/voices/${slug}.wav`);
    assert.equal(new URL(sample.source).protocol, 'https:'); assert.ok(sample.title && sample.interval && sample.transcript.trim());
    assert.equal(sample.cleanup.method, 'htdemucs-vocals'); assert.match(sample.cleanup.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    const audio = await readFile(join(process.cwd(), 'public', sample.audio));
    assert.ok(validateVoiceWav(audio) >= 10);
    assert.equal(createHash('sha256').update(audio).digest('hex'), sample.cleanup.audioSha256, `${slug}: reviewed reference changed`);
  }
});

test('prepared voices are automatic, generic fallback is labeled and explicit choices win', async () => {
  const { mentorVoiceFor } = await import('../src/lib/prepared-voices');
  assert.equal(mentorVoiceFor('marc-louvion')?.kind, 'prepared');
  assert.equal(mentorVoiceFor('apple-reviewer')?.kind, 'generic');
  assert.equal(mentorVoiceFor('jacob-rodri')?.kind, 'generic');
  const chosen = { id: 'custom', title: 'My chosen voice' };
  assert.equal(mentorVoiceFor('marc-louvion', { 'marc-louvion': chosen }), chosen);
});

test('generic fallback uses a valid stable synthetic reference', async () => {
  assert.ok(GENERIC_REFERENCE.transcript.trim());
  assert.ok(validateVoiceWav(await readFile(join(process.cwd(), 'public', GENERIC_REFERENCE.audio))) >= 10);
});
