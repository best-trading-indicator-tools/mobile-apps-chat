import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PREPARED_VOICES } from '../src/lib/prepared-voices';
import { validateVoiceWav } from '../src/lib/voice';
import { getFounder } from '../src/lib/founders';

test('every published voice has a known mentor, a valid sample and source attribution', async () => {
  for (const [slug, sample] of Object.entries(PREPARED_VOICES)) {
    assert.ok(getFounder(slug)); assert.equal(sample.audio, `/voices/${slug}.wav`);
    assert.equal(new URL(sample.source).protocol, 'https:'); assert.ok(sample.title && sample.interval && sample.transcript.trim());
    assert.equal(sample.cleanup.method, 'htdemucs-vocals'); assert.match(sample.cleanup.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(validateVoiceWav(await readFile(join(process.cwd(), 'public', sample.audio))) >= 10);
  }
});
