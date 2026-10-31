import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { encodeVoiceWav, validateVoiceWav } from '../src/lib/voice';

const { values } = parseArgs({ options: { slug: { type: 'string' }, url: { type: 'string' }, start: { type: 'string' }, duration: { type: 'string', default: '20' }, 'transcript-file': { type: 'string' }, output: { type: 'string' }, 'speech-denoise': { type: 'boolean', default: false } } });
if (!values.slug || !/^[a-z0-9-]{1,100}$/.test(values.slug) || !values.url || values.start === undefined) throw new Error('Usage: npm run voice:prepare -- --slug marc-louvion --url YOUTUBE_URL --start 67.4 --duration 10.4 --transcript-file transcript.txt');
const url = new URL(values.url), start = Number(values.start), duration = Number(values.duration);
if (!['www.youtube.com', 'youtube.com', 'youtu.be'].includes(url.hostname) || url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('Use a public HTTPS YouTube video URL.');
if (!Number.isFinite(start) || start < 0 || !Number.isFinite(duration) || duration < 10 || duration > 30) throw new Error('Select 10–30 seconds, with a nonnegative start.');
const execute = promisify(execFile), temp = await mkdtemp(join(tmpdir(), 'sauce-voice-'));
try {
  console.log('Fetching the selected speaking interval…');
  await execute('yt-dlp', ['--no-playlist', '--force-keyframes-at-cuts', '--download-sections', `*${start}-${start + duration}`, '-f', 'bestaudio[language_preference>=10]/bestaudio', '-o', join(temp, 'source.%(ext)s'), url.href], { timeout: 240_000, maxBuffer: 2_000_000 });
  const source = (await readdir(temp)).find(name => name.startsWith('source.') && !name.endsWith('.part'));
  if (!source) throw new Error('The selected source could not be downloaded.');
  await execute('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', join(temp, source), '-t', String(duration), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', join(temp, 'audio.f32')], { timeout: 60_000 });
  const pcm = await readFile(join(temp, 'audio.f32'));
  const audio = encodeVoiceWav(new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length)));
  validateVoiceWav(audio);
  await writeFile(join(temp, 'raw.wav'), audio);
  console.log('Removing background music and non-vocal audio locally…');
  await execute('uv', ['run', '--python', '3.11', '--with', 'demucs==4.0.1', '--with', 'scipy', 'python', resolve('scripts/clean-voice-reference.py'), '--input', join(temp, 'raw.wav'), '--output', join(temp, 'clean.wav'), ...(values['speech-denoise'] ? ['--speech-denoise'] : [])], { timeout: 300_000, maxBuffer: 2_000_000 });
  const cleaned = new Uint8Array(await readFile(join(temp, 'clean.wav')));
  const actualDuration = validateVoiceWav(cleaned);
  const transcript = values['transcript-file'] ? (await readFile(resolve(values['transcript-file']), 'utf8')).trim() : '';
  const output = resolve(values.output || `output/voices/${values.slug}`); await mkdir(output, { recursive: true });
  await writeFile(join(output, `${values.slug}.wav`), cleaned, { flag: 'wx' });
  await writeFile(join(output, 'processing.json'), await readFile(join(temp, 'clean.processing.json')), { flag: 'wx' });
  await writeFile(join(output, 'reference.json'), JSON.stringify({ slug: values.slug, source: url.href, start, duration: actualDuration, transcript, review: 'Candidate only. Check the speaker, complete words, background music, sample quality and exact transcript before publishing.' }, null, 2), { flag: 'wx' });
  console.log(`Prepared ${actualDuration.toFixed(2)} seconds in ${output}. Review before adding to the public voice catalog.`);
} finally { await rm(temp, { recursive: true, force: true }); }
