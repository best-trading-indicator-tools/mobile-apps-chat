import test from 'node:test';
import assert from 'node:assert/strict';
import { decode } from '@msgpack/msgpack';
import { encodeVoiceWav, validateVoiceWav, speechChunks, spokenText } from '../src/lib/voice';
import { PCMDecoder } from '../src/lib/voice-audio';
import { POST as connect } from '../src/app/api/voice/connect/route';
import { POST as model } from '../src/app/api/voice/model/route';
import { POST as clone } from '../src/app/api/voice/clone/route';
import { POST as speak } from '../src/app/api/voice/speak/route';
import { getSettings, writeSettings } from '../src/components/settings-store';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { replyStyle } from '../src/lib/reply-style';
import { WEBSITE_VISUAL_FORMAT } from '../src/lib/reply-visuals';

const key = 'synthetic-fish-test-key';
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const request = (body: unknown, extra: Record<string, string> = {}) => new Request('https://gimmethesauce.com/api/voice/speak', { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify(body) });
const sample = () => encodeVoiceWav(Float32Array.from({ length: 160_000 }, (_, i) => Math.sin(i / 20) * 0.2));

test('voice endpoints reject cross-site calls and never use an owner key', async () => {
  const original = globalThis.fetch, owner = process.env.FISH_API_KEY;
  process.env.FISH_API_KEY = 'must-not-be-used'; let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('Unexpected fetch'); };
  try {
    for (const handler of [connect, model, clone, speak]) {
      const foreign = await handler(request({}, { origin: 'https://unrelated.invalid' })); assert.equal(foreign.status, 403);
      const absent = await handler(new Request('https://gimmethesauce.com/api/voice/connect', { method: 'POST' })); assert.equal(absent.status, 401);
      assert.equal(absent.headers.get('cache-control'), 'no-store');
    }
    assert.equal(calls, 0);
  } finally { globalThis.fetch = original; if (owner === undefined) delete process.env.FISH_API_KEY; else process.env.FISH_API_KEY = owner; }
});

test('Fish free-model synthesis pins the endpoint, carries only a header key, and returns streamed PCM', async () => {
  const original = globalThis.fetch; let sent = 0, cancelled = false;
  globalThis.fetch = async (url, init) => {
    sent++; assert.equal(String(url), 'https://api.fish.audio/v1/tts'); assert.equal(init?.redirect, 'error'); assert.equal(init?.cache, 'no-store');
    const h = new Headers(init?.headers); assert.equal(h.get('authorization'), `Bearer ${key}`); assert.equal(h.get('model'), 's2.1-pro-free');
    assert.ok(!String(init?.body).includes(key)); const body = JSON.parse(String(init?.body));
    assert.equal(body.reference_id, 'voice123'); assert.equal(body.sample_rate, 24000); assert.equal(body.format, 'pcm');
    return new Response(new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array([1, 2, 3, 4])); }, cancel() { cancelled = true; } }));
  };
  try {
    const response = await speak(request({ voice: { id: 'voice123' }, model: 's2.1-pro-free', text: 'A short answer.' }));
    assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
    const reader = response.body!.getReader(); assert.deepEqual((await reader.read()).value, new Uint8Array([1, 2, 3, 4])); await reader.cancel(); assert.ok(cancelled); assert.equal(sent, 1);
  } finally { globalThis.fetch = original; }
});

test('speech requests carry the chosen voice speed and refuse speeds Fish does not support', async () => {
  const original = globalThis.fetch; const bodies: Record<string, unknown>[] = [];
  globalThis.fetch = async (_url, init) => { bodies.push(JSON.parse(String(init?.body))); return new Response(new Uint8Array([0, 0])); };
  try {
    assert.equal((await speak(request({ voice: { id: 'voice123' }, model: 's2.1-pro-free', text: 'Slower please.', speed: 0.75 }))).status, 200);
    assert.equal((await speak(request({ voice: { id: 'voice123' }, model: 's2.1-pro-free', text: 'Normal pace.', speed: 1 }))).status, 200);
    assert.deepEqual(bodies[0].prosody, { speed: 0.75 }); assert.equal(bodies[1].prosody, undefined);
    for (const speed of [0.4, 2.5, 'fast']) assert.equal((await speak(request({ voice: { id: 'voice123' }, model: 's2.1-pro-free', text: 'Hi.', speed }))).status, 400);
    assert.equal(bodies.length, 2);
  } finally { globalThis.fetch = original; }
});

test('instant cloning sends actual reference bytes via MessagePack, without creating a model', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async (url, init) => {
    calls++; assert.equal(String(url), 'https://api.fish.audio/v1/tts');
    assert.equal(new Headers(init?.headers).get('content-type'), 'application/msgpack');
    const body = decode(init!.body as Uint8Array) as { text: string; references: { audio: Uint8Array; text: string }[] };
    assert.equal(body.text, 'Hello there.'); assert.equal(validateVoiceWav(body.references[0].audio), 10); assert.equal(body.references[0].text, 'Words from my source clip.');
    return new Response(new Uint8Array([0, 0]));
  };
  try {
    const response = await speak(request({ model: 's2.1-pro-free', text: 'Hello there.', voice: { id: 'local-sample', kind: 'sample', audio: Buffer.from(sample()).toString('base64'), transcript: 'Words from my source clip.' } }));
    assert.equal(response.status, 200); assert.equal(calls, 1);
  } finally { globalThis.fetch = original; }
});

test('a French turn sends Marc’s French recording, an English turn keeps his English one', async () => {
  const original = globalThis.fetch, sent: string[] = [];
  globalThis.fetch = async (_url, init) => {
    sent.push((decode(init!.body as Uint8Array) as { references: { text: string }[] }).references[0].text);
    return new Response(new Uint8Array([0, 0]));
  };
  try {
    const marc = { id: 'marc-louvion', title: 'Marc', kind: 'prepared' };
    assert.equal((await speak(request({ model: 's2.1-pro-free', text: 'Salut.', voice: { ...marc, language: 'fr' } }))).status, 200);
    assert.equal((await speak(request({ model: 's2.1-pro-free', text: 'Hello.', voice: marc }))).status, 200);
    assert.match(sent[0], /Tinder pour les sportifs/); assert.match(sent[1], /YouTuber/);
    assert.equal((await speak(request({ model: 's2.1-pro-free', text: 'Hola.', voice: { ...marc, language: 'es' } }))).status, 400);
  } finally { globalThis.fetch = original; }
});

test('voice validation prevents model fallbacks, path traversal, oversized samples and raw error leaks', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => { calls++; return Response.json({ message: `Provider echoed ${key}` }, { status: 401 }); };
  try {
    const good = { voice: { id: 'voice123' }, model: 's2.1-pro-free', text: 'Hello there.' };
    for (const body of [{ ...good, model: 'unknown' }, { ...good, voice: { id: '../secret', kind: 'prepared' } }, { ...good, voice: { id: 'absent', kind: 'prepared' } }, { ...good, text: 'x'.repeat(1601) }, { ...good, voice: { id: 'bad', kind: 'sample', audio: 'YWJj', transcript: 'sample' } }]) assert.equal((await speak(request(body))).status, 400);
    assert.equal(calls, 0);
    const big = await speak(request({ padding: 'x'.repeat(1_500_001) })); assert.equal(big.status, 400);
    const response = await speak(request(good)); assert.equal(response.status, 401); assert.ok(!(await response.text()).includes(key)); assert.equal(calls, 1);
  } finally { globalThis.fetch = original; }
});

test('private cloning uploads only selected validated PCM and returns a pending ID without a duplicate retry', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    assert.equal(String(url), 'https://api.fish.audio/model');
    const body = init?.body as FormData; assert.equal(body.get('visibility'), 'private'); assert.equal(body.get('generate_sample'), 'false');
    assert.equal(validateVoiceWav(new Uint8Array(await (body.get('voices') as File).arrayBuffer())), 10);
    return Response.json({ _id: 'pending-voice', state: 'training' });
  };
  try {
    const form = new FormData(); form.set('slug', 'marc-louvion'); form.set('audio', new Blob([sample()]), 'sample.wav'); form.set('transcript', 'The exact words.');
    const response = await clone(new Request('https://gimmethesauce.com/api/voice/clone', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form }));
    assert.equal(response.status, 200); assert.deepEqual(await response.json(), { id: 'pending-voice', title: 'Marc Louvion · cloned voice', ready: false });
  } finally { globalThis.fetch = original; }
});

test('voice preferences keep keys out of saved preferences and uploaded audio out of storage', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), items = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (name: string) => items.get(name) ?? null, setItem: (name: string, value: string) => { items.set(name, value); }, removeItem: (name: string) => { items.delete(name); } } });
  try {
    writeSettings({ ...getSettings(), fishKey: key, fishModel: 's2.1-pro-free', mentorVoices: {
      'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' },
      'jack-friks': { id: 'clip', title: 'Jack', kind: 'sample', audio: 'PRIVATE_AUDIO', transcript: 'PRIVATE_TRANSCRIPT' },
    } });
    assert.equal(getSettings().fishKey, key); assert.equal(getSettings().mentorVoices?.['jack-friks'].audio, 'PRIVATE_AUDIO');
    const saved = items.get('sauce.settings.v1')!, credentials = items.get('sauce.credentials.v1')!;
    assert.ok(!saved.includes(key) && !saved.includes('PRIVATE_AUDIO') && !saved.includes('PRIVATE_TRANSCRIPT'));
    assert.equal(JSON.parse(credentials).fishKey, key); assert.ok(!credentials.includes('PRIVATE_AUDIO') && !credentials.includes('PRIVATE_TRANSCRIPT'));
    assert.equal(JSON.parse(saved).mentorVoices['marc-louvion'].kind, 'prepared'); assert.equal(JSON.parse(saved).mentorVoices['jack-friks'], undefined);
  } finally { if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor); else Reflect.deleteProperty(globalThis, 'localStorage'); }
});

test('PCM accepts network chunks split in the middle of a signed sample', () => {
  const decoder = new PCMDecoder(); assert.deepEqual([...decoder.decode(new Uint8Array([0]))], []);
  assert.deepEqual([...decoder.decode(new Uint8Array([128, 255, 127, 0]))], [-1, 32767 / 32768]);
  assert.deepEqual([...decoder.decode(new Uint8Array([0]))], [0]); assert.doesNotThrow(() => decoder.finish());
  decoder.decode(new Uint8Array([1])); assert.throws(() => decoder.finish(), /incomplete/);
});

test('sample validation rejects silence, malformed headers, short clips and wrong rates', () => {
  assert.equal(validateVoiceWav(sample()), 10);
  assert.throws(() => validateVoiceWav(encodeVoiceWav(new Float32Array(160_000))), /silent/);
  assert.throws(() => validateVoiceWav(encodeVoiceWav(new Float32Array(100))), /10–30/);
  const wrong = sample(); new DataView(wrong.buffer).setUint32(24, 48000, true); assert.throws(() => validateVoiceWav(wrong), /10–30/);
});

test('speech splitting preserves decimals and words, excludes hidden payloads and strips links', () => {
  const input = 'A useful first sentence includes the price of $3.99. Another sentence is still';
  const split = speechChunks(input); assert.deepEqual(split.chunks, ['A useful first sentence includes the price of $3.99.']); assert.equal(split.rest, 'Another sentence is still');
  assert.equal(spokenText('**Try this** [source](https://example.com) <followups>secret</followups>'), 'Try this');
  // Citations are shown in text but never read aloud; descriptive link text is kept.
  assert.equal(spokenText("Growth correlated with short-form ([source](https://x.com/a/status/1)). Next ([source](https://a.b/c), [source](https://d.e/f))."), 'Growth correlated with short-form. Next.');
  assert.equal(spokenText('Then [measure it](https://example.com/guide) honestly.'), 'Then measure it honestly.');
  assert.deepEqual(speechChunks('A short finish.', true).chunks, ['A short finish.']);
  assert.deepEqual(speechChunks('Commence par ton prix. La suite').chunks, ['Commence par ton prix.']);
});

test('speech keeps quoted questions inside their sentence and speaks mid-sentence punctuation as commas', () => {
  // A quoted "?" followed by a lowercase word is not a sentence end.
  const quoted = speechChunks('Show both: the recognizable "what did I just eat?" moment, and the breakdown on screen. That');
  assert.deepEqual(quoted.chunks, ['Show both, the recognizable what did I just eat moment, and the breakdown on screen.']);
  assert.equal(quoted.rest, 'That');
  assert.deepEqual(speechChunks('Show the recognizable "what did I just eat?"').chunks, []);
  assert.equal(spokenText('Yes—let’s pick one batch—time-pressed people (no medical promises).'), 'Yes, let’s pick one batch, time-pressed people, no medical promises.');
  assert.equal(spokenText('Ça coûte 10–20 € — pas plus ; rendez-vous à 10:30 : on verra.'), 'Ça coûte 10–20 €, pas plus, rendez-vous à 10:30, on verra.');
});

test('call prompts keep evidence and tone but exclude long written-reply and visual-renderer instructions', () => {
  const founder = getFounder('marc-louvion')!;
  const messages = [{ role: 'user' as const, content: "Salut Marc, comment je peux faire plus d’argent ?" }];
  const call = buildChatPrompt(founder, messages, 'roast', [founder.slug], null, false, undefined, 'voice');
  const written = buildChatPrompt(founder, messages, 'roast', [founder.slug], null);
  assert.ok(!call.persona.includes(replyStyle(founder.slug)));
  assert.ok(!call.persona.includes(WEBSITE_VISUAL_FORMAT));
  assert.ok(written.persona.includes(replyStyle(founder.slug)));
  assert.match(call.mode, /Selected tone: Roast/);
  assert.match(call.context, /at most 60 words per turn/);
  assert.match(call.context, /French input gets a French reply/);
  assert.match(call.persona, /never invent/i);
  assert.equal(call.effort, 'low');
});

test('generic voice uses a stable synthetic reference without a false founder identity', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const body = decode(new Uint8Array(init?.body as ArrayBuffer)) as { reference_id?: string; references: { audio: Uint8Array; text: string }[] };
    assert.equal(new Headers(init?.headers).get('model'), 's2.1-pro-free');
    assert.equal(body.reference_id, undefined); assert.equal(body.references.length, 1);
    assert.ok(body.references[0].audio); assert.match(body.references[0].text, /Let us start with the problem/);
    return new Response(new Uint8Array([0, 0]));
  };
  try { assert.equal((await speak(request({ model: 's2.1-pro-free', text: 'Hello there.', voice: { id: 'generic', kind: 'generic' } }))).status, 200); }
  finally { globalThis.fetch = original; }
});

test('generic spoken image requests use the previous topic in English and French and do not repeat shown examples', () => {
  const founder = getFounder('marc-louvion')!;
  const prior = [{ role: 'user' as const, content: 'What should Quizlet show a learner about to miss their daily streak?' },
    { role: 'assistant' as const, content: 'Give them a timely reminder.' }];
  for (const followup of ['Can you show me an example?', 'Montre-moi un exemple.']) {
    const messages = [...prior, { role: 'user' as const, content: followup }];
    const prompt = buildChatPrompt(founder, messages, 'normal', [], null, false, undefined, 'voice');
    assert.match(prompt.callVisuals[0]?.title, /Quizlet/);
    const shown = prompt.callVisuals[0];
    messages[1] = { role: 'assistant', content: `Here it is. ![${shown.title}](${shown.url})` };
    const next = buildChatPrompt(founder, messages, 'normal', [], null, false, undefined, 'voice');
    assert.ok(next.callVisuals.every(v => v.url !== shown.url));
  }
  const unrelated = buildChatPrompt(founder, [...prior, { role: 'user', content: 'Comment réparer une fermeture éclair ?' }], 'normal', [], null, false, undefined, 'voice');
  assert.deepEqual(unrelated.callVisuals, []);
});

test('unwrapped charts and hidden next questions remain out of voice output', async () => {
  const { chatReplyEvents } = await import('../src/lib/call-visual-stream');
  async function* answer() {
    yield 'Consider the two paths.\n';
    yield '| Path | Users |\n| --- | --- |\n| A | 12 |';
    yield '<followups>Which path is stronger?</followups>';
  }
  const events = await Array.fromAsync(chatReplyEvents(answer(), []));
  assert.deepEqual(events, [
    { type: 'call-display', markdown: '| Path | Users |\n| --- | --- |\n| A | 12 |' },
    { type: 'delta', text: 'Consider the two paths.' },
    { type: 'delta', text: '\n<followups>Which path is stronger?</followups>' },
  ]);
});
