import 'server-only';
import WebSocket from 'ws';
import { decode, encode } from '@msgpack/msgpack';
import { fishReference } from './fish-reference';
import { fishProsody, isFishModel, isVoiceSpeed } from './voice';

export const RELAY_MAX_BYTES = 1_500_000;
// Leave enough time to close Fish cleanly before the hosting function expires.
export const CALL_CONNECTION_SECONDS = 750;
type Socket = Pick<WebSocket, 'on' | 'send' | 'close' | 'readyState' | 'bufferedAmount'>;
type Dial = (url: string, options: WebSocket.ClientOptions) => WebSocket;
const pack = (data: unknown) => encode(data);

export function sameSocketOrigin(request: Request) {
  return request.headers.get('origin') === new URL(request.url).origin && !new URL(request.url).search;
}

/** A connection owns its upstream; credentials and audio exist only in memory. */
export function fishRelay(client: Socket, dial: Dial = (url, options) => new WebSocket(url, options)) {
  let upstream: WebSocket | undefined, mode: 'asr' | 'tts' | undefined;
  let initialized = false, ready = false, closed = false, textBytes = 0, audioBytes = 0;
  const send = (data: unknown) => { if (client.readyState === WebSocket.OPEN) client.send(pack(data)); };
  const close = () => {
    if (closed) return;
    closed = true; clearTimeout(deadline); clearTimeout(handshake); clearInterval(heartbeat);
    // Terminate promptly: stopping the browser must also stop session billing.
    upstream?.terminate(); client.close(1000);
  };
  const fail = (message: string) => { send({ type: 'relay_error', message }); close(); };
  let deadline = setTimeout(() => fail('This connection reached its time limit. Start another call to continue.'), CALL_CONNECTION_SECONDS * 1000);
  const handshake = setTimeout(() => fail('The voice connection timed out. Try again.'), 20_000);
  let lastActivity = Date.now();
  const heartbeat = setInterval(() => {
    if (Date.now() - lastActivity > 25_000) fail('The voice connection was lost. Start another call to reconnect.');
  }, 5000);
  client.on('close', close); client.on('error', close);
  client.on('message', async (raw, binary) => {
    if (closed) return;
    lastActivity = Date.now();
    try {
      if (!binary || !(raw instanceof Buffer) || raw.length > RELAY_MAX_BYTES) throw new Error();
      const message = decode(new Uint8Array(raw as Buffer)) as Record<string, unknown>;
      if (!message || typeof message !== 'object') throw new Error();
      if (!initialized) {
        initialized = true;
        if (message.type !== 'connect' || !['asr', 'tts'].includes(String(message.mode)) || typeof message.key !== 'string' || !message.key.trim() || message.key.length > 512 || /[\r\n]/.test(message.key)) throw new Error();
        mode = message.mode as 'asr' | 'tts';
        if (mode === 'tts') { clearTimeout(deadline); deadline = setTimeout(() => fail('Fish took too long to finish this reply. Try again.'), 90_000); }
        if (mode === 'tts' && (!isFishModel(message.model) || (message.speed !== undefined && !isVoiceSpeed(message.speed)))) throw new Error();
        if (mode === 'asr' && ![8000, 12000, 16000, 22050, 24000, 32000, 44100, 48000].includes(Number(message.sampleRate))) throw new Error();
        const reference = mode === 'tts' ? await fishReference(message.voice) : undefined;
        if (closed) return;
        upstream = dial(`wss://api.fish.audio/v1/${mode === 'asr' ? 'asr/realtime' : 'tts/live'}`, {
          headers: { Authorization: `Bearer ${message.key}`, model: mode === 'asr' ? 'transcribe-stream-1' : String(message.model) },
          handshakeTimeout: 12_000, maxPayload: RELAY_MAX_BYTES, followRedirects: false, perMessageDeflate: false,
        });
        delete message.key;
        upstream.on('open', () => {
          if (closed) { upstream?.terminate(); return; }
          if (mode === 'asr') {
            send({ type: 'billing_started' });
            upstream!.send(pack({ type: 'config', audio: { format: 'pcm_s16le', sample_rate: message.sampleRate, channels: 1 }, turn_detection: { mode: 'auto', eager: true }, results: { drafts: true, diarize: false, tag_audio_events: false } }));
          } else {
            upstream!.send(pack({ event: 'start', request: { text: '', ...reference, format: 'pcm', sample_rate: 24000, latency: 'balanced', normalize: true, chunk_length: 200, ...fishProsody(message.speed) } }));
            ready = true; clearTimeout(handshake); send({ type: 'ready' });
          }
        });
        upstream.on('message', (data, isBinary) => {
          if (closed) return;
          try {
            if (!isBinary || client.bufferedAmount > 2_000_000) throw new Error();
            const event = decode(new Uint8Array(data as Buffer)) as Record<string, unknown>;
            if (event.type === 'error' || (event.event === 'finish' && event.reason !== 'stop')) {
              fail('Fish could not finish this stream. Check your balance or try again.'); return;
            }
            if (event.type === 'session_started') { ready = true; clearTimeout(handshake); }
            if (event.event === 'audio') { audioBytes += (event.audio as Uint8Array)?.byteLength || 0; if (audioBytes > 12_000_000) throw new Error(); }
            client.send(data, { binary: true });
          } catch { fail('The voice stream could not be read. Start another call to reconnect.'); }
        });
        upstream.on('unexpected-response', (_request, response) => {
          response.resume();
          fail(response.statusCode === 402 ? 'Fast transcription needs Fish API credit. Add credit or choose Local (free).' : response.statusCode === 401 || response.statusCode === 403 ? 'Fish rejected this API key. Reconnect it in call setup.' : response.statusCode === 429 ? 'Fish has reached its connection limit. Try again shortly.' : 'Fish could not open this stream. Try again.');
        });
        upstream.on('error', () => fail('Fish could not be reached. Check your key and connection.'));
        upstream.on('close', () => close());
        return;
      }
      if (message.type === 'keepalive') return;
      if (!ready || upstream?.readyState !== WebSocket.OPEN || upstream.bufferedAmount > 512_000) throw new Error();
      if (mode === 'asr') {
        if (message.type === 'audio' && message.data instanceof Uint8Array && message.data.length <= 20_000) upstream.send(pack({ type: 'audio', data: message.data }));
        else if (message.type === 'agent_speaking' && typeof message.speaking === 'boolean') upstream.send(pack({ type: 'agent_speaking', speaking: message.speaking }));
        else throw new Error();
      } else if (message.event === 'text' && typeof message.text === 'string' && message.text.length <= 1600) {
        const bytes = new TextEncoder().encode(message.text).length; textBytes += bytes;
        if (textBytes > 12_000) throw new Error();
        upstream.send(pack({ event: 'text', text: message.text }));
        // Count submitted text, including audio the user later interrupts.
        send({ type: 'usage', bytes });
      } else if (message.event === 'flush' || message.event === 'stop') upstream.send(pack({ event: message.event }));
      else throw new Error();
    } catch { fail('Invalid voice stream settings. Reopen call setup and try again.'); }
  });
  return close;
}
