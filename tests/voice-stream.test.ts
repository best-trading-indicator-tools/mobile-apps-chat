import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { encode, decode } from '@msgpack/msgpack';
import WebSocket from 'ws';
import { fishRelay, sameSocketOrigin } from '../src/lib/fish-relay';

class Peer extends EventEmitter {
  readyState = WebSocket.OPEN;
  bufferedAmount = 0;
  sent: Record<string, unknown>[] = [];
  terminated = false;
  send(data: Uint8Array) { this.sent.push(decode(data) as Record<string, unknown>); }
  receive(data: object) { this.emit('message', Buffer.from(encode(data)), true); }
  close() { this.readyState = WebSocket.CLOSED as 1; this.emit('close'); }
  terminate() { this.terminated = true; this.close(); }
}
const tick = () => new Promise(resolve => setImmediate(resolve));
function fixture() {
  const client = new Peer(), fish = new Peer();
  const calls: { url: string; options: WebSocket.ClientOptions }[] = [];
  const close = fishRelay(client as unknown as WebSocket, (url, options) => { calls.push({ url, options }); return fish as unknown as WebSocket; });
  return { client, fish, calls, close };
}
test('WebSocket upgrade rejects cross-origin and credential-bearing query strings', () => {
  const request = (url: string, origin = 'https://gimmethesauce.com') => new Request(url, { headers: { origin } });
  assert.ok(sameSocketOrigin(request('https://gimmethesauce.com/api/voice/stream')));
  assert.ok(!sameSocketOrigin(request('https://gimmethesauce.com/api/voice/stream', 'https://evil.example')));
  assert.ok(!sameSocketOrigin(request('https://gimmethesauce.com/api/voice/stream?key=private')));
});
test('ASR relay uses only the fixed upstream, header auth and closes billing on disconnect', async () => {
  const f = fixture();
  try {
    f.client.receive({ type: 'connect', mode: 'asr', key: 'synthetic-private-key', sampleRate: 48000 });
    await tick(); assert.equal(f.calls[0].url, 'wss://api.fish.audio/v1/asr/realtime');
    assert.equal(f.calls[0].options.headers?.Authorization, 'Bearer synthetic-private-key');
    f.fish.emit('open');
    assert.equal(f.client.sent[0].type, 'billing_started'); assert.equal(f.fish.sent[0].type, 'config');
    f.fish.receive({ type: 'session_started' });
    f.client.receive({ type: 'audio', data: new Uint8Array(1920) });
    assert.equal(f.fish.sent[1].type, 'audio');
    assert.ok(!JSON.stringify(f.client.sent).includes('synthetic-private-key'));
    f.client.close(); assert.ok(f.fish.terminated);
  } finally { f.close(); }
});
test('TTS streams several text chunks through one explicitly free model connection', async () => {
  const f = fixture();
  try {
    f.client.receive({ type: 'connect', mode: 'tts', key: 'synthetic-key', model: 's2.1-pro-free', voice: { id: 'voice-id', kind: 'model' } });
    await tick(); f.fish.emit('open');
    assert.equal(f.calls.length, 1); assert.equal(f.calls[0].options.headers?.model, 's2.1-pro-free');
    assert.equal((f.fish.sent[0].request as Record<string, unknown>).reference_id, 'voice-id');
    f.client.receive({ event: 'text', text: 'Bonjour. ' }); f.client.receive({ event: 'flush' });
    f.client.receive({ event: 'text', text: 'Une deuxième phrase.' }); f.client.receive({ event: 'stop' });
    assert.deepEqual(f.fish.sent.map(e => e.event), ['start', 'text', 'flush', 'text', 'stop']);
    assert.equal(f.client.sent.filter(e => e.type === 'usage').length, 2);
    f.fish.receive({ event: 'audio', audio: new Uint8Array([1, 2]) });
    assert.equal(f.client.sent.at(-1)?.event, 'audio');
  } finally { f.close(); }
});
test('a chosen voice speed reaches Fish as prosody, and out-of-range speeds are refused', async () => {
  const f = fixture();
  try {
    f.client.receive({ type: 'connect', mode: 'tts', key: 'synthetic-key', model: 's2.1-pro-free', voice: { id: 'voice-id', kind: 'model' }, speed: 1.3 });
    await tick(); f.fish.emit('open');
    assert.deepEqual((f.fish.sent[0].request as Record<string, unknown>).prosody, { speed: 1.3 });
  } finally { f.close(); }
  const normal = fixture();
  try {
    normal.client.receive({ type: 'connect', mode: 'tts', key: 'synthetic-key', model: 's2.1-pro-free', voice: { id: 'voice-id', kind: 'model' } });
    await tick(); normal.fish.emit('open');
    assert.equal((normal.fish.sent[0].request as Record<string, unknown>).prosody, undefined);
  } finally { normal.close(); }
  for (const speed of [0.2, 3, '1.2']) {
    const bad = fixture();
    bad.client.receive({ type: 'connect', mode: 'tts', key: 'synthetic-key', model: 's2.1-pro-free', voice: { id: 'voice-id' }, speed });
    await tick(); assert.equal(bad.calls.length, 0); bad.close();
  }
});
test('invalid models cannot silently fall back to paid speech, and failures never echo upstream secrets', async () => {
  const bad = fixture();
  bad.client.receive({ type: 'connect', mode: 'tts', key: 'private', model: 'typo-free', voice: { id: 'voice-id' } });
  await tick(); assert.equal(bad.calls.length, 0); bad.close();
  const f = fixture();
  try {
    f.client.receive({ type: 'connect', mode: 'asr', key: 'private', sampleRate: 48000 }); await tick();
    f.fish.emit('unexpected-response', {}, { statusCode: 402, resume() {} });
    assert.match(String(f.client.sent[0].message), /Local \(free\)/); assert.ok(f.fish.terminated);
    assert.ok(!JSON.stringify(f.client.sent).includes('private'));
  } finally { f.close(); }
});
