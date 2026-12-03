import test from 'node:test';
import assert from 'node:assert/strict';
import { captionChars, isNonQuestion, MentorCall, type CallState, type SpokenReply } from '../src/lib/voice-call';
import { getFounder } from '../src/lib/founders';
import { savedMessages, type HistoryMessage } from '../src/lib/chat-history';
import { decode, encode } from '@msgpack/msgpack';
import { cleanListing, emptyAppProfile } from '../src/lib/app-profile';
import { POST as chatPost } from '../src/app/api/chat/route';

function environment(delayedMic = false, silentTtsVoices: string[] = []) {
  const names = ['window', 'document', 'navigator', 'AudioContext', 'AudioWorkletNode', 'WebSocket', 'Worker'] as const;
  const descriptors = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const state = { stopped: 0, destroyed: 0, closed: 0, terminated: 0, sourceStops: 0, starts: 0, suspends: 0 };
  const track = { enabled: true, stop() { state.stopped++; }, addEventListener() {} };
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  let release = () => {};
  const microphone = delayedMic ? new Promise(resolve => { release = () => resolve(stream); }) : Promise.resolve(stream);
  const windowMock = Object.assign(new EventTarget(), { location: { href: 'https://gimmethesauce.com/chat/marc-louvion' }, ort: {}, vad: { MicVAD: { new: async () => ({ start: async () => {}, pause: async () => {}, destroy: async () => { state.destroyed++; }, setOptions() {} }) } } });
  class Socket {
    static OPEN = 1;
    static instances: Socket[] = [];
    readyState = 1; bufferedAmount = 0;
    mode = ''; sent: Record<string, unknown>[] = [];
    onopen?: () => void; onmessage?: (event: { data: Uint8Array }) => void; onclose?: () => void;
    constructor() { Socket.instances.push(this); queueMicrotask(() => this.onopen?.()); }
    send(data: Uint8Array) {
      const event = decode(data) as Record<string, unknown>; this.sent.push(event);
      if (event.type === 'connect') { this.mode = String(event.mode); queueMicrotask(() => { if (this.mode === 'asr') this.receive({ type: 'billing_started' }); this.receive({ type: this.mode === 'asr' ? 'session_started' : 'ready' }); }); }
      if (event.event === 'text' && !silentTtsVoices.includes((this.sent[0].voice as { id: string }).id)) queueMicrotask(() => this.receive({ event: 'audio', audio: new Uint8Array(480) }));
      if (event.event === 'stop') queueMicrotask(() => this.receive({ event: 'finish', reason: 'stop' }));
    }
    receive(data: object) { this.onmessage?.({ data: encode(data) }); }
    close() { this.readyState = 3; this.onclose?.(); }
  }
  class Audio {
    private startTime = Date.now(); private frozenAt?: number; private pausedMs = 0;
    get currentTime() { return ((this.frozenAt ?? Date.now()) - this.startTime - this.pausedMs) / 1000; }
    suspend() { state.suspends++; this.frozenAt ??= Date.now(); return Promise.resolve(); }
    destination = {};
    sampleRate = 48000;
    audioWorklet = { addModule: async () => {} };
    createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
    resume() { if (this.frozenAt !== undefined) { this.pausedMs += Date.now() - this.frozenAt; this.frozenAt = undefined; } return Promise.resolve(); }
    close() { state.closed++; return Promise.resolve(); }
    createBuffer(_channels: number, length: number, rate: number) { return { duration: length / rate, copyToChannel() {} }; }
    createBufferSource() { return { buffer: null, connect() {}, disconnect() {}, start() { state.starts++; }, stop() { state.sourceStops++; }, onended: null }; }
  }
  class WorkerMock {
    onmessage?: (event: { data: object }) => void;
    postMessage(data: { type: string; id: number }) { queueMicrotask(() => this.onmessage?.({ data: data.type === 'init' ? { type: 'ready' } : { type: 'transcript', id: data.id, text: 'A spoken question.' } })); }
    terminate() { state.terminated++; }
  }
  class Worklet { port = { onmessage: null, close() {} }; connect() {} disconnect() {} }
  const values = { window: windowMock, document: Object.assign(new EventTarget(), { hidden: false }), navigator: { mediaDevices: { getUserMedia: () => microphone } }, AudioContext: Audio, AudioWorkletNode: Worklet, WebSocket: Socket, Worker: WorkerMock };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, value: values[name] });
  return { state, track, release, sockets: Socket.instances, restore() { for (const [name, descriptor] of descriptors) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name); } } };
}
function call(onState: (state: CallState) => void = () => {}, onMessages: (messages: HistoryMessage[]) => void = () => {}) {
  return new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } },
  }, onState, onMessages, onError: () => {}, onLevel: () => {}, onUsage: () => {} });
}

test('hanging up releases microphone, worker, VAD and audio context exactly once', async () => {
  const env = environment(); let status: CallState = 'connecting';
  try {
    const session = call(next => { status = next; }); await session.start(); assert.equal(status, 'listening');
    await session.setMuted(true); assert.equal(env.track.enabled, false); await session.setMuted(false); assert.equal(env.track.enabled, true);
    session.stop(); session.stop(); await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(status, 'ended'); assert.equal(env.state.stopped, 1); assert.equal(env.state.destroyed, 1); assert.equal(env.state.closed, 2); assert.equal(env.state.terminated, 1);
  } finally { env.restore(); }
});

test('a late microphone permission result cannot reopen an ended call', async () => {
  const env = environment(true);
  try { const session = call(); const start = session.start(); session.stop(); env.release(); await start; assert.equal(env.state.stopped, 1); assert.equal(env.state.closed, 2); }
  finally { env.restore(); }
});

test('interrupting streamed speech stops scheduled audio and preserves an interrupted chat turn', async () => {
  const env = environment(), original = globalThis.fetch; let history: HistoryMessage[] = [], session: MentorCall;
  globalThis.fetch = async input => {
    if (String(input) === '/api/chat') return new Response(JSON.stringify({ type: 'delta', text: 'Start by finding a small group of people who have the problem.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    if (String(input) === '/api/voice/speak') return new Response(new Uint8Array(240_000));
    throw new Error('Unexpected request');
  };
  try {
    session = call(status => { if (status === 'speaking') queueMicrotask(() => session.interrupt()); }, messages => { history = messages; });
    await session.start(); await session.send('How do I find customers?');
    assert.ok(env.state.starts > 0); assert.ok(env.state.sourceStops > 0); assert.equal(history[0].content, 'How do I find customers?'); assert.equal(history.at(-1)?.replyStatus, 'stopped');
    session.stop(); await new Promise(resolve => setTimeout(resolve, 0));
  } finally { globalThis.fetch = original; env.restore(); }
});

for (const fast of [false, true]) {
  test(`${fast ? 'streaming' : 'local'} call reports a truncated reply without speaking its trailing fragment and accepts the next question`, async () => {
    const env = environment(), original = globalThis.fetch;
    const sentence = 'Success is mostly staying alive long enough for one app to break out.';
    const message = 'The model reached its reply limit before finishing. Ask it to continue.';
    let requests = 0, status: CallState = 'connecting', history: HistoryMessage[] = [];
    const errors: string[] = [], speech: string[] = [];
    globalThis.fetch = async (input, init) => {
      if (String(input) === '/api/chat') {
        requests++;
        return new Response([
          { type: 'delta', text: requests === 1 ? `${sentence} S` : 'Start with a small problem you understand.' },
          requests === 1 ? { type: 'error', message } : { type: 'done' },
        ].map(event => JSON.stringify(event) + '\n').join(''));
      }
      if (String(input) === '/api/voice/speak') { speech.push(JSON.parse(String(init?.body)).text); return new Response(new Uint8Array(480)); }
      throw new Error('Unexpected request');
    };
    const session = new MentorCall({ founder: getFounder('adam-lyttle')!, mode: 'normal', history: [], settings: {
      provider: 'openai', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
      callTranscription: fast ? 'fish' : 'local',
    }, onState: next => { status = next; }, onMessages: next => { history = next; }, onError: error => errors.push(error), onLevel: () => {}, onUsage: () => {} });
    try {
      await session.start(); await session.send('How do I make an app successful?');
      assert.equal(requests, 1);
      assert.equal(status, 'listening');
      assert.equal(history.at(-1)?.replyStatus, 'error');
      assert.equal(history.at(-1)?.content, `${sentence} S`);
      assert.deepEqual(errors, [`Adam Lyttle: ${message}`]);
      const spoken = fast ? env.sockets.filter(s => s.mode === 'tts').flatMap(s => s.sent.filter(event => event.event === 'text').map(event => event.text)) : speech;
      assert.deepEqual(spoken, [sentence], 'The unfinished S must never be synthesized as a final phrase');
      await session.send('Please continue.');
      assert.equal(requests, 2); assert.equal(history.at(-1)?.replyStatus, 'complete'); assert.equal(status, 'listening');
    } finally { session.stop(); globalThis.fetch = original; env.restore(); }
  });
}

test('a covered or background tab keeps the call; only ten hidden minutes end it', async t => {
  const env = environment(); let status: CallState = 'connecting', error = '';
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } },
  }, onState: next => { status = next; }, onMessages: () => {}, onError: message => { error = message; }, onLevel: () => {}, onUsage: () => {} });
  const visibility = (hidden: boolean) => { (document as unknown as { hidden: boolean }).hidden = hidden; document.dispatchEvent(new Event('visibilitychange')); };
  try {
    await session.start(); assert.equal(status, 'listening');
    t.mock.timers.enable({ apis: ['setTimeout'] });
    visibility(true); t.mock.timers.tick(9 * 60_000); assert.equal(status, 'listening');
    visibility(false); t.mock.timers.tick(5 * 60_000); assert.equal(status, 'listening');
    visibility(true); t.mock.timers.tick(10 * 60_000);
    assert.equal(status, 'ended'); assert.match(error, /10 minutes in a background tab/); assert.equal(env.state.stopped, 1);
  } finally { t.mock.timers.reset(); session.stop(); env.restore(); }
});

test('captions receive the spoken text with its scheduled audio, and interruption freezes them', async () => {
  const env = environment(), original = globalThis.fetch;
  globalThis.fetch = async input => {
    if (String(input) === '/api/chat') return new Response(JSON.stringify({ type: 'delta', text: 'Start with **one** small test. Then [measure it](https://example.com/guide) honestly.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    if (String(input) === '/api/voice/speak') return new Response(new Uint8Array(4800));
    throw new Error('Unexpected request');
  };
  const replies: SpokenReply[] = [];
  let interruptNext = false;
  const session: MentorCall = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } },
  }, onState: next => { if (next === 'speaking' && interruptNext) queueMicrotask(() => session.interrupt()); }, onMessages: () => {}, onError: () => {}, onLevel: () => {}, onUsage: () => {},
  onSpoken: reply => replies.push(reply) });
  try {
    await session.start(); await session.send('What first?');
    const done = replies[0];
    assert.equal(done.index, 1);
    assert.equal(done.text, 'Start with one small test. Then measure it honestly.');
    assert.ok(done.complete && done.buffers.length === 2);
    assert.ok(done.buffers[1].start >= done.buffers[0].start + done.buffers[0].duration - 1e-9);
    interruptNext = true; await session.send('And then?');
    assert.equal(replies.length, 2); assert.ok(replies[1].stoppedAt !== undefined); assert.equal(replies[1].complete, false);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('pausing freezes the mentor mid-reply without ending the turn; cutting in clears the pause', async () => {
  const env = environment(), original = globalThis.fetch;
  globalThis.fetch = async input => {
    if (String(input) === '/api/chat') return new Response(JSON.stringify({ type: 'delta', text: 'Start with one small test today.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    if (String(input) === '/api/voice/speak') return new Response(new Uint8Array(14_400));
    throw new Error('Unexpected request');
  };
  const pauses: boolean[] = []; let history: HistoryMessage[] = [], speaking = false;
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } },
  }, onState: next => { if (next === 'speaking') speaking = true; }, onMessages: next => { history = next; }, onError: () => {}, onLevel: () => {}, onUsage: () => {}, onPaused: paused => pauses.push(paused) });
  const until = async (condition: () => boolean) => { for (let i = 0; i < 200; i++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); } assert.fail('Call did not reach the expected state'); };
  try {
    await session.start();
    let finished = false; const sending = session.send('What first?').then(() => { finished = true; });
    await until(() => speaking); await session.setPaused(true);
    const frozen = session.audioTime();
    await new Promise(resolve => setTimeout(resolve, 450));
    assert.equal(finished, false); assert.equal(session.audioTime(), frozen); assert.equal(history.at(-1)?.replyStatus, 'complete');
    await session.setPaused(false); await sending;
    assert.equal(finished, true); assert.equal(env.state.suspends, 1); assert.equal(env.state.sourceStops, 0);
    await session.setPaused(true); session.interrupt();
    assert.deepEqual(pauses, [true, false, true, false]);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('captions re-anchor on the pause after each sentence instead of drifting with an estimated rate', () => {
  // Two sentences; the voice is slower (8 chars/s) than the estimate (10). A short comma pause sits inside sentence one.
  const reply: SpokenReply = { index: 1, text: 'x'.repeat(50), complete: false, rate: 10, buffers: [{ start: 0, duration: 7 }],
    ends: [20, 50], pauses: [{ start: 1.4, end: 1.6 }, { start: 2.5, end: 3 }], firstSound: 0 };
  assert.equal(captionChars(reply, 1.25), 10);
  assert.equal(captionChars(reply, 2.7), 20);
  assert.equal(captionChars(reply, 3), 20);
  assert.equal(captionChars(reply, 4), 29);
  reply.complete = true; reply.lastSound = 6;
  assert.equal(captionChars(reply, 4.5), 35);
  assert.equal(captionChars(reply, 6.2), 50);
  reply.stoppedAt = 1;
  assert.equal(captionChars(reply, 5), 8);
});

test('pauses in the voice are detected while its audio is scheduled', async () => {
  const env = environment(), original = globalThis.fetch;
  const pcm = (seconds: number, loud: boolean) => { const view = new DataView(new ArrayBuffer(Math.round(seconds * 24000) * 2)); for (let i = 0; i < view.byteLength / 2; i++) view.setInt16(i * 2, loud ? (i % 2 ? 9000 : -9000) : 0, true); return new Uint8Array(view.buffer); };
  const audio = new Uint8Array([...pcm(0.1, false), ...pcm(0.5, true), ...pcm(0.4, false), ...pcm(0.5, true)]);
  globalThis.fetch = async input => {
    if (String(input) === '/api/chat') return new Response(JSON.stringify({ type: 'delta', text: 'Short one. Then go.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    if (String(input) === '/api/voice/speak') return new Response(audio);
    throw new Error('Unexpected request');
  };
  const replies: SpokenReply[] = []; let speaking = false;
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: { 'marc-louvion': { id: 'marc-louvion', title: 'Marc', kind: 'prepared' } },
  }, onState: next => { if (next === 'speaking') speaking = true; }, onMessages: () => {}, onError: () => {}, onLevel: () => {}, onUsage: () => {}, onSpoken: reply => replies.push(reply) });
  try {
    await session.start(); const sending = session.send('What first?');
    for (let i = 0; i < 200 && !speaking; i++) await new Promise(resolve => setTimeout(resolve, 5));
    const reply = replies[0];
    // Both short sentences arrive as one phrase, so one audio response holds the pause between them.
    assert.deepEqual(reply.ends, [10, 19]);
    assert.ok(Math.abs(reply.firstSound! - reply.buffers[0].start - 0.1) < 0.02);
    assert.equal(reply.pauses.length, 1);
    assert.ok(Math.abs(reply.pauses[0].end - reply.pauses[0].start - 0.4) < 0.02);
    session.interrupt(); await sending;
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('filler-only turns from silence or noise never reach the mentor', async () => {
  assert.ok(['Mm-hmm.', 'Hmm…', 'Uh, um.', 'Euh', 'mhm', 'Oh.'].every(isNonQuestion));
  assert.ok(!['Hmm, what about pricing?', 'Yes', 'OK', 'Non'].some(isNonQuestion));
  const env = environment(), original = globalThis.fetch; let requests = 0;
  globalThis.fetch = async url => {
    if (url === '/api/models') return Response.json({ searchAccess: Buffer.from(JSON.stringify({ expires: Date.now() + 86400000 })).toString('base64url') + '.test-signature' });
    assert.equal(url, '/api/chat'); requests++;
    return new Response(JSON.stringify({ type: 'delta', text: 'Start small.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
  };
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', callTranscription: 'fish',
    mentorVoices: { 'marc-louvion': { id: 'voice-id', title: 'Marc' } },
  }, onState: () => {}, onMessages: () => {}, onError: () => {}, onLevel: () => {}, onUsage: () => {} });
  try {
    await session.start(); const asr = env.sockets[0];
    asr.receive({ type: 'user_turn_taken', turn_index: 0 });
    asr.receive({ type: 'eager_end_of_turn', turn_index: 0, text: 'Mm-hmm.' });
    asr.receive({ type: 'committed', turn_index: 0, user_turn: true, text: 'Mm-hmm.' });
    await new Promise(resolve => setTimeout(resolve, 20)); assert.equal(requests, 0);
    asr.receive({ type: 'user_turn_taken', turn_index: 1 });
    asr.receive({ type: 'committed', turn_index: 1, user_turn: true, text: 'Hmm, what about pricing?' });
    await new Promise(resolve => setTimeout(resolve, 20)); assert.equal(requests, 1);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('short first sentence speaks before the LLM finishes and only one following phrase is prefetched', async () => {
  const env = environment(), original = globalThis.fetch;
  const encoder = new TextEncoder();
  let chat!: ReadableStreamDefaultController<Uint8Array>, firstAudio!: ReadableStreamDefaultController<Uint8Array>;
  const requests: { text: string; signal?: AbortSignal | null }[] = [];
  const event = (value: object) => encoder.encode(JSON.stringify(value) + '\n');
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/chat') return new Response(new ReadableStream({ start(controller) { chat = controller; controller.enqueue(event({ type: 'delta', text: 'Commence par ton prix. ' })); } }));
    if (String(input) === '/api/voice/speak') {
      requests.push({ text: JSON.parse(String(init?.body)).text, signal: init?.signal });
      if (requests.length === 1) return new Response(new ReadableStream({ start(controller) { firstAudio = controller; controller.enqueue(new Uint8Array(480)); } }));
      return new Response(new Uint8Array(480));
    }
    throw new Error('Unexpected request');
  };
  const until = async (condition: () => boolean) => { for (let i = 0; i < 100; i++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); } assert.fail('Call did not reach the expected state'); };
  let state: CallState = 'connecting'; const session = call(next => { state = next; });
  try {
    await session.start(); const sending = session.send('Comment gagner plus ?');
    await until(() => state === 'speaking');
    assert.equal(requests[0].text, 'Commence par ton prix.');
    chat.enqueue(event({ type: 'delta', text: 'Regarde ensuite ton activation. Puis mesure la conversion.' }));
    chat.enqueue(event({ type: 'done' })); chat.close();
    await until(() => requests.length === 2);
    await new Promise(resolve => setTimeout(resolve, 15)); assert.equal(requests.length, 2);
    firstAudio.close(); await sending;
    assert.equal(requests.length, 3); assert.equal(state, 'listening');
    assert.ok(requests.every(request => request.signal?.aborted));
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('live transcription ignores backchannels, deduplicates eager commits and cancels resumed turns', async () => {
  const env = environment(), original = globalThis.fetch;
  let history: HistoryMessage[] = [], state: CallState = 'connecting', draft = '', requests = 0;
  const billing: boolean[] = [], charges = new Map<string, unknown>();
  const pending: { controller: ReadableStreamDefaultController<Uint8Array>; signal?: AbortSignal | null }[] = [];
  globalThis.fetch = async (_input, init) => {
    requests++;
    return new Response(new ReadableStream({ start(controller) { pending.push({ controller, signal: init?.signal }); } }));
  };
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', webMode: 'off', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', callTranscription: 'fish',
    mentorVoices: { 'marc-louvion': { id: 'voice-id', title: 'Marc' } },
  }, onState: value => { state = value; }, onMessages: value => { history = value; }, onError: message => assert.fail(message), onLevel: () => {}, onUsage: () => {},
  onDraft: value => { draft = value; }, onAsrBilling: value => billing.push(value), onCost: (id, value) => charges.set(id, value) });
  const tick = () => new Promise(resolve => setTimeout(resolve, 10));
  try {
    await session.start(); const asr = env.sockets[0];
    assert.equal(env.state.terminated, 0); assert.equal(env.state.destroyed, 0); assert.deepEqual(billing, [true]);
    asr.receive({ type: 'speech_start', turn_index: 0 }); asr.receive({ type: 'draft', turn_index: 0, text: 'mm-hm' });
    asr.receive({ type: 'committed', turn_index: 0, user_turn: false, text: 'mm-hm' });
    assert.equal(requests, 0); assert.equal(draft, '');
    asr.receive({ type: 'user_turn_taken', turn_index: 1 });
    asr.receive({ type: 'draft', turn_index: 1, text: 'Comment trouver des clients ?' }); assert.equal(draft, 'Comment trouver des clients ?');
    asr.receive({ type: 'eager_end_of_turn', turn_index: 1, text: 'Comment trouver des clients ?' }); await tick();
    asr.receive({ type: 'committed', turn_index: 1, user_turn: true, text: 'Comment trouver des clients ?' }); await tick();
    assert.equal(requests, 1); assert.equal(history.filter(m => m.role === 'user').length, 1);
    asr.receive({ type: 'user_turn_taken', turn_index: 2 }); assert.ok(pending[0].signal?.aborted);
    asr.receive({ type: 'eager_end_of_turn', turn_index: 2, text: 'Et pour mon prix' }); await tick();
    asr.receive({ type: 'turn_resumed', turn_index: 2 }); assert.ok(pending[1].signal?.aborted);
    assert.equal(history.filter(m => m.role === 'user').length, 1); assert.equal(state, 'hearing');
    asr.receive({ type: 'eager_end_of_turn', turn_index: 2, text: 'Et pour mon prix, tu conseilles quoi ?' }); await tick();
    asr.receive({ type: 'committed', turn_index: 2, user_turn: true, text: 'Et pour mon prix, tu conseilles quoi ?' });
    assert.equal(requests, 3); assert.equal(charges.size, 3); // Canceled requests are not refunded by the UI.
    assert.equal(history.filter(m => m.role === 'user').length, 2);
    await session.setMuted(true); assert.equal(env.track.enabled, false);
    asr.receive({ type: 'committed', turn_index: 3, user_turn: true, text: 'Not sent while muted' }); assert.equal(requests, 3);
    session.stop(); assert.deepEqual(billing, [true, false]); assert.equal(asr.readyState, 3); assert.equal(env.state.closed, 2);
    await tick();
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('fast replies play before completion through one TTS socket and release it on hangup', async () => {
  const env = environment(), original = globalThis.fetch;
  let state: CallState = 'connecting', usage = 0;
  let output!: ReadableStreamDefaultController<Uint8Array>;
  const event = (data: object) => new TextEncoder().encode(JSON.stringify(data) + '\n');
  globalThis.fetch = async () => new Response(new ReadableStream({ start(controller) { output = controller; controller.enqueue(event({ type: 'delta', text: 'Commence par ton prix. ' })); } }));
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', webMode: 'off', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', callTranscription: 'fish',
    mentorVoices: { 'marc-louvion': { id: 'voice-id', title: 'Marc' } },
  }, onState: value => { state = value; }, onMessages: () => {}, onError: message => assert.fail(message), onLevel: () => {}, onUsage: bytes => { usage += bytes; } });
  const until = async (condition: () => boolean) => { for (let i = 0; i < 100; i++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); } assert.fail('Stream did not progress'); };
  try {
    await session.start(); const sending = session.send('Comment gagner plus ?');
    await until(() => state === 'speaking');
    output.enqueue(event({ type: 'delta', text: '\n\nMesure ensuite la conversion.' })); output.enqueue(event({ type: 'done' })); output.close();
    await sending;
    const speech = env.sockets.filter(socket => socket.mode === 'tts');
    assert.equal(speech.length, 1); assert.equal(speech[0].sent.filter(e => e.event === 'text').length, 2);
    assert.deepEqual(speech[0].sent.filter(e => e.event === 'text').map(e => e.text), ['Commence par ton prix.', '[pause] Mesure ensuite la conversion.']);
    assert.equal(usage, new TextEncoder().encode('Commence par ton prix.[pause] Mesure ensuite la conversion.').length);
    assert.equal(speech[0].readyState, 3); assert.equal(state, 'listening');
    session.stop(); assert.ok(env.sockets.every(socket => socket.readyState === 3));
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

function groupCall(callbacks: Partial<ConstructorParameters<typeof MentorCall>[0]> = {}, voices = ['marc-louvion', 'julia-pintar', 'david-park']) {
  return new MentorCall({ founder: getFounder('marc-louvion')!, participants: ['julia-pintar', 'david-park'].map(slug => getFounder(slug)!), mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic-chat-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish-key', hybridSearch: false,
    mentorVoices: Object.fromEntries(voices.map(id => [id, { id: `voice-${id}`, title: id }])),
  }, onState: () => {}, onMessages: () => {}, onError: message => assert.fail(message), onLevel: () => {}, onUsage: () => {}, ...callbacks });
}

for (const fast of [false, true]) {
  test(`${fast ? 'Fast' : 'Local'} whole-team calls complete through the real chat route and preserve context for follow-ups`, async () => {
    const env = environment(), original = globalThis.fetch;
    const team = ['marc-louvion', 'pieter-levels', 'jack-friks', 'julia-pintar', 'zach-yadegari'];
    const requests: { slug: string; messages: HistoryMessage[] }[] = [], statuses: number[] = [], httpVoices: string[] = [], errors: string[] = [];
    let history: HistoryMessage[] = [], providerCalls = 0, searches = 0;
    const lookup = { status: 'searched', provider: 'openai', checkedAt: '2026-11-07T08:00:00.000Z', summary: 'Interview early customers.', sources: [{ title: 'Customer research', url: 'https://example.com/research' }] };
    // Exercise client orchestration, server validation and the provider adapter together.
    // Only the external model, microphone and speech services are simulated.
    globalThis.fetch = async (input, init) => {
      if (String(input) === '/api/web-lookup') { searches++; return Response.json(lookup); }
      if (String(input) === '/api/chat') {
        requests.push(JSON.parse(String(init?.body)));
        const response = await chatPost(new Request('http://localhost/api/chat', init));
        statuses.push(response.status);
        return response;
      }
      if (String(input) === '/api/voice/speak') {
        httpVoices.push(JSON.parse(String(init?.body)).voice.id);
        return new Response(new Uint8Array(480));
      }
      assert.equal(new URL(String(input)).hostname, 'api.openai.com');
      assert.ok(String(init?.body).includes(lookup.sources[0].url));
      providerCalls++;
      return new Response([
        { type: 'response.output_text.delta', delta: 'Try one small experiment.' },
        { type: 'response.completed', response: { status: 'completed' } },
      ].map(event => `data: ${JSON.stringify(event)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } });
    };
    const session = groupCall({ participants: team.slice(1).map(slug => getFounder(slug)!),
      settings: { provider: 'openai', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish', callTranscription: fast ? 'fish' : 'local', hybridSearch: false },
      onMessages: next => { history = next; }, onError: error => errors.push(error),
    });
    try {
      await session.start(); session.setRecipient('team');
      await session.send('How should I find my first customers?');
      assert.deepEqual(statuses, team.map(() => 200));
      assert.deepEqual(errors, []);
      assert.deepEqual(requests.map(r => r.slug), team);
      assert.deepEqual(history.filter(m => m.role === 'assistant').map(m => m.replyStatus), team.map(() => 'complete'));
      assert.equal(searches, 1);
      const brief = [{ role: 'user', content: 'How should I find my first customers?', webLookup: lookup }];
      for (const request of requests.slice(0, -1)) assert.deepEqual(request.messages, brief);
      assert.deepEqual(requests[4].messages.slice(0, 1), brief);
      assert.deepEqual(requests[4].messages.slice(1).map(m => m.personaSlug), team.slice(0, -1));

      await session.send('And what should I try next?');
      assert.deepEqual(statuses, Array(10).fill(200));
      assert.equal(providerCalls, 10);
      assert.equal(searches, 2);
      assert.deepEqual(errors, []);
      assert.deepEqual(requests.slice(5).map(r => r.slug), team);
      for (const request of requests.slice(5, -1)) {
        assert.deepEqual(request.messages, requests[5].messages);
        assert.deepEqual(request.messages.filter(m => m.role === 'assistant').map(m => m.personaSlug), team);
        assert.equal(request.messages.at(-1)?.content, 'And what should I try next?');
      }
      assert.deepEqual(requests[9].messages.slice(0, -4), requests[5].messages);
      assert.deepEqual(requests[9].messages.slice(-4).map(m => m.personaSlug), team.slice(0, -1));
      assert.equal(history.length, 12);
      assert.ok(history.filter(m => m.role === 'assistant').every(m => m.replyStatus === 'complete'));
      const voices = fast ? env.sockets.filter(s => s.mode === 'tts').map(s => (s.sent[0].voice as { id: string }).id) : httpVoices;
      assert.deepEqual(voices, [...team, ...team]);
      assert.equal(env.sockets.filter(s => s.mode === 'asr').length, fast ? 1 : 0);
    } finally { session.stop(); globalThis.fetch = original; env.restore(); }
  });
}

test('an ongoing call can change app context and invite/remove mentors without another ASR connection', async () => {
  const env = environment(), original = globalThis.fetch;
  const requests: { slug: string; participants: string[]; messages: HistoryMessage[] }[] = [];
  let history: HistoryMessage[] = [];
  const first = { ...emptyAppProfile(), name: 'First app', notes: 'First app details' };
  const second = { ...emptyAppProfile(), name: 'Second app', notes: 'Second app details' };
  const revised = { ...second, notes: 'Revised goals for the second app', updatedAt: '2026-10-31T13:00:00.000Z' };
  globalThis.fetch = async (_input, init) => {
    requests.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify({ type: 'delta', text: 'Start with one small test.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
  };
  const session = groupCall({ participants: [], appProfile: first, onMessages: next => { history = next; }, settings: {
    provider: 'openai', webMode: 'off', keys: { openai: 'synthetic-key' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic-fish', callTranscription: 'fish',
  } });
  try {
    await session.start(); await session.send('What should I try?');
    await session.setMuted(true); assert.equal(env.track.enabled, false);
    session.setAppProfile(second); session.setParticipants([getFounder('julia-pintar')!]);
    await session.setMuted(false); assert.equal(env.track.enabled, true);
    await session.send('Julia, how would you launch?');
    session.setAppProfile(revised); await session.send('And for these goals?');
    session.setAppProfile(); session.setRecipient('julia-pintar'); session.setParticipants([]);
    await session.send('Now a general question.');
    assert.deepEqual(requests.map(r => r.slug), ['marc-louvion', 'julia-pintar', 'julia-pintar', 'marc-louvion']);
    assert.deepEqual(requests.map(r => r.participants), [['marc-louvion'], ['marc-louvion', 'julia-pintar'], ['marc-louvion', 'julia-pintar'], ['marc-louvion']]);
    assert.deepEqual(history.filter(m => m.role === 'user').map(m => m.appContext?.notes), [first.notes, second.notes, revised.notes, undefined]);
    assert.equal(requests[1].messages.findLast(m => m.role === 'user')?.appContext?.id, second.id);
    assert.match(requests[3].messages.findLast(m => m.role === 'user')!.content, /No saved app profile is selected/);
    assert.equal(env.sockets.filter(s => s.mode === 'asr').length, 1);
    const voices = env.sockets.filter(s => s.mode === 'tts').map(s => (s.sent[0].voice as { id: string }).id);
    assert.deepEqual(voices, ['marc-louvion', 'julia-pintar', 'julia-pintar', 'marc-louvion']);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('team and app edits do not change an already submitted round', async () => {
  const env = environment(), original = globalThis.fetch;
  const first = { ...emptyAppProfile(), name: 'Original app' }, second = { ...emptyAppProfile(), name: 'Next app' };
  const requests: { slug: string; participants: string[]; messages: HistoryMessage[] }[] = [];
  const session = groupCall({ appProfile: first });
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/chat') {
      requests.push(JSON.parse(String(init?.body)));
      if (requests.length === 1) { session.setAppProfile(second); session.setParticipants([]); }
      return new Response(JSON.stringify({ type: 'delta', text: 'Try one small experiment.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    }
    return new Response(new Uint8Array(480));
  };
  try {
    await session.start(); await session.send('Whole team, review my launch.');
    assert.equal(requests.length, 3);
    assert.ok(requests.every(r => r.participants.length === 3 && r.messages.findLast(m => m.role === 'user')?.appContext?.id === first.id));
    await session.send('Next question.');
    assert.deepEqual(requests[3].participants, ['marc-louvion']);
    assert.equal(requests[3].messages.findLast(m => m.role === 'user')?.appContext?.id, second.id);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('interruption during changed app preparation sends no stale context or mentor request', async () => {
  const env = environment(), original = globalThis.fetch;
  let history: HistoryMessage[] = [], requested = false, imageSignal: AbortSignal | undefined;
  const session = groupCall({ onMessages: next => { history = next; } });
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/app-profile/image') return new Promise((_resolve, reject) => {
      imageSignal = init?.signal as AbortSignal;
      imageSignal.addEventListener('abort', () => reject(imageSignal!.reason), { once: true });
    });
    requested = true; throw new Error('No provider call expected');
  };
  try {
    await session.start();
    const screenshot = 'https://is1-ssl.mzstatic.com/image.png';
    session.setAppProfile({ ...emptyAppProfile(), name: 'App with images', includeScreenshots: true, selectedScreenshots: [screenshot],
      listings: [cleanListing({ platform: 'apple', appId: '123456789', url: 'https://apps.apple.com/us/app/test/id123456789', country: 'us', name: 'App with images', fetchedAt: '2026-10-31T12:00:00.000Z', screenshots: [screenshot] })] });
    const sending = session.send('Review my ASO screenshots.');
    assert.ok(imageSignal);
    session.interrupt(); await sending;
    assert.equal(imageSignal.aborted, true); assert.equal(requested, false); assert.equal(history.length, 0);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('group calls route one reply by default, switch by name and serialize team voices with shared history', async () => {
  const env = environment(), original = globalThis.fetch;
  const requests: { slug: string; participants: string[]; messages: HistoryMessage[]; round?: { respondents: string[]; index: number } }[] = [], voices: string[] = [], costs: string[] = [], speakers: (string | null)[] = [];
  let history: HistoryMessage[] = [];
  globalThis.fetch = async (input, init) => {
    const body = JSON.parse(String(init?.body));
    if (String(input) === '/api/chat') {
      requests.push(body);
      return new Response(JSON.stringify({ type: 'delta', text: `A useful suggestion from ${body.slug}.` }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
    }
    if (String(input) === '/api/voice/speak') { voices.push(body.voice.id); return new Response(new Uint8Array(480)); }
    throw new Error('Unexpected request');
  };
  const session = groupCall({ onMessages: value => { history = value; }, onSpeaker: slug => speakers.push(slug), onCost: id => costs.push(id) });
  try {
    await session.start();
    await session.send('How do I launch?');
    assert.deepEqual(requests.map(r => r.slug), ['marc-louvion']);
    await session.send('Julia, what about creators?');
    await session.send('And my budget?');
    assert.deepEqual(requests.map(r => r.slug), ['marc-louvion', 'julia-pintar', 'julia-pintar']);
    session.setRecipient('team');
    await session.send('Give me a launch review.');
    assert.deepEqual(requests.slice(3).map(r => r.slug), ['marc-louvion', 'julia-pintar', 'david-park']);
    assert.deepEqual(voices.slice(3), ['voice-marc-louvion', 'voice-julia-pintar', 'voice-david-park']);
    assert.deepEqual(requests[4].messages, requests[3].messages);
    assert.deepEqual(requests[5].messages.slice(0, -2), requests[3].messages);
    assert.deepEqual(requests[5].messages.slice(-2).map(m => [m.role, m.personaSlug]), [
      ['assistant', 'marc-louvion'], ['assistant', 'julia-pintar'],
    ]);
    assert.deepEqual(requests[5].round, { respondents: ['marc-louvion', 'julia-pintar', 'david-park'], index: 2 });
    assert.ok(requests.every(r => r.participants.length === 3));
    assert.equal(history.filter(m => m.role === 'user').length, 4);
    assert.equal(new Set(costs).size, 6);
    assert.equal(speakers.at(-1), null);
    await session.send('Another team question.');
    assert.deepEqual(requests.slice(6).map(r => r.slug), ['marc-louvion', 'julia-pintar', 'david-park']);
    session.setRecipient('auto');
    await session.send('One follow-up.');
    assert.equal(requests.at(-1)?.slug, 'julia-pintar');
    assert.equal(requests.length, 10);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('interrupting a team round cancels later mentors and records only the interrupted speaker', async () => {
  const env = environment(), original = globalThis.fetch;
  const requested: string[] = []; let history: HistoryMessage[] = [];
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/chat') { requested.push(JSON.parse(String(init?.body)).slug); return new Response(JSON.stringify({ type: 'delta', text: 'Start by asking a few potential customers about their problem.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n'); }
    return new Response(new Uint8Array(240000));
  };
  const session = groupCall({ onMessages: next => { history = next; }, onState: next => { if (next === 'speaking') queueMicrotask(() => session.interrupt()); } });
  try {
    await session.start(); await session.send('Whole team, how should I launch?');
    assert.deepEqual(requested, ['marc-louvion']);
    assert.equal(history.length, 2); assert.equal(history.at(-1)?.replyStatus, 'stopped');
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

for (const fast of [false, true]) {
  test(`${fast ? 'Fast' : 'Local'} calls speak only the addressed mentors in name order and retain Whole team for the next question`, async () => {
    const env = environment(), original = globalThis.fetch;
    const slugs = ['alex-slater', 'marc-louvion', 'julia-pintar'];
    const requests: { slug: string; messages: HistoryMessage[] }[] = [], httpVoices: string[] = [];
    let interruptNext = false, history: HistoryMessage[] = [], consumed = 0;
    globalThis.fetch = async (input, init) => {
      const body = JSON.parse(String(init?.body));
      if (String(input) === '/api/chat') {
        requests.push(body);
        return new Response([{ type: 'delta', text: 'Try one small experiment.' }, { type: 'done' }].map(e => JSON.stringify(e) + '\n').join(''));
      }
      if (String(input) === '/api/voice/speak') { httpVoices.push(body.voice.id); return new Response(new Uint8Array(480)); }
      throw new Error('Unexpected request');
    };
    const session = groupCall({ founder: getFounder('alex-slater')!, participants: slugs.slice(1).map(slug => getFounder(slug)!),
      settings: { provider: 'openai', keys: { openai: 'test' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'test', callTranscription: fast ? 'fish' : 'local', hybridSearch: false },
      onMessages: next => { history = next; }, onRecipientUsed: () => consumed++,
      onState: state => { if (state === 'speaking' && interruptNext) { interruptNext = false; queueMicrotask(() => session.interrupt()); } },
    });
    try {
      await session.start(); session.setRecipient('team');
      await session.send('Hey Marc, what do you think of this?');
      assert.deepEqual(requests.map(r => r.slug), ['marc-louvion']);
      await session.send('Hey Marc and Alex, what do you think of this?');
      assert.deepEqual(requests.slice(1).map(r => r.slug), ['marc-louvion', 'alex-slater']);
      assert.deepEqual(requests[2].messages.slice(0, -1), requests[1].messages);
      assert.equal(requests[2].messages.at(-1)?.personaSlug, 'marc-louvion');
      const voices = fast ? env.sockets.filter(s => s.mode === 'tts').map(s => (s.sent[0].voice as { id: string }).id) : httpVoices;
      assert.deepEqual(voices, ['marc-louvion', 'marc-louvion', 'alex-slater']);
      await session.send('And what should I do next?');
      assert.deepEqual(requests.slice(3).map(r => r.slug), slugs);
      assert.equal(consumed, 0);
      interruptNext = true;
      await session.send('Hey Marc and Alex, what about pricing?');
      assert.deepEqual(requests.slice(6).map(r => r.slug), ['marc-louvion'], 'Interruption cancels the second named speaker');
      assert.equal(history.at(-1)?.replyStatus, 'stopped');
      assert.equal(history.at(-1)?.personaSlug, 'marc-louvion');
    } finally { session.stop(); globalThis.fetch = original; env.restore(); }
  });
}

test('Fast group calls share one ASR connection and open one correctly selected TTS stream per mentor', async () => {
  const env = environment(), original = globalThis.fetch;
  const slugs: string[] = [];
  globalThis.fetch = async (_input, init) => {
    slugs.push(JSON.parse(String(init?.body)).slug);
    return new Response(JSON.stringify({ type: 'delta', text: 'Talk to five potential customers before building more.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
  };
  const session = groupCall({ settings: { provider: 'openai', webMode: 'off', keys: { openai: 'test' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'test', callTranscription: 'fish', hybridSearch: false, mentorVoices: { 'david-park': { id: 'generic', title: 'Generic AI voice', kind: 'generic' } } } });
  try {
    await session.start(); await session.send('Everyone, what should I do next?');
    assert.deepEqual(slugs, ['marc-louvion', 'julia-pintar', 'david-park']);
    assert.equal(env.sockets.filter(socket => socket.mode === 'asr').length, 1);
    const speech = env.sockets.filter(socket => socket.mode === 'tts');
    assert.equal(speech.length, 3);
    assert.equal((speech[0].sent[0].voice as { id: string }).id, 'marc-louvion');
    assert.equal((speech[2].sent[0].voice as { kind: string }).kind, 'generic');
    assert.ok(speech.every(socket => socket.readyState === 3));
    session.stop(); assert.ok(env.sockets.every(socket => socket.readyState === 3));
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

for (const fast of [false, true]) {
  for (const failure of ['model', 'voice'] as const) {
    test(`${fast ? 'Fast' : 'Local'} team keeps later mentors and the selected mode after a ${failure} failure`, async () => {
      const env = environment(false, failure === 'voice' ? ['marc-louvion'] : []), original = globalThis.fetch;
      const requested: string[] = [], errors: string[] = [];
      let history: HistoryMessage[] = [], consumed = 0;
      globalThis.fetch = async (input, init) => {
        const body = JSON.parse(String(init?.body));
        if (String(input) === '/api/chat') {
          requested.push(body.slug);
          return new Response((failure === 'model' && body.slug === 'marc-louvion'
            ? [{ type: 'error', message: 'The model returned an empty reply.' }]
            : [{ type: 'delta', text: 'Try one small experiment.' }, { type: 'done' }]
          ).map(event => JSON.stringify(event) + '\n').join(''));
        }
        if (String(input) === '/api/voice/speak') return new Response(new Uint8Array(body.voice.id === 'marc-louvion' ? 0 : 480));
        throw new Error('Unexpected request');
      };
      const session = groupCall({
        settings: { provider: 'openai', keys: { openai: 'test' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'test', callTranscription: fast ? 'fish' : 'local', hybridSearch: false },
        onMessages: next => { history = next; }, onError: error => errors.push(error), onRecipientUsed: () => consumed++,
      });
      try {
        await session.start(); session.setRecipient('team');
        await session.send('Review this launch.');
        assert.deepEqual(requested, ['marc-louvion', 'julia-pintar', 'david-park']);
        assert.deepEqual(history.filter(m => m.role === 'assistant').map(m => m.replyStatus), ['error', 'complete', 'complete']);
        assert.equal(history[1].content, failure === 'model' ? '' : 'Try one small experiment.');
        assert.deepEqual(errors, [`Marc Louvion: ${failure === 'model' ? 'The model returned an empty reply.' : 'Fish Audio returned an empty voice stream.'}`]);
        if (fast && failure === 'model') assert.equal(env.sockets.filter(s => s.mode === 'tts').length, 2, 'No TTS connection for an empty model reply');
        session.interrupt();
        await session.send('And what next?');
        assert.deepEqual(requested.slice(3), ['marc-louvion', 'julia-pintar', 'david-park']);
        assert.equal(consumed, 0, 'Team selection is not consumed by a question or interruption');
        session.setRecipient('julia-pintar');
        await session.send('One question for you.');
        assert.equal(requested.length, 7); assert.equal(requested.at(-1), 'julia-pintar');
        await session.send('And a follow-up.');
        assert.equal(requested.length, 8); assert.equal(requested.at(-1), 'julia-pintar');
      } finally { session.stop(); globalThis.fetch = original; env.restore(); }
    });
  }
}

test('an eager transcript resumed by the speaker keeps whole-team selection for the replacement turn', async () => {
  const env = environment(), original = globalThis.fetch;
  const requested: string[] = [];
  let history: HistoryMessage[] = [];
  globalThis.fetch = async (_input, init) => {
    requested.push(JSON.parse(String(init?.body)).slug);
    if (requested.length === 1) return new Promise((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason), { once: true }));
    return new Response([{ type: 'delta', text: 'Test one idea.' }, { type: 'done' }].map(e => JSON.stringify(e) + '\n').join(''));
  };
  const session = groupCall({ settings: { provider: 'openai', webMode: 'off', keys: { openai: 'test' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'test', callTranscription: 'fish', hybridSearch: false }, onMessages: next => { history = next; } });
  try {
    await session.start(); session.setRecipient('team');
    const asr = env.sockets.find(s => s.mode === 'asr')!;
    asr.receive({ type: 'eager_end_of_turn', turn_index: 1, text: 'Review my launch.' });
    assert.equal(requested.length, 1);
    asr.receive({ type: 'turn_resumed', turn_index: 1 });
    asr.receive({ type: 'committed', turn_index: 1, user_turn: true, text: 'Review my launch and pricing.' });
    for (let i = 0; i < 200 && history.at(-1)?.personaSlug !== 'david-park'; i++) await new Promise(resolve => setTimeout(resolve, 5));
    assert.deepEqual(requested, ['marc-louvion', 'marc-louvion', 'julia-pintar', 'david-park']);
    assert.deepEqual(history.filter(m => m.role === 'user').map(m => m.content), ['Review my launch and pricing.']);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

const callImage = { id: 'call-picture', name: 'paywall.png', mediaType: 'image/png' as const, dataUrl: 'data:image/png;base64,aGVsbG8=' };
const acknowledgement = 'Ok, let me check what you sent now real quick.';

for (const fast of [false, true]) {
  test(`${fast ? 'live' : 'local'} call acknowledges an attachment once, shares it with the team and keeps it for spoken follow-ups`, async () => {
    const env = environment(), original = globalThis.fetch;
    const requests: { slug: string; messages: HistoryMessage[] }[] = [], speech: { text: string; voice: { id: string }; speed?: number }[] = [];
    let history: HistoryMessage[] = [], accepted = 0, usage = 0;
    const errors: string[] = [];
    globalThis.fetch = async (input, init) => {
      if (String(input) === '/api/chat') {
        requests.push(JSON.parse(String(init?.body)));
        return new Response(JSON.stringify({ type: 'delta', text: 'Make the headline easier to read.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
      }
      if (String(input) === '/api/voice/speak') { speech.push(JSON.parse(String(init?.body))); return new Response(new Uint8Array(480)); }
      throw new Error('Unexpected request');
    };
    const founder = getFounder('marc-louvion')!, guest = getFounder('alex-slater')!;
    assert.ok(guest);
    const session = new MentorCall({ founder, participants: [founder, guest], mode: 'normal', history: [], settings: {
      provider: 'openai', keys: { openai: 'synthetic' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic', hybridSearch: false,
      callTranscription: fast ? 'fish' : 'local', voiceSpeed: 1.25,
    }, onState: () => {}, onMessages: next => { history = next; }, onError: error => errors.push(error), onLevel: () => {}, onUsage: amount => { usage += amount; } });
    try {
      await session.start(); session.setRecipient('team');
      await session.sendWithAttachments('', { images: [callImage], video: null }, () => { accepted++; });
      assert.equal(accepted, 1); assert.equal(requests.length, 2); assert.deepEqual(errors, []);
      assert.deepEqual(requests.map(request => request.slug), [founder.slug, guest.slug]);
      for (const request of requests) { assert.deepEqual(request.messages[0].images, [callImage]); assert.equal(request.messages[0].content, 'Review these pictures.'); }
      assert.deepEqual(history[0].images, [callImage]);
      assert.equal(history.filter(message => message.content === acknowledgement).length, 0, 'The status line is not another model conversation turn');
      await session.send('What would you change first?');
      assert.equal(requests.length, 4); assert.deepEqual(requests[3].messages[0].images, [callImage]);
      const spoken = fast ? env.sockets.filter(socket => socket.mode === 'tts').flatMap(socket => socket.sent.filter(event => event.event === 'text').map(event => String(event.text))) : speech.map(item => item.text);
      assert.equal(spoken.filter(text => text === acknowledgement).length, 1);
      assert.equal(spoken[0], acknowledgement); assert.ok(usage >= new TextEncoder().encode(acknowledgement).length);
      if (!fast) { assert.equal(speech[0].voice.id, founder.slug); assert.equal(speech[0].speed, 1.25); }
    } finally { session.stop(); globalThis.fetch = original; env.restore(); }
  });
}

test('call video evidence reaches the mentor without local files, audio buffers or blob URLs', async () => {
  const env = environment(), original = globalThis.fetch;
  let request = '', history: HistoryMessage[] = [];
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/voice/speak') return new Response(new Uint8Array(480));
    if (String(input) === '/api/chat') { request = String(init?.body); return new Response(JSON.stringify({ type: 'done' }) + '\n'); }
    throw new Error('Unexpected request');
  };
  const session = call(() => {}, next => { history = next; });
  try {
    await session.start();
    await session.sendWithAttachments('Review the hook.', { images: [], video: {
      id: 'clip', name: 'demo.mp4', duration: 2, width: 1080, height: 1920, times: [0, 1.95], frames: [callImage],
      transcript: 'Try this app.', transcriptSource: 'provided', reviewType: 'ugc',
      previewUrl: 'blob:local-preview', file: new File(['private original'], 'demo.mp4'), audioSamples: new Float32Array([0.1]),
    } }, () => {});
    const body = JSON.parse(request); assert.equal(body.messages[0].video.transcript, 'Try this app.');
    assert.deepEqual(body.messages[0].video.frames, [callImage]); assert.equal(body.messages[0].video.reviewType, 'ugc');
    assert.doesNotMatch(request, /blob:|audioSamples|private original|previewUrl|"file"/);
    assert.equal(history[0].video?.previewUrl, 'blob:local-preview');
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('invalid call attachment counts are rejected before acknowledgement or a model request', async () => {
  const env = environment(), original = globalThis.fetch; let accepted = false, requested = false;
  globalThis.fetch = async () => { requested = true; throw new Error('Unexpected request'); };
  const errors: string[] = [];
  const session = new MentorCall({ founder: getFounder('marc-louvion')!, mode: 'normal', history: [], settings: {
    provider: 'openai', keys: { openai: 'synthetic' }, models: {}, model: { openai: 'gpt-6.1-sol' }, fishKey: 'synthetic',
  }, onState: () => {}, onMessages: () => {}, onError: error => errors.push(error), onLevel: () => {}, onUsage: () => {} });
  try {
    await session.start();
    await session.sendWithAttachments('', { images: Array.from({ length: 101 }, (_, index) => ({ ...callImage, id: String(index) })), video: null }, () => { accepted = true; });
    assert.equal(accepted, false); assert.equal(requested, false); assert.match(errors[0], /exceeds 100/);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

for (const end of [false, true]) {
  test(`${end ? 'hanging up' : 'cancelling'} during attachment acknowledgement keeps the unsent draft out of history and leaves the earlier reply intact`, async () => {
    const env = environment(), original = globalThis.fetch; let acknowledged = false, accepted = false, aborted = false;
    let history: HistoryMessage[] = [];
    globalThis.fetch = async (input, init) => {
      if (String(input) === '/api/chat') return new Response(JSON.stringify({ type: 'delta', text: 'Try a simpler headline.' }) + '\n' + JSON.stringify({ type: 'done' }) + '\n');
      if (String(input) === '/api/voice/speak') {
        if (JSON.parse(String(init?.body)).text !== acknowledgement) return new Response(new Uint8Array(480));
        acknowledged = true;
        return new Promise<Response>((_, reject) => { init?.signal?.addEventListener('abort', () => { aborted = true; reject(new DOMException('Cancelled', 'AbortError')); }, { once: true }); queueMicrotask(() => end ? session.stop() : session.interrupt()); });
      }
      throw new Error('Unexpected request');
    };
    const session = call(() => {}, next => { history = next; });
    try {
      await session.start(); await session.send('What first?');
      const previous = structuredClone(history);
      await session.sendWithAttachments('', { images: [callImage], video: null }, () => { accepted = true; });
      assert.equal(acknowledged, true); assert.equal(aborted, true); assert.equal(accepted, false); assert.deepEqual(history, previous);
    } finally { session.stop(); globalThis.fetch = original; env.restore(); }
  });
}

test('an unavailable spoken acknowledgement does not drop the attachment or block the review', async () => {
  const env = environment(), original = globalThis.fetch; let accepted = false, requests = 0;
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/voice/speak') return new Response('unavailable', { status: 503 });
    if (String(input) === '/api/chat') { requests++; assert.deepEqual(JSON.parse(String(init?.body)).messages[0].images, [callImage]); return new Response(JSON.stringify({ type: 'done' }) + '\n'); }
    throw new Error('Unexpected request');
  };
  const session = call();
  try { await session.start(); await session.sendWithAttachments('', { images: [callImage], video: null }, () => { accepted = true; }); assert.equal(accepted, true); assert.equal(requests, 1); }
  finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('a mentor selects a library example during speech, keeps its source in history, and can answer the next turn without an image', async () => {
  const env = environment(), original = globalThis.fetch;
  const speech: string[] = [], errors: string[] = [], requests: { messages: HistoryMessage[] }[] = [];
  let history: HistoryMessage[] = [];
  const session = groupCall({ participants: [], onMessages: next => { history = next; }, onError: error => errors.push(error) });
  const explanation = 'Look at the reminder Quizlet sends when a streak is at risk.';
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/chat') {
      requests.push(JSON.parse(String(init?.body)));
      return chatPost(new Request('http://localhost/api/chat', init));
    }
    if (String(input) === '/api/voice/speak') {
      speech.push(JSON.parse(String(init?.body)).text);
      return new Response(new Uint8Array(480));
    }
    assert.equal(new URL(String(input)).hostname, 'api.openai.com');
    const first = requests.length === 1;
    if (first) assert.match(String(init?.body), /Quizlet: streak celebration and at-risk reminders/);
    const deltas = first ? ['[', '[show:9]]', '[[sh', 'ow:1]', '] ', explanation, ' [[show:2]]'] : ['Give them one simple next action.'];
    return new Response([...deltas.map(delta => ({ type: 'response.output_text.delta', delta })),
      { type: 'response.completed', response: { status: 'completed' } }].map(e => 'data: ' + JSON.stringify(e) + '\n\n').join(''),
      { headers: { 'content-type': 'text/event-stream' } });
  };
  try {
    await session.start();
    await session.send('What should Quizlet show a learner about to miss their daily streak?');
    const reply = history[1];
    assert.equal(reply?.personaSlug, 'marc-louvion');
    assert.equal(reply?.replyStatus, 'complete');
    assert.equal(reply.content.trim(), explanation);
    assert.equal(reply.callVisual?.title, 'Quizlet: streak celebration and at-risk reminders');
    assert.match(reply.callVisual.sourceUrl, /^https:/);
    assert.deepEqual(savedMessages(history)[1].callVisual, reply.callVisual);
    assert.deepEqual(speech, [explanation]);
    await session.send('What should I say in the reminder?');
    assert.ok(requests[1].messages.some(m => m.role === 'assistant' && m.content.includes(reply.callVisual!.url)));
    assert.equal(history[3]?.callVisual, undefined);
    assert.equal(history[3]?.replyStatus, 'complete');
    assert.deepEqual(errors, []);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('retrying an earlier failed mentor reuses the original sources and speaks only the reviewed explanation', async () => {
  const env = environment(), original = globalThis.fetch;
  let history: HistoryMessage[] = [], searches = 0, aiCalls = 0;
  const spoken: string[] = [], requests: { slug: string; messages: HistoryMessage[] }[] = [];
  const url = 'https://example.com/pricing';
  const lookup = { provider: 'openai', status: 'searched', checkedAt: '2026-11-07T08:00:00.000Z', sources: [{ url, title: 'Publisher pricing' }], summary: 'The product offers a monthly plan.' };
  const table = '| Plan | Billing |\n| --- | --- |\n| Starter | Monthly |';
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/web-lookup') { searches++; return Response.json(lookup); }
    if (String(input) === '/api/chat') {
      requests.push(JSON.parse(String(init?.body)));
      if (requests.length === 1) return Response.json({ error: 'Provider unavailable' }, { status: 500 });
      return chatPost(new Request('http://localhost/api/chat', init));
    }
    if (String(input) === '/api/voice/speak') {
      spoken.push(JSON.parse(String(init?.body)).text); return new Response(new Uint8Array(480));
    }
    assert.equal(new URL(String(input)).hostname, 'api.openai.com');
    aiCalls++;
    const final = `The publisher lists a monthly plan. <display>${table}\n\n[Pricing](${url})</display><followups>What should I compare next?||How often is this updated?</followups>`;
    const text = String(init?.body).includes('FINAL ANSWER REVIEW') ? final : 'Marc Louvion recommends this plan.';
    return new Response([{ type: 'response.output_text.delta', delta: text }, { type: 'response.completed', response: { status: 'completed' } }]
      .map(e => 'data: ' + JSON.stringify(e) + '\n\n').join(''), { headers: { 'content-type': 'text/event-stream' } });
  };
  const session = groupCall({ participants: [], onMessages: next => { history = next; }, onError() {} });
  try {
    await session.start(); await session.send('Check the current plan.');
    assert.equal(history[1].replyStatus, 'error');
    await session.send('Is annual billing available?');
    const later = history.slice(2);
    await session.retry(1);
    assert.equal(searches, 2);
    assert.equal(aiCalls, 4);
    assert.deepEqual(requests.at(-1)?.messages, requests[0].messages);
    assert.equal(history.length, 4);
    assert.deepEqual(history.slice(2), later);
    assert.equal(history[1].replyStatus, 'complete');
    assert.match(history[1].content, /<followups>/);
    assert.equal(history[1].callDisplay, table + '\n\n[Pricing](' + url + ')');
    assert.equal(savedMessages(history)[1].callDisplay, history[1].callDisplay);
    assert.deepEqual(spoken, ['The publisher lists a monthly plan.', 'The publisher lists a monthly plan.']);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('interrupting a web lookup cannot attach stale sources or start a mentor reply', async () => {
  const env = environment(), original = globalThis.fetch;
  let history: HistoryMessage[] = [], replies = 0;
  let release!: () => void, entered!: () => void;
  const started = new Promise<void>(resolve => { entered = resolve; });
  globalThis.fetch = async input => {
    if (String(input) === '/api/web-lookup') {
      entered();
      await new Promise<void>(resolve => { release = resolve; });
      return Response.json({ status: 'searched', provider: 'openai', checkedAt: new Date().toISOString(),
        sources: [{ url: 'https://example.com/old', title: 'Earlier question' }], summary: 'Old result' });
    }
    replies++; throw new Error('Unexpected mentor or voice request');
  };
  const session = groupCall({ participants: [], onMessages: next => { history = next; } });
  try {
    await session.start();
    const pending = session.send('Look up the current plan.');
    await started; session.interrupt(); release(); await pending;
    assert.equal(replies, 0);
    assert.equal(history.length, 1); assert.equal(history[0].webLookup, undefined);
  } finally { session.stop(); globalThis.fetch = original; env.restore(); }
});

test('a rejected microphone constraint falls back to basic audio, while denied permission stops immediately', async () => {
  for (const name of ['OverconstrainedError', 'NotAllowedError']) {
    const env = environment(), configs: MediaStreamConstraints[] = [], errors: string[] = [], states: CallState[] = [];
    const standard = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (config = {}) => {
      configs.push(config);
      if (config.audio !== true || name === 'NotAllowedError') throw new DOMException('Invalid constraint', name);
      return standard(config);
    };
    const call = groupCall({ onError: value => errors.push(value), onState: state => states.push(state) });
    try {
      await call.start();
      if (name === 'OverconstrainedError') {
        assert.equal(configs.length,2); assert.deepEqual(configs[1],{audio:true});
        assert.equal(states.at(-1),'listening'); assert.deepEqual(errors,[]);
      } else {
        assert.equal(configs.length,1); assert.equal(states.at(-1),'ended'); assert.match(errors[0],/denied/);
      }
    } finally {call.stop(); env.restore();}
  }
});
