import { decode, encode } from '@msgpack/msgpack';
import type { FishModel, MentorVoice } from './voice';

export type FishStreamEvent = { type?: string; event?: string; text?: string; turn_index?: number; user_turn?: boolean; message?: string; audio?: Uint8Array; bytes?: number; reason?: string };

class FishSocket {
  readonly ready: Promise<void>;
  private socket: WebSocket;
  private stopped = false;
  private timeout: ReturnType<typeof setTimeout>;
  private heartbeat: ReturnType<typeof setInterval>;
  private rejectReady!: (error: Error) => void;
  constructor(config: object, private receive: (event: FishStreamEvent) => void, private failure: (error: Error) => void, private ended = () => {}) {
    const url = new URL('/api/voice/stream', window.location.href); url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    this.socket = new WebSocket(url); this.socket.binaryType = 'arraybuffer';
    this.ready = new Promise((resolve, reject) => {
      this.rejectReady = reject;
      this.socket.onopen = () => this.send({ type: 'connect', ...config });
      this.socket.onmessage = ({ data }) => {
        if (this.stopped) return;
        try {
          const event = decode(new Uint8Array(data)) as FishStreamEvent;
          if (event.type === 'relay_error') { this.fail(new Error(event.message || 'The voice connection failed.')); return; }
          if (event.type === 'ready' || event.type === 'session_started') { clearTimeout(this.timeout); resolve(); }
          this.receive(event);
        } catch { this.fail(new Error('The voice stream could not be read.')); }
      };
    });
    // A stream can fail before its caller starts waiting for readiness.
    void this.ready.catch(() => {});
    this.socket.onerror = () => this.fail(new Error('The voice stream could not connect. Try again, or select Local in call setup.'));
    this.socket.onclose = () => { if (!this.stopped) this.fail(new Error('The voice stream disconnected. Start another call to reconnect.')); };
    this.timeout = setTimeout(() => this.fail(new Error('Fish took too long to connect. Try again.')), 20_000);
    this.heartbeat = setInterval(() => { if (this.socket.readyState === WebSocket.OPEN) this.send({ type: 'keepalive' }); }, 10_000);
  }
  send(data: unknown) {
    if (this.stopped) return;
    if (this.socket.readyState !== WebSocket.OPEN || this.socket.bufferedAmount > 512_000) { this.fail(new Error('Your connection cannot keep up with the call. Try again.')); return; }
    this.socket.send(encode(data));
  }
  private fail(error: Error) { if (this.stopped) return; this.rejectReady(error); this.close(); this.failure(error); }
  close() {
    if (this.stopped) return;
    this.stopped = true; clearTimeout(this.timeout); clearInterval(this.heartbeat);
    this.rejectReady(new Error('Voice connection closed.')); this.socket.close(); this.ended();
  }
}

export class StreamingTranscriber {
  private socket?: FishSocket;
  private processor?: AudioWorkletNode;
  private source?: MediaStreamAudioSourceNode;
  private muted = false;
  private disposed = false;
  constructor(private key: string, private context: AudioContext, private onEvent: (event: FishStreamEvent) => void, private onError: (error: Error) => void, private onBilling: (active: boolean) => void, private onLevel: (level: number) => void) {}
  async start(stream: MediaStream) {
    await this.context.audioWorklet.addModule('/call-microphone-worklet.js');
    if (this.disposed) return;
    const socket = new FishSocket({ mode: 'asr', key: this.key, sampleRate: this.context.sampleRate }, event => {
      if (event.type === 'billing_started') this.onBilling(true);
      if (!this.muted) this.onEvent(event);
    }, this.onError, () => this.onBilling(false));
    this.socket = socket; await socket.ready;
    if (this.disposed) return;
    this.processor = new AudioWorkletNode(this.context, 'call-microphone');
    this.processor.port.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      if (this.disposed) return;
      const samples = new Int16Array(data);
      if (this.muted) samples.fill(0);
      socket.send({ type: 'audio', data: new Uint8Array(data) });
      const energy = samples.reduce((sum, sample) => sum + (sample / 32768) ** 2, 0);
      this.onLevel(Math.min(1, Math.sqrt(energy / samples.length) * 8));
    };
    this.source = this.context.createMediaStreamSource(stream);
    this.source.connect(this.processor); this.processor.connect(this.context.destination);
  }
  // Send silence while muted; this retains turn context. The UI discloses that connection time is billed.
  setMuted(muted: boolean) { this.muted = muted; }
  speaking(speaking: boolean) { this.socket?.send({ type: 'agent_speaking', speaking }); }
  dispose() {
    this.disposed = true; this.socket?.close(); this.key = '';
    if (this.processor) { this.processor.port.onmessage = null; this.processor.port.close(); this.processor.disconnect(); }
    this.source?.disconnect();
  }
}

/** One TTS connection per reply, with early flushes and a single continuous PCM stream. */
export class StreamingSpeaker {
  readonly response: Response;
  private socket: FishSocket;
  private output!: ReadableStreamDefaultController<Uint8Array>;
  private complete = false;
  private error?: Error;
  private abort: () => void;
  constructor(key: string, model: FishModel, voice: MentorVoice, speed: number, private signal: AbortSignal, private onUsage: (bytes: number) => void) {
    this.response = new Response(new ReadableStream<Uint8Array>({ start: controller => { this.output = controller; }, cancel: () => this.close() }));
    this.socket = new FishSocket({ mode: 'tts', key, model, voice, ...(speed !== 1 ? { speed } : {}) }, event => {
      if (event.event === 'audio' && event.audio instanceof Uint8Array) this.output.enqueue(event.audio);
      if (event.event === 'finish') { this.complete = true; this.output.close(); this.socket.close(); }
    }, error => { this.error = error; if (!this.complete) { this.complete = true; this.output.error(error); } });
    this.abort = () => this.close(); signal.addEventListener('abort', this.abort, { once: true });
    if (signal.aborted) this.close();
  }
  async text(text: string) { await this.socket.ready; this.signal.throwIfAborted(); if (this.error) throw this.error; this.onUsage(new TextEncoder().encode(text).length); this.socket.send({ event: 'text', text }); this.socket.send({ event: 'flush' }); }
  async finish() { await this.socket.ready; this.signal.throwIfAborted(); if (this.error) throw this.error; this.socket.send({ event: 'stop' }); }
  close() {
    this.signal.removeEventListener('abort', this.abort); this.socket?.close();
    if (!this.complete) { this.complete = true; this.output.error(new DOMException('Cancelled', 'AbortError')); }
  }
}
