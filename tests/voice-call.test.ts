import test from 'node:test';
import assert from 'node:assert/strict';
import { MentorCall, type CallState } from '../src/lib/voice-call';
import { getFounder } from '../src/lib/founders';
import type { HistoryMessage } from '../src/lib/chat-history';

function environment(delayedMic = false) {
  const names = ['window', 'document', 'navigator', 'AudioContext', 'Worker'] as const;
  const descriptors = names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const state = { stopped: 0, destroyed: 0, closed: 0, terminated: 0, sourceStops: 0, starts: 0 };
  const track = { enabled: true, stop() { state.stopped++; }, addEventListener() {} };
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  let release = () => {};
  const microphone = delayedMic ? new Promise(resolve => { release = () => resolve(stream); }) : Promise.resolve(stream);
  const windowMock = Object.assign(new EventTarget(), { ort: {}, vad: { MicVAD: { new: async () => ({ start: async () => {}, pause: async () => {}, destroy: async () => { state.destroyed++; }, setOptions() {} }) } } });
  class Audio {
    private startTime = Date.now();
    get currentTime() { return (Date.now() - this.startTime) / 1000; }
    destination = {};
    resume() { return Promise.resolve(); }
    close() { state.closed++; return Promise.resolve(); }
    createBuffer(_channels: number, length: number, rate: number) { return { duration: length / rate, copyToChannel() {} }; }
    createBufferSource() { return { buffer: null, connect() {}, disconnect() {}, start() { state.starts++; }, stop() { state.sourceStops++; }, onended: null }; }
  }
  class WorkerMock {
    onmessage?: (event: { data: object }) => void;
    postMessage(data: { type: string; id: number }) { queueMicrotask(() => this.onmessage?.({ data: data.type === 'init' ? { type: 'ready' } : { type: 'transcript', id: data.id, text: 'A spoken question.' } })); }
    terminate() { state.terminated++; }
  }
  const values = { window: windowMock, document: Object.assign(new EventTarget(), { hidden: false }), navigator: { mediaDevices: { getUserMedia: () => microphone } }, AudioContext: Audio, Worker: WorkerMock };
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, value: values[name] });
  return { state, track, release, restore() { for (const [name, descriptor] of descriptors) { if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name); } } };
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
    assert.equal(status, 'ended'); assert.equal(env.state.stopped, 1); assert.equal(env.state.destroyed, 1); assert.equal(env.state.closed, 1); assert.equal(env.state.terminated, 1);
  } finally { env.restore(); }
});

test('a late microphone permission result cannot reopen an ended call', async () => {
  const env = environment(true);
  try { const session = call(); const start = session.start(); session.stop(); env.release(); await start; assert.equal(env.state.stopped, 1); assert.equal(env.state.closed, 1); }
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
