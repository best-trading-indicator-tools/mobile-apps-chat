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
    if (!sample.french) continue;
    const french = sample.french;
    assert.equal(french.audio, `/voices/${slug}-fr.wav`); assert.equal(new URL(french.source).protocol, 'https:');
    assert.ok(french.title && french.interval && french.transcript.trim()); assert.equal(french.cleanup.method, 'htdemucs-vocals');
    const frenchAudio = await readFile(join(process.cwd(), 'public', french.audio));
    assert.ok(validateVoiceWav(frenchAudio) >= 10);
    assert.equal(createHash('sha256').update(frenchAudio).digest('hex'), french.cleanup.audioSha256, `${slug}: reviewed French reference changed`);
  }
});

test('a French message switches Marc to his French recording, and nothing else changes', async () => {
  const { callVoiceFor } = await import('../src/lib/prepared-voices');
  const { isFrenchText } = await import('../src/lib/voice');
  for (const text of ['Salut Marc, comment tu trouves tes idées ?', "C'est quoi le plus dur quand on lance une app ?", 'Je veux faire une app de fitness', 'Merci !', 'Ça marche'])
    assert.equal(isFrenchText(text), true, text);
  for (const text of ['How do you find your ideas?', 'What would you do with a paywall like mine?', 'Thanks!', 'I want a fitness app', 'ok', ''])
    assert.equal(isFrenchText(text), false, text);
  assert.equal(callVoiceFor('marc-louvion', undefined, 'Salut Marc, tu fais comment pour tes idées ?').language, 'fr');
  assert.equal(callVoiceFor('marc-louvion', undefined, 'How do you find ideas?').language, undefined);
  assert.equal(callVoiceFor('marc-louvion', { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } }, 'Comment tu trouves tes idées ?').language, 'fr');
  // Mentors without a French recording and voices the user chose keep their usual reference.
  assert.equal(callVoiceFor('adam-lyttle', undefined, 'Comment tu trouves tes idées ?').language, undefined);
  assert.equal(callVoiceFor('marc-louvion', { 'marc-louvion': { id: 'custom', title: 'Mine' } }, 'Comment tu trouves tes idées ?').language, undefined);
});

test('prepared voices are automatic, generic fallback is labeled and explicit choices win', async () => {
  const { mentorVoiceFor } = await import('../src/lib/prepared-voices');
  assert.equal(mentorVoiceFor('marc-louvion')?.kind, 'prepared');
  assert.deepEqual(mentorVoiceFor('connor-burd'), { id: 'connor-burd', kind: 'prepared', title: PREPARED_VOICES['connor-burd'].title });
  assert.deepEqual(mentorVoiceFor('jack-hopkins'), { id: 'jack-hopkins', kind: 'prepared', title: PREPARED_VOICES['jack-hopkins'].title });
  assert.deepEqual(mentorVoiceFor('mubbu'), { id: 'mubbu', kind: 'prepared', title: PREPARED_VOICES['mubbu'].title });
  assert.deepEqual(mentorVoiceFor('antoine-bouganne'), { id: 'antoine-bouganne', kind: 'prepared', title: PREPARED_VOICES['antoine-bouganne'].title });
  assert.deepEqual(mentorVoiceFor('rob-hoffman'), { id: 'rob-hoffman', kind: 'prepared', title: PREPARED_VOICES['rob-hoffman'].title });
  assert.deepEqual(mentorVoiceFor('adam-mosseri'), { id: 'adam-mosseri', kind: 'prepared', title: PREPARED_VOICES['adam-mosseri'].title });
  assert.deepEqual(mentorVoiceFor('james-smith'), { id: 'james-smith', kind: 'prepared', title: PREPARED_VOICES['james-smith'].title });
  assert.deepEqual(mentorVoiceFor('sam-gaudet'), { id: 'sam-gaudet', kind: 'prepared', title: PREPARED_VOICES['sam-gaudet'].title });
  assert.deepEqual(mentorVoiceFor('alex-becker'), { id: 'alex-becker', kind: 'prepared', title: PREPARED_VOICES['alex-becker'].title });
  assert.deepEqual(mentorVoiceFor('alex-hormozi'), { id: 'alex-hormozi', kind: 'prepared', title: PREPARED_VOICES['alex-hormozi'].title });
  assert.deepEqual(mentorVoiceFor('ben-heath'), { id: 'ben-heath', kind: 'prepared', title: PREPARED_VOICES['ben-heath'].title });
  assert.deepEqual(mentorVoiceFor('greg-isenberg'), { id: 'greg-isenberg', kind: 'prepared', title: PREPARED_VOICES['greg-isenberg'].title });
  assert.deepEqual(mentorVoiceFor('tai-lopez'), { id: 'tai-lopez', kind: 'prepared', title: PREPARED_VOICES['tai-lopez'].title });
  assert.deepEqual(mentorVoiceFor('wyatt-feaster'), { id: 'wyatt-feaster', kind: 'prepared', title: PREPARED_VOICES['wyatt-feaster'].title });
  assert.deepEqual(mentorVoiceFor('arnaud-labossiere'), { id: 'arnaud-labossiere', kind: 'prepared', title: PREPARED_VOICES['arnaud-labossiere'].title });
  assert.deepEqual(mentorVoiceFor('hamza-alsamraee'), { id: 'hamza-alsamraee', kind: 'prepared', title: PREPARED_VOICES['hamza-alsamraee'].title });
  assert.deepEqual(mentorVoiceFor('alex-fedotoff'), { id: 'alex-fedotoff', kind: 'prepared', title: PREPARED_VOICES['alex-fedotoff'].title });
  assert.deepEqual(mentorVoiceFor('sabri-suby'), { id: 'sabri-suby', kind: 'prepared', title: PREPARED_VOICES['sabri-suby'].title });
  assert.equal(mentorVoiceFor('apple-reviewer')?.kind, 'generic');
  assert.equal(mentorVoiceFor('jacob-rodri')?.kind, 'generic');
  // Source-built expert, not a real person: calls use the labeled generic AI voice, never a cloned human voice.
  assert.deepEqual(mentorVoiceFor('reddit-app-marketer'), { id: 'generic', title: 'Generic AI voice', kind: 'generic' });
  assert.equal(PREPARED_VOICES['reddit-app-marketer'], undefined);
  assert.deepEqual(mentorVoiceFor('mini-drama-director'), { id: 'generic', title: 'Generic AI voice', kind: 'generic' });
  assert.equal(PREPARED_VOICES['mini-drama-director'], undefined);
  const chosen = { id: 'custom', title: 'My chosen voice' };
  assert.equal(mentorVoiceFor('marc-louvion', { 'marc-louvion': chosen }), chosen);
});

test('generic fallback uses a valid stable synthetic reference', async () => {
  assert.ok(GENERIC_REFERENCE.transcript.trim());
  assert.ok(validateVoiceWav(await readFile(join(process.cwd(), 'public', GENERIC_REFERENCE.audio))) >= 10);
});
