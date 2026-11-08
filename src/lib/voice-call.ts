import type { MicVAD as MicVADType } from '@ricky0123/vad-web';
import type { Founder } from './founders';
import type { HistoryMessage } from './chat-history';
import type { ModeId } from './modes';
import type { Settings } from '@/components/settings-store';
import { activeConnection } from '@/components/settings-store';
import type { TeamRound } from './mentor-context';
import { prepareWebLookup } from './web-lookup-client';
import { searchConnection, webMode } from './web-lookup';
import { mentorRetryContext, runMentorRound } from './mentor-round';
import { LocalCallTranscriber, VoicePlayer } from './voice-audio';
import { StreamingTranscriber, StreamingSpeaker, type FishStreamEvent } from './voice-stream';
import { unknownCost, type CallReplyCost } from './voice-cost';
import { splitReply } from './chat-followups';
import { speechChunks } from './voice';
import { callVoiceFor, mentorVoiceFor } from './prepared-voices';
import { callRespondents, type CallRecipient } from './call-routing';
import { prepareAppContext } from './app-profile-media';
import type { AppProfile } from './app-profile';
import { connectionHasImages, imageConnectionError, type ImageAttachment } from './chat-types';
import { prepareChatImages } from './chat-images';
import { reviewVideoAudio } from './video-audio-review';
import { videoForRequest, type PreparedVideo } from './video-types';

export const ATTACHMENT_ACKNOWLEDGEMENT = 'Ok, let me check what you sent now real quick.';
export type CallAttachments = { images: ImageAttachment[]; video: PreparedVideo | null };
type AttachmentSubmission = CallAttachments & { onSent: () => void; onProgress?: (text: string) => void };

export type CallState = 'connecting' | 'listening' | 'hearing' | 'transcribing' | 'thinking' | 'synthesizing' | 'speaking' | 'ended';
export type CallTiming = { recognitionMs: number; replyMs: number; speechMs: number; totalMs: number };
/** The text sent to the voice and when its audio plays, so captions can follow the speech. */
export type SpokenReply = {
  index: number; text: string; complete: boolean; stoppedAt?: number; rate: number;
  buffers: { start: number; duration: number }[];
  /** Character offsets where each spoken sentence ends. */
  ends: number[];
  /** Quiet stretches heard between sounds, the anchors that keep captions on the right sentence. */
  pauses: { start: number; end: number }[];
  firstSound?: number; lastSound?: number;
};
const QUIET_RMS = 0.015, MIN_PAUSE_SECONDS = 0.22, FRAME_SECONDS = 0.01;

/**
 * How many characters of a reply have been spoken at audio time `now`. Each sentence is matched to the
 * longest pause near where its estimated duration ends, so captions re-anchor at every sentence instead of drifting.
 */
export function captionChars(reply: SpokenReply, now: number) {
  if (reply.firstSound === undefined || !reply.ends.length) return 0;
  const clock = Math.min(now, reply.stoppedAt ?? Infinity);
  let start = reply.firstSound, chars = 0, rate = reply.rate, cursor = 0;
  for (let i = 0; i < reply.ends.length; i++) {
    const length = reply.ends[i] - chars, expected = Math.max(0.3, length / rate), last = i === reply.ends.length - 1;
    while (cursor < reply.pauses.length && reply.pauses[cursor].start < start + expected * 0.6) cursor++;
    let pause: SpokenReply['pauses'][number] | undefined, pick = cursor;
    for (let j = cursor; j < reply.pauses.length && reply.pauses[j].start <= start + expected * 1.5; j++) {
      if (!pause || reply.pauses[j].end - reply.pauses[j].start > pause.end - pause.start) { pause = reply.pauses[j]; pick = j; }
    }
    const end = pause ? pause.start : last && reply.complete && reply.lastSound !== undefined ? reply.lastSound : start + expected;
    if (clock < end) return Math.min(reply.ends[i], chars + Math.round(length * Math.max(0, clock - start) / Math.max(0.2, end - start)));
    chars = reply.ends[i];
    if (pause) {
      // A matched sentence teaches this voice's real pace for the sentences after it.
      rate = rate * 0.5 + (length / Math.max(0.3, pause.start - start)) * 0.5;
      start = pause.end; cursor = pick + 1;
      if (clock < start) return chars;
    } else start = end;
  }
  return chars;
}
// Typical synthesized speech rate until a voice's first reply teaches the real one.
const DEFAULT_CHARS_PER_SECOND = 17;
// Measured rates per voice, so captions keep pace from the first reply of later calls.
const SPEECH_RATES_KEY = 'sauce.voice-rates.v1';
function loadSpeechRates() {
  try {
    const saved = JSON.parse(localStorage.getItem(SPEECH_RATES_KEY) || '{}');
    return new Map(Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === 'number' && entry[1] > 5 && entry[1] < 40).slice(-200));
  } catch { return new Map<string, number>(); }
}
/** Recognizers turn breathing, room noise and backchannels into "Mm-hmm." or "Euh"; none of these asks anything. */
export function isNonQuestion(text: string) {
  const words = text.toLowerCase().replace(/[^\p{L}\s-]/gu, ' ').replace(/-/g, '').split(/\s+/).filter(Boolean);
  return words.every(word => /^(?:m+h*m*|h+m+|u+h+|u+m+|uhhuh|a+h+|o+h+|e+r+m*|euh+|hein|bah|ben)$/.test(word));
}
// Whisper's well-known captions for silence.
const SILENCE_HALLUCINATION = /^\s*(?:\[(?:blank_audio|music|silence)\]|thanks? (?:you )?for watching[.!]*|sous-titres.*amara\.org.*|subtitles by .*)\s*$/i;

function saveSpeechRates(rates: Map<string, number>) {
  try { localStorage.setItem(SPEECH_RATES_KEY, JSON.stringify(Object.fromEntries([...rates].slice(-200)))); } catch { /* Captions fall back to the default rate. */ }
}
// A call hidden behind other windows keeps going; an abandoned background call does not.
const HIDDEN_CALL_LIMIT_MS = 10 * 60_000;
type VadModule = { MicVAD: typeof MicVADType };
let vadLoading: Promise<VadModule> | undefined;
function script(src: string) {
  return new Promise<void>((resolve, reject) => {
    const el = document.createElement('script'), timer = setTimeout(() => { el.remove(); reject(new Error('Speech tools took too long to load. Try again.')); }, 60_000);
    el.src = src; el.onload = () => { clearTimeout(timer); resolve(); }; el.onerror = () => { clearTimeout(timer); el.remove(); reject(new Error('Speech tools could not load. Check your connection.')); }; document.head.append(el);
  });
}
async function loadVad() {
  if (!vadLoading) vadLoading = (async () => {
    const host = window as unknown as { ort?: unknown; vad?: VadModule };
    if (!host.ort) await script('/speech/ort.wasm.min.js');
    if (!host.vad) await script('/speech/bundle.min.js');
    if (!host.vad) throw new Error('Voice detection is unavailable.');
    return host.vad;
  })().catch(error => { vadLoading = undefined; throw error; });
  return vadLoading;
}

type Options = {
  founder: Founder; participants?: Founder[]; mode: ModeId; settings: Settings; history: HistoryMessage[]; appProfile?: AppProfile;
  onState: (state: CallState, detail?: string) => void;
  onMessages: (messages: HistoryMessage[]) => void;
  onError: (message: string) => void;
  onLevel: (level: number) => void;
  onUsage: (bytes: number) => void;
  onDraft?: (text: string) => void;
  onAsrBilling?: (active: boolean) => void;
  onCost?: (id: string, cost: CallReplyCost) => void;
  onTiming?: (timing: CallTiming) => void;
  onSpeaker?: (slug: string | null) => void;
  onFocus?: (slug: string) => void;
  onRecipientUsed?: () => void;
  onSpoken?: (reply: SpokenReply) => void;
  onPaused?: (paused: boolean) => void;
  onAttachmentNotice?: (text: string) => void;
};

/** One session owns every microphone track, worker, request and playback source. */
export class MentorCall {
  private context: AudioContext;
  // Mentor speech plays on its own context so pausing it never stops the microphone.
  private output: AudioContext;
  private paused = false;
  private acknowledging = false;
  private people: Founder[];
  private focused: string;
  private recipient: CallRecipient = 'auto';
  private stream?: MediaStream;
  private vad?: MicVADType;
  private transcriber?: LocalCallTranscriber;
  private streaming?: StreamingTranscriber;
  private eager?: { turn: number; historyLength: number };
  private answered = new Set<number>();
  private userTurn?: number;
  private controller?: AbortController;
  private player?: VoicePlayer;
  private history: HistoryMessage[];
  private epoch = 0;
  private ended = false;
  private muted = false;
  private speechTimer?: ReturnType<typeof setTimeout>;
  private levelTime = 0;
  private status: CallState = 'connecting';
  private transcribing = false;
  private preparation = new AbortController();
  private preparedApp?: { profile: AppProfile; context: Awaited<ReturnType<typeof prepareAppContext>> };
  private spoken?: SpokenReply;
  private speechRates = loadSpeechRates();
  private hiddenTimer?: ReturnType<typeof setTimeout>;
  private onHide = () => {
    clearTimeout(this.hiddenTimer);
    if (document.hidden) this.hiddenTimer = setTimeout(() => {
      if (document.hidden && !this.ended) { this.options.onError('The call ended after 10 minutes in a background tab.'); this.stop(); }
    }, HIDDEN_CALL_LIMIT_MS);
  };
  constructor(private options: Options) {
    // Created directly from the Start call gesture to unlock browser audio playback.
    this.people = [options.founder, ...(options.participants || [])].filter((person, index, all) => all.findIndex(p => p.slug === person.slug) === index).slice(0, 8);
    this.focused = options.founder.slug;
    this.context = new AudioContext();
    void this.context.resume().catch(() => {});
    this.output = new AudioContext();
    void this.output.resume().catch(() => {});
    this.history = options.history.slice();
  }
  setRecipient(recipient: CallRecipient) { this.recipient = recipient; }
  audioTime() { return this.output.currentTime; }
  /** Freezes the mentor's voice where it is; resuming continues from the same word. */
  async setPaused(paused: boolean) {
    if (this.ended || paused === this.paused) return;
    this.paused = paused; this.options.onPaused?.(paused);
    await (paused ? this.output.suspend() : this.output.resume());
  }
  setAppProfile(profile?: AppProfile) { this.options.appProfile = profile; }
  /** Mode and voice speed apply from the next reply. */
  setMode(mode: ModeId) { this.options.mode = mode; }
  setSearchSettings(settings: Settings) {
    this.options.settings = { ...this.options.settings, device: settings.device, keys: settings.keys, model: settings.model, searchProvider: settings.searchProvider, webMode: settings.webMode };
  }
  setSpeed(speed: number) { this.options.settings = { ...this.options.settings, voiceSpeed: speed }; }
  setParticipants(participants: Founder[]) {
    this.people = [this.options.founder, ...participants].filter((person, index, all) => all.findIndex(p => p.slug === person.slug) === index).slice(0, 8);
    if (!this.people.some(person => person.slug === this.focused)) {
      this.focused = this.options.founder.slug; this.options.onFocus?.(this.focused);
    }
    if (this.recipient !== 'auto' && this.recipient !== 'team' && !this.people.some(person => person.slug === this.recipient)) {
      this.recipient = 'auto'; this.options.onRecipientUsed?.();
    }
  }
  private state(state: CallState, detail?: string) { if (!this.ended || state === 'ended') { this.status = state; this.options.onState(state, detail); } }
  private publish() { this.options.onMessages(this.history.slice()); }
  async start() {
    const fast = this.options.settings.callTranscription === 'fish';
    this.state('connecting', fast ? 'Connecting live speech recognition…' : 'Preparing the microphone and local speech model…');
    document.addEventListener('visibilitychange', this.onHide);
    window.addEventListener('pagehide', this.onHidePage);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Calls need microphone support and HTTPS. Try a current desktop browser.');
      if (!fast) this.transcriber = new LocalCallTranscriber(text => { if (this.status === 'connecting') this.state('connecting', text); });
      const microphone = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(stream => {
        if (this.ended) { stream.getTracks().forEach(t => t.stop()); throw new Error('Call ended.'); }
        this.stream = stream;
        stream.getAudioTracks().forEach(track => track.addEventListener('ended', () => { if (!this.ended) { this.options.onError('The microphone disconnected. Start another call to reconnect.'); this.stop(); } }));
        return stream;
      });
      const connection = activeConnection(this.options.settings);
      const profile = this.options.appProfile;
      const prepareApp = profile && connection
        ? prepareAppContext(profile, this.history, connection, this.preparation.signal).then(context => { this.preparedApp = { profile, context }; }) : Promise.resolve();
      if (fast) {
        await Promise.all([microphone, prepareApp]);
        if (this.ended) return;
        this.streaming = new StreamingTranscriber(this.options.settings.fishKey!, this.context,
          event => this.onLiveTranscript(event), error => { if (!this.ended) { this.options.onError(error.message); this.stop(); } },
          active => this.options.onAsrBilling?.(active), level => { if (!this.ended && Date.now() - this.levelTime > 80) { this.levelTime = Date.now(); this.options.onLevel(level); } });
        await this.streaming.start(this.stream!);
        if (!this.ended) this.state('listening');
        return;
      }
      const [, module] = await Promise.all([microphone, loadVad(), this.transcriber!.ready, prepareApp]);
      if (this.ended) return;
      const vad = await module.MicVAD.new({ model: 'v6', baseAssetPath: '/speech/', onnxWASMBasePath: '/speech/', audioContext: this.context, startOnLoad: false,
        getStream: async () => this.stream!, pauseStream: async () => {}, resumeStream: async () => this.stream!,
        ortConfig: ort => { ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.logLevel = 'error'; },
        redemptionMs: 900, minSpeechMs: 350, preSpeechPadMs: 350, positiveSpeechThreshold: 0.65, negativeSpeechThreshold: 0.35, submitUserSpeechOnPause: false,
        onSpeechRealStart: () => {
          if (this.ended || this.muted || this.transcribing) return;
          this.interrupt(); this.state('hearing'); clearTimeout(this.speechTimer);
          this.speechTimer = setTimeout(() => { void this.finishLongUtterance(); }, 40_000);
        },
        onSpeechEnd: audio => { clearTimeout(this.speechTimer); if (!this.ended && !this.muted && !this.transcribing) void this.hear(audio); },
        onVADMisfire: () => { if (this.status === 'hearing') this.state('listening'); },
        onFrameProcessed: (_probabilities, frame) => {
          if (this.ended || Date.now() - this.levelTime < 80) return; this.levelTime = Date.now();
          const rms = Math.sqrt(frame.reduce((sum, x) => sum + x * x, 0) / frame.length);
          this.options.onLevel(this.muted ? 0 : Math.min(1, rms * 8));
        },
      });
      if (this.ended) { await vad.destroy().catch(() => {}); return; }
      this.vad = vad; await vad.start();
      if (!this.ended) this.state('listening');
    } catch (error) {
      if (!this.ended) {
        this.options.onError(error instanceof DOMException && error.name === 'NotAllowedError' ? 'Microphone access was denied. Allow it in your browser’s site settings, then try again.' : error instanceof Error ? error.message : 'The call could not start.');
        this.stop();
      }
    }
  }
  private onLiveTranscript(event: FishStreamEvent) {
    if (this.ended || this.muted || !Number.isInteger(event.turn_index)) return;
    const turn = event.turn_index!;
    if (event.type === 'user_turn_taken') {
      this.userTurn = turn; this.interrupt(); this.state('hearing');
    } else if (event.type === 'draft' && this.userTurn === turn) {
      this.options.onDraft?.(event.text || '');
    } else if (event.type === 'turn_resumed' && this.eager?.turn === turn) {
      this.interrupt();
      // A speculative turn is replaced, not appended twice to saved memory.
      this.history.splice(this.eager.historyLength); this.publish();
      this.eager = undefined; this.answered.delete(turn); this.state('hearing');
    } else if ((event.type === 'eager_end_of_turn' || (event.type === 'committed' && event.user_turn)) && event.text?.trim() && !this.answered.has(turn)) {
      if (isNonQuestion(event.text)) { this.options.onDraft?.(''); if (this.status === 'hearing') this.state('listening'); return; }
      this.answered.add(turn); this.options.onDraft?.('');
      if (event.type === 'eager_end_of_turn') this.eager = { turn, historyLength: this.history.length };
      void this.send(event.text, 0, performance.now(), true);
    }
    if (event.type === 'committed') {
      if (this.eager?.turn === turn) this.eager = undefined;
      if (this.userTurn === turn) { this.userTurn = undefined; this.options.onDraft?.(''); }
    }
  }
  private onHidePage = () => this.stop();
  private async finishLongUtterance() {
    if (!this.vad || this.ended || this.muted) return;
    this.vad.setOptions({ submitUserSpeechOnPause: true });
    await this.vad.pause(); this.vad.setOptions({ submitUserSpeechOnPause: false });
    if (!this.ended && !this.muted) await this.vad.start();
  }
  async setMuted(muted: boolean) {
    if (this.ended || (!this.vad && !this.streaming)) return;
    this.muted = muted; clearTimeout(this.speechTimer);
    this.stream?.getTracks().forEach(track => { track.enabled = !muted; });
    if (this.streaming) { this.streaming.setMuted(muted); this.options.onDraft?.(''); this.options.onLevel(0); if (this.status === 'hearing') this.state('listening'); return; }
    if (muted) { if (this.status === 'hearing' || this.status === 'transcribing') { this.epoch++; this.transcribing = false; this.state('listening'); } await this.vad!.pause(); this.options.onLevel(0); }
    else await this.vad!.start();
  }
  interrupt() {
    if (this.spoken && this.spoken.stoppedAt === undefined) this.spoken.stoppedAt = this.output.currentTime;
    // Cutting in clears a pause so the next reply is heard.
    if (this.paused) { this.paused = false; this.options.onPaused?.(false); void this.output.resume().catch(() => {}); }
    this.streaming?.speaking(false);
    this.epoch++; this.controller?.abort(); this.player?.stop(); this.player = undefined;
    const index = this.spoken?.index ?? this.history.length - 1;
    const last = this.history[index];
    if (!this.acknowledging && last?.role === 'assistant' && (last.replyStatus === 'pending' || (last.replyStatus === 'complete' && (this.status === 'speaking' || this.status === 'synthesizing')))) {
      this.history[index] = { ...last, replyStatus: 'stopped' }; this.publish();
    }
    this.acknowledging = false; this.options.onAttachmentNotice?.('');
    this.options.onSpeaker?.(null);
    if (!this.ended) this.state('listening');
  }
  private async hear(audio: Float32Array) {
    this.interrupt(); const epoch = this.epoch;
    const turnStarted = performance.now();
    this.transcribing = true; this.state('transcribing');
    try {
      const text = (await this.transcriber!.transcribe(audio.slice(0, 45 * 16000))).trim();
      if (this.ended || this.muted || epoch !== this.epoch) return;
      if (!text || SILENCE_HALLUCINATION.test(text) || isNonQuestion(text)) { this.state('listening'); return; }
      await this.send(text, performance.now() - turnStarted, turnStarted);
    } catch (error) { if (!this.ended && epoch === this.epoch) { this.options.onError((error as Error).message); this.state('listening'); } }
    finally { if (epoch === this.epoch) this.transcribing = false; }
  }
  sendWithAttachments(text: string, attachments: CallAttachments, onSent: () => void, onProgress?: (text: string) => void) {
    return this.send(text, 0, performance.now(), false, { ...attachments, onSent, onProgress });
  }
  async send(text: string, recognitionMs = 0, turnStarted = performance.now(), fromLiveTranscript = false, submission?: AttachmentSubmission) {
    const hasMedia = !!(submission?.images.length || submission?.video);
    text = text.trim() || (hasMedia ? submission?.video ? 'Review this video.' : 'Review these pictures.' : '');
    if (!text || this.ended || text.length > 12000) return;
    if (!fromLiveTranscript) { this.eager = undefined; this.userTurn = undefined; this.options.onDraft?.(''); }
    this.interrupt(); const epoch = this.epoch;
    // Re-enable interruption as soon as recognition has completed.
    this.transcribing = false;
    const connection = activeConnection(this.options.settings);
    const profile = this.options.appProfile, participants = this.people.map(person => person.slug);
    const searchMode = webMode(this.options.settings.webMode), search = searchConnection(this.options.settings);
    const respondents = callRespondents(text, this.people, this.focused, this.recipient);
    // Whole-team mode is a call preference, not a one-question override.
    if (this.recipient !== 'team') { this.recipient = 'auto'; this.options.onRecipientUsed?.(); }
    if (!connection || !this.options.settings.fishKey) { this.options.onError('Reconnect your AI provider and Fish Audio.'); return; }
    if ((hasMedia || this.history.some(message => message.images?.length || message.video)) && !connectionHasImages(connection)) {
      this.options.onError(imageConnectionError(connection)); return;
    }
    const missing = this.people.filter(person => respondents.includes(person.slug) && !mentorVoiceFor(person.slug, this.options.settings.mentorVoices));
    if (missing.length) { this.options.onError(`Set up a voice for ${missing.map(person => person.name).join(', ')} before asking them to speak.`); return; }
    if (this.history.length + 1 + respondents.length > 40) { this.options.onError('This conversation is full. End this call and start a new chat.'); return; }
    const controller = new AbortController(); this.controller = controller;
    try {
      this.state('thinking');
      const user: HistoryMessage = { role: 'user', content: text };
      if (hasMedia && submission) {
        const images = await prepareChatImages(submission.images, { history: this.history, video: submission.video,
          reservedScreenshots: profile?.includeScreenshots ? profile.selectedScreenshots.length : 0,
          signal: controller.signal, onProgress: submission.onProgress });
        if (images.length) user.images = images;
      }
      controller.signal.throwIfAborted();
      // One short acknowledgement per upload, spoken by the first addressed mentor, without an LLM request.
      const acknowledgement = hasMedia ? this.acknowledgeAttachment(respondents[0], controller, epoch) : Promise.resolve();
      const prepare = async () => {
        if (submission?.video) {
          const video = await reviewVideoAudio(submission.video, connection, controller.signal, submission.onProgress || (() => {}));
          user.video = { ...videoForRequest(video), previewUrl: video.previewUrl, ...(video.audioPreviewUrl ? { audioPreviewUrl: video.audioPreviewUrl } : {}) };
        }
        // New uploads change the screenshot allowance, even when the selected product is unchanged.
        return !profile ? undefined : !hasMedia && this.preparedApp?.profile === profile ? this.preparedApp.context
          : await prepareAppContext(profile, [...this.history, user], connection, controller.signal);
      };
      const appContext = hasMedia ? (await Promise.all([prepare(), acknowledgement]))[0]
        : !profile ? undefined : this.preparedApp?.profile === profile ? this.preparedApp.context
          : await prepareAppContext(profile, this.history, connection, controller.signal);
      if (this.ended || epoch !== this.epoch || controller.signal.aborted) return;
      if (profile && appContext) this.preparedApp = { profile, context: appContext };
      this.history.push({ ...user, ...(appContext || {}) }); this.publish(); submission?.onSent();
      // Search once per question. Every addressed mentor and any single-speaker retry reuse this result.
      const userIndex = this.history.length - 1;
      if (searchMode !== 'off' && (!connection.device || (!connection.device.capabilities?.web && search))) {
        if (search) this.state('thinking', 'Checking web sources…');
        const webLookup = await prepareWebLookup(this.history, searchMode, search, controller.signal);
        if (this.ended || epoch !== this.epoch || controller.signal.aborted) return;
        this.history[userIndex] = { ...this.history[userIndex], webLookup };
        this.publish();
      }
      // Preserve the submitted brief. The last speaker can compare completed replies from this round.
      const roundHistory = this.history.slice();
      const completed: HistoryMessage[] = [];
      if (respondents.length === 1) { this.focused = respondents[0]; this.options.onFocus?.(this.focused); }
      for (const [index, slug] of respondents.entries()) {
        if (this.ended || epoch !== this.epoch || controller.signal.aborted) break;
        const finalRound = index > 0 && index === respondents.length - 1 ? { respondents, index } : undefined;
        const history = finalRound ? [...roundHistory, ...completed] : roundHistory;
        const reply = await this.reply(slug, history, participants, connection, controller, epoch, recognitionMs, turnStarted, finalRound);
        if (reply?.replyStatus === 'complete') completed.push(reply);
      }
    } catch (error) {
      if (!this.ended && epoch === this.epoch && !controller.signal.aborted) this.options.onError(error instanceof Error ? error.message : 'Product context could not be prepared. Try again.');
    } finally {
      controller.abort();
      // Also stops already scheduled acknowledgement audio if media preparation failed.
      if (epoch === this.epoch && this.acknowledging) this.player?.stop();
      if (!this.ended && epoch === this.epoch) { this.options.onAttachmentNotice?.(''); this.streaming?.speaking(false); this.controller = undefined; this.options.onSpeaker?.(null); this.state('listening'); }
    }
  }
  async retry(index: number) {
    const original = this.history[index];
    if (this.ended || !['listening', 'hearing'].includes(this.status) || !original ||
        (original.replyStatus !== 'error' && original.replyStatus !== 'stopped')) return;
    const retry = mentorRetryContext(this.history, index, this.options.founder.slug);
    const connection = activeConnection(this.options.settings);
    if (!retry || !connection || !this.options.settings.fishKey) return;
    if (!mentorVoiceFor(retry.slug, this.options.settings.mentorVoices)) {
      this.options.onError('Set up a voice for this mentor before retrying.'); return;
    }
    this.eager = undefined; this.userTurn = undefined; this.options.onDraft?.('');
    this.interrupt();
    const epoch = this.epoch, controller = new AbortController();
    this.controller = controller;
    try {
      // Reuse the question, its original sources and completed earlier opinions in this slot.
      await this.reply(retry.slug, retry.history, retry.participants, connection, controller, epoch, 0, performance.now(), retry.round, index, original.mode);
    } catch (error) {
      if (!this.ended && epoch === this.epoch) this.options.onError(error instanceof Error ? error.message : 'Unable to retry this mentor.');
    } finally {
      controller.abort();
      if (!this.ended && epoch === this.epoch) { this.controller = undefined; this.streaming?.speaking(false); this.options.onSpeaker?.(null); this.state('listening'); }
    }
  }
  private async acknowledgeAttachment(slug: string, controller: AbortController, epoch: number) {
    const text = ATTACHMENT_ACKNOWLEDGEMENT, voice = callVoiceFor(slug, this.options.settings.mentorVoices, text);
    const speed = this.options.settings.voiceSpeed ?? 1;
    const player = new VoicePlayer(this.output); this.player = player;
    this.acknowledging = true; this.options.onSpeaker?.(slug); this.options.onAttachmentNotice?.(text);
    let speaker: StreamingSpeaker | undefined;
    const speaking = () => { if (epoch === this.epoch && !controller.signal.aborted) { this.state('speaking'); this.streaming?.speaking(true); } };
    try {
      this.state('synthesizing');
      if (this.streaming) {
        speaker = new StreamingSpeaker(this.options.settings.fishKey!, this.options.settings.fishModel || 's2.1-pro-free', voice, speed, controller.signal, this.options.onUsage);
        // Observe playback rejection immediately while the connection is still opening.
        const playback = player.play(speaker.response, controller.signal, speaking).then(() => null, error => error as Error);
        await speaker.text(text); await speaker.finish();
        const error = await playback; if (error) throw error;
      } else {
        this.options.onUsage(new TextEncoder().encode(text).length);
        const response = await fetch('/api/voice/speak', { method: 'POST', signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.options.settings.fishKey}` },
          body: JSON.stringify({ text, voice, model: this.options.settings.fishModel || 's2.1-pro-free', ...(speed !== 1 ? { speed } : {}) }) });
        if (!response.ok) throw new Error('The attachment acknowledgement could not be spoken.');
        await player.play(response, controller.signal, speaking);
      }
      await player.drain(controller.signal);
    } catch {
      player.stop();
      if (!this.ended && epoch === this.epoch && !controller.signal.aborted) this.options.onError('The upload acknowledgement could not be spoken. Continuing with the review.');
    } finally {
      speaker?.close();
      if (epoch === this.epoch) {
        this.acknowledging = false; this.options.onAttachmentNotice?.(''); this.streaming?.speaking(false);
        if (!this.ended && !controller.signal.aborted) this.state('thinking');
      }
    }
  }
  private async reply(slug: string, history: HistoryMessage[], participants: string[], connection: NonNullable<ReturnType<typeof activeConnection>>, controller: AbortController, epoch: number, recognitionMs: number, turnStarted: number, voiceRound?: TeamRound, index = this.history.length, mode = this.options.mode) {
    // Match the reference to the language the mentor is about to answer in.
    const lastUser = history.findLast(message => message.role === 'user')?.content || '';
    const voice = callVoiceFor(slug, this.options.settings.mentorVoices, lastUser), voiceKey = voice.language ? `${voice.id}:${voice.language}` : voice.id;
    // A reply keeps one pace; a new speed starts with the next reply. Captions learn each pace separately.
    const speed = this.options.settings.voiceSpeed ?? 1, rateKey = speed === 1 ? voiceKey : `${voiceKey}@${speed}`;
    this.player = new VoicePlayer(this.output); const player = this.player;
    this.history[index] = { role: 'assistant', personaSlug: slug, content: '', mode, replyStatus: 'pending' };
    this.options.onSpeaker?.(slug); this.publish(); this.state('thinking');
    const spoken: SpokenReply = { index, text: '', buffers: [], ends: [], pauses: [], complete: false, rate: this.speechRates.get(rateKey) ?? (this.speechRates.get(voiceKey) ?? DEFAULT_CHARS_PER_SECOND) * speed };
    this.spoken = spoken; this.options.onSpoken?.(spoken);
    let quietSince: number | undefined, audioEnd: number | undefined;
    const scheduled = (start: number, duration: number, samples: Float32Array) => {
      spoken.buffers.push({ start, duration });
      // A gap between buffers is silence as well.
      if (audioEnd !== undefined && start - audioEnd > 0.02) quietSince ??= audioEnd;
      const frame = Math.max(1, Math.round(samples.length / duration * FRAME_SECONDS));
      for (let offset = 0; offset < samples.length; offset += frame) {
        let energy = 0; const size = Math.min(frame, samples.length - offset);
        for (let i = 0; i < size; i++) energy += samples[offset + i] ** 2;
        const time = start + offset / samples.length * duration;
        if (Math.sqrt(energy / size) < QUIET_RMS) { quietSince ??= time; continue; }
        if (spoken.firstSound === undefined) spoken.firstSound = time;
        else if (quietSince !== undefined && time - quietSince >= MIN_PAUSE_SECONDS) spoken.pauses.push({ start: quietSince, end: time });
        quietSince = undefined; spoken.lastSound = time + size / samples.length * duration;
      }
      audioEnd = start + duration;
    };
    const costId = crypto.randomUUID();
    this.options.onCost?.(costId, { ...unknownCost, basis: 'estimated', model: connection.model });
    let spokenOffset = 0, pending = '', voiceError: Error | undefined, replyError: string | undefined;
    let queue = Promise.resolve(), fetchWindow = Promise.resolve();
    let firstSpeechRequest: number | undefined, speechStarted = false;
    const speak = () => {
      if (epoch !== this.epoch || speechStarted) return;
      speechStarted = true; const now = performance.now(); this.state('speaking'); this.streaming?.speaking(true);
      this.options.onTiming?.({ recognitionMs, replyMs: firstSpeechRequest! - turnStarted - recognitionMs, speechMs: now - firstSpeechRequest!, totalMs: now - turnStarted });
    };
    let liveSpeaker: StreamingSpeaker | undefined, livePlayback: Promise<void> | undefined;
    const startLiveSpeaker = () => {
      // Wait for actual speech text: a failed/empty model reply must not open an empty TTS stream.
      liveSpeaker = new StreamingSpeaker(this.options.settings.fishKey!, this.options.settings.fishModel || 's2.1-pro-free', voice, speed, controller.signal, this.options.onUsage);
      livePlayback = player.play(liveSpeaker.response, controller.signal, speak, scheduled).catch(error => { if (!controller.signal.aborted) { voiceError = error; player.stop(); } });
    };
    const enqueue = (chunk: string) => {
      if (controller.signal.aborted || voiceError) return;
      const offset = spoken.text ? spoken.text.length + 1 : 0;
      spoken.text += (spoken.text ? ' ' : '') + chunk;
      // Every sentence end inside the phrase is an alignment point.
      for (const match of chunk.matchAll(/[.!?…]+["”')\]]*(?=\s|$)/g)) spoken.ends.push(offset + match.index + match[0].length);
      if (spoken.ends.at(-1) !== spoken.text.length) spoken.ends.push(spoken.text.length);
      if (this.streaming) {
        if (!liveSpeaker) startLiveSpeaker();
        if (firstSpeechRequest === undefined) { firstSpeechRequest = performance.now(); this.state('synthesizing'); }
        queue = queue.then(() => liveSpeaker!.text(chunk)).catch(error => { if (!controller.signal.aborted) voiceError = error; });
        return;
      }
      // Prepare at most one phrase ahead while the current audio is playing.
      // Attach a rejection handler immediately, including for prefetched errors.
      const prepared = fetchWindow.then(async () => {
        if (controller.signal.aborted || voiceError) return null;
        if (firstSpeechRequest === undefined) { firstSpeechRequest = performance.now(); this.state('synthesizing'); }
        this.options.onUsage(new TextEncoder().encode(chunk).length);
        const response = await fetch('/api/voice/speak', { method: 'POST', signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.options.settings.fishKey}` },
          body: JSON.stringify({ text: chunk, voice, model: this.options.settings.fishModel || 's2.1-pro-free', ...(speed !== 1 ? { speed } : {}) }) });
        if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || 'The spoken reply could not be generated.'); }
        return response;
      }).then(response => ({ response, error: undefined }), error => ({ response: null, error }));
      fetchWindow = queue;
      queue = queue.then(async () => {
        const result = await prepared;
        if (controller.signal.aborted || voiceError) { await result.response?.body?.cancel().catch(() => {}); return; }
        if (result.error) throw result.error;
        if (!result.response) return;
        await player.play(result.response, controller.signal, speak, scheduled);
      }).catch(error => { if (!controller.signal.aborted) { voiceError = error; player.stop(); } });
    };
    try {
      await runMentorRound({ history, hostSlug: this.options.founder.slug, participants, respondents: [slug], connection, deviceWebMode: webMode(this.options.settings.webMode),
        mode, delivery: 'voice', round: voiceRound, onCost: cost => this.options.onCost?.(costId, cost), hybridSearch: this.options.settings.hybridSearch !== false, signal: controller.signal,
        onReply: (_slug, reply) => {
          if (this.ended || epoch !== this.epoch) return;
          this.history[index] = reply; this.publish();
          if (reply.checking && !firstSpeechRequest) this.state('thinking', 'Reviewing the answer…');
          const speech = splitReply(reply.content).text;
          pending += speech.slice(spokenOffset); spokenOffset = speech.length;
          if (reply.replyStatus === 'error') replyError = reply.replyError || 'The mentor could not finish this reply.';
          const split = speechChunks(pending, reply.replyStatus === 'complete'); pending = split.rest;
          split.chunks.forEach(enqueue);
        },
      });
      await queue;
      if (liveSpeaker && !controller.signal.aborted && !voiceError) await liveSpeaker.finish();
      if (voiceError) liveSpeaker?.close();
      await livePlayback;
      if (!controller.signal.aborted && !voiceError) {
        // Every phrase's audio is scheduled, so the exact speaking rate is known.
        spoken.complete = true;
        const seconds = spoken.buffers.reduce((sum, buffer) => sum + buffer.duration, 0);
        if (seconds > 1 && spoken.text.length) {
          const measured = spoken.text.length / seconds, previous = this.speechRates.get(rateKey);
          this.speechRates.set(rateKey, previous ? (previous + measured) / 2 : measured); saveSpeechRates(this.speechRates);
        }
      }
      await player.drain(controller.signal);
      if (replyError) throw new Error(replyError);
      if (voiceError) throw voiceError;
    } catch (error) {
      player.stop();
      if (!this.ended && epoch === this.epoch && !controller.signal.aborted) {
        const name = this.people.find(person => person.slug === slug)?.name || slug;
        this.options.onError(`${name}: ${(error as Error).message}`);
        this.history[index] = { ...this.history[index], replyStatus: 'error', replyError: (error as Error).message }; this.publish();
      }
    } finally { liveSpeaker?.close(); if (epoch === this.epoch) this.streaming?.speaking(false); }
    return this.history[index];
  }
  stop() {
    if (this.ended) return;
    this.ended = true; this.interrupt(); this.preparation.abort(); clearTimeout(this.speechTimer); clearTimeout(this.hiddenTimer);
    document.removeEventListener('visibilitychange', this.onHide); window.removeEventListener('pagehide', this.onHidePage);
    this.stream?.getTracks().forEach(track => track.stop()); this.transcriber?.dispose(); this.streaming?.dispose(); this.options.onDraft?.('');
    const close = () => { void this.context.close().catch(() => {}); void this.output.close().catch(() => {}); };
    if (this.vad) void this.vad.destroy().catch(() => {}).finally(close); else close();
    this.options.onLevel(0); this.state('ended');
  }
}
