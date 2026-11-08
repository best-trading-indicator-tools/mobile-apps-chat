import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_SAMPLE_RATE, encodeAudioWav, measureAudio, audioContext } from '../src/lib/audio-types';
import { cleanAudioEvidence, validateAudioWav } from '../src/lib/audio-validation';
import { reviewVideoAudio } from '../src/lib/video-audio-review';
import { POST } from '../src/app/api/audio-review/route';
import { videoForRequest, videoEvidence, type PreparedVideo } from '../src/lib/video-types';
import { savedMessages } from '../src/lib/chat-history';
import { cleanVideo } from '../src/lib/chat-validation';
import { chatCompletionMessages } from '../src/lib/provider-messages';

const image = { id: 'test', name: 'frame', mediaType: 'image/png' as const, dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
function clip(duration = 2): PreparedVideo {
  const samples = new Float32Array(duration * AUDIO_SAMPLE_RATE).fill(0.1);
  return { id: 'fixture', name: 'fixture.mp4', duration, width: 360, height: 640, times: [0, duration - 0.05], frames: [image, image, image], transcript: '', transcriptSource: 'none', reviewType: 'ugc', previewUrl: 'blob:local-only', file: new File(['fixture'], 'fixture.mp4'), audioSamples: samples, audio: { state: 'ready', speech: 'not-detected', metrics: measureAudio([samples], AUDIO_SAMPLE_RATE) } };
}
const encoded = () => Buffer.from(encodeAudioWav(new Float32Array(1600).fill(0.2))).toString('base64');
const request = (body: unknown, key = 'fake-test-key') => new Request('http://localhost/api/audio-review', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': key }, body: JSON.stringify(body) });

test('decoded audio levels distinguish silence, quiet audio and near-full-scale samples without claiming perceived quality', () => {
  assert.equal(measureAudio([new Float32Array(100)], 100).peakDb, -120);
  assert.ok(measureAudio([new Float32Array(100).fill(0.0002)], 100).rmsDb < -70);
  const loud = measureAudio([new Float32Array([1, -1, 0, 0]), new Float32Array(4)], 4);
  assert.equal(loud.nearClipPercent, 25); assert.equal(loud.duration, 1); assert.equal(loud.peakDb, 0);
  assert.match(audioContext({ state: 'ready', speech: 'unknown', metrics: loud }), /not LUFS/);
  assert.match(audioContext({ state: 'ready', speech: 'unknown', metrics: loud }), /No listening assessment/);
});

test('audio endpoint accepts only bounded prepared WAV bytes and valid providers, never arbitrary URLs', async () => {
  assert.equal(validateAudioWav(encoded()).duration, 0.1);
  const malformed = Buffer.from(encodeAudioWav(new Float32Array(100))); malformed.writeUInt32LE(44100, 24);
  for (const invalid of [null, '', 'https://example.com/private.wav', malformed.toString('base64'), Buffer.alloc(2000000).toString('base64')]) assert.throws(() => validateAudioWav(invalid));
  assert.equal((await POST(request({}, ''))).status, 401);
  for (const body of [{ provider: 'deepseek', audio: encoded(), start: 0 }, { provider: 'openai', audio: 'https://example.com/audio', start: 0 }, { provider: 'openai', audio: encoded(), start: -1 }, { provider: 'gemini', audio: encoded(), start: 301 }]) assert.equal((await POST(request(body))).status, 400);
});

test('OpenAI and Gemini audio requests route to the connected provider with actual audio, evidence limits and no generated edits', async () => {
  const original = globalThis.fetch;
  const seen: { url: string; payload: Record<string, unknown> }[] = [];
  globalThis.fetch = async (url, init) => { seen.push({ url: String(url), payload: JSON.parse(String(init?.body)) }); return Response.json({ choices: [{ message: { content: 'At 0:00 the voice is intelligible; keep it. Background hum is audible; reduce it.' } }] }); };
  try {
    for (const provider of ['openai', 'gemini']) {
      const response = await POST(request({ provider, audio: encoded(), start: 20 }));
      assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
      const body = await response.json(); assert.equal(body.start, 20); assert.equal(body.end, 20.1);
      assert.equal(body.provider, provider); assert.ok(body.notes);
      const call = seen.at(-1)!;
      assert.ok(call.url.startsWith(provider === 'openai' ? 'https://api.openai.com/' : 'https://generativelanguage.googleapis.com/'));
      assert.equal(call.payload.model, provider === 'openai' ? 'gpt-audio-1.5' : 'gemini-3.8-flash');
      if (provider === 'openai') { assert.deepEqual(call.payload.modalities, ['text']); assert.equal(call.payload.store, false); }
      const payload = JSON.stringify(call.payload);
      for (const term of ['input_audio', encoded(), 'No numeric quality scores', 'If no speech is audible', 'Do not generate edits', '16 kHz mono derivative']) assert.ok(payload.includes(term), term);
      assert.ok(!payload.includes('fake-test-key'));
    }
  } finally { globalThis.fetch = original; }
});

test('listening failure returns a safe error without reflecting credentials or provider payloads', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ error: { message: 'fake-test-key private provider detail', type: 'invalid_api_key' } }, { status: 401 });
  try { const response = await POST(request({ provider: 'openai', audio: encoded(), start: 0 })); assert.equal(response.status, 401); assert.ok(!(await response.text()).includes('fake-test-key')); } finally { globalThis.fetch = original; }
});

test('automatic listening covers the full timeline in bounded requests, skips unsupported/silent clips and respects cancellation', async () => {
  const original = globalThis.fetch; const starts: number[] = [];
  globalThis.fetch = async (_url, init) => { const body = JSON.parse(String(init?.body)); starts.push(body.start); assert.ok(validateAudioWav(body.audio).duration <= 60); return Response.json({ model: 'gpt-audio-1.5', notes: 'Keep the clear sound.' }); };
  try {
    const connection = { provider: 'openai', apiKey: 'fake-key' }, signal = new AbortController().signal;
    const result = await reviewVideoAudio(clip(61), connection, signal, () => {});
    assert.deepEqual(starts, [0, 60]); assert.equal(result.audio?.listening?.segments.at(-1)?.end, 61);
    for (const provider of ['deepseek', 'anthropic', 'grok']) await reviewVideoAudio(clip(), { ...connection, provider }, signal, () => {});
    for (const provider of ['openai', 'gemini']) {
      const pairedClip = clip();
      assert.equal(await reviewVideoAudio(pairedClip, { provider, apiKey: '' }, signal, () => assert.fail('Unexpected paid listening request')), pairedClip);
    }
    const silent = clip(); silent.audio!.state = 'silent'; await reviewVideoAudio(silent, connection, signal, () => {});
    await reviewVideoAudio(result, connection, signal, () => {}); assert.equal(starts.length, 2);
    const controller = new AbortController(); controller.abort(); await assert.rejects(reviewVideoAudio(clip(), connection, controller.signal, () => {}), { name: 'AbortError' });
  } finally { globalThis.fetch = original; }
});

test('a partial audio failure labels incomplete coverage and preserves successful intervals', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => ++calls === 1 ? Response.json({ model: 'gpt-audio-1.5', notes: 'First minute only.' }) : new Response('', { status: 429 });
  try {
    const result = await reviewVideoAudio(clip(61), { provider: 'openai', apiKey: 'test' }, new AbortController().signal, () => {});
    assert.equal(result.audio?.listeningFailed, true); assert.equal(result.audio?.listening?.segments.length, 1); assert.equal(result.audio?.listening?.segments[0].end, 60);
  } finally { globalThis.fetch = original; }
});

test('only bounded audio observations reach chat, never samples/files/keys; history excludes all audio evidence', () => {
  const video = clip(); video.audio!.listening = { provider: 'gemini', model: 'gemini-3.8-flash', segments: [{ start: 0, end: 2, notes: 'A slight echo is audible.' }] };
  const sent = cleanVideo(videoForRequest(video));
  assert.ok(!('audioSamples' in sent)); assert.ok(!('file' in sent)); assert.ok(!('previewUrl' in sent));
  const context = JSON.stringify(chatCompletionMessages([{ role: 'user', content: 'Review', video: sent }]));
  assert.ok(context.includes('A slight echo is audible.')); assert.ok(context.includes('separate audio-capable model')); assert.ok(!context.includes('input_audio'));
  assert.match(videoEvidence(sent), /Unlisted intervals were not assessed/);
  const saved = JSON.stringify(savedMessages([{ role: 'user', content: 'Review', video }]));
  for (const forbidden of ['slight echo', 'audioSamples', 'rmsDb', 'blob:']) assert.ok(!saved.includes(forbidden));
  for (const bad of [{ ...video.audio, speech: 'certain' }, { ...video.audio, metrics: { ...video.audio!.metrics, nearClipPercent: 101 } }, { ...video.audio, listening: { ...video.audio!.listening, segments: [{ start: 0, end: 3, notes: 'x'.repeat(6001) }] } }]) assert.throws(() => cleanAudioEvidence(bad, 2));
});
