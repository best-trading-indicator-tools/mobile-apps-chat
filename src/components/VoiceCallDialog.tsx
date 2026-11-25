"use client";
import { flushSync } from 'react-dom';
import { FollowupQuestions } from './FollowupQuestions';
import { ChatSyncControl } from './CloudChats';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import type { HistoryMessage } from '@/lib/chat-history';
import type { ModeId } from '@/lib/mode-catalog';
import { ReplyModePicker } from './ReplyModePicker';
import type { AppProfile } from '@/lib/app-profile';
import { Avatar } from './Avatar';
import { activeConnection, openSettings, useSettings, writeSettings } from './settings-store';
import { FishVoiceSetup } from './FishVoiceSetup';
import { captionChars, MentorCall, type CallState, type CallTiming, type SpokenReply } from '@/lib/voice-call';
import { SupportLink } from './SupportLink';
import { trapDialogFocus } from './dialog-focus';
import { ShareChat } from './ShareChat';
import { MentorReplyActions } from './MentorReplyActions';
import { CheckInCard } from './CheckInCard';
import type { CheckInLink } from '@/lib/chat-history';
import { VideoPlayer } from './VideoPlayer';
import { WebLookupSources } from './WebLookup';
import { searchConnection, webMode } from '@/lib/web-lookup';
import { ReplyContent } from './ReplyContent';
import { ImageZoom } from './ChatImageViewer';
import { CallVisualCard, CallVisualSource } from './CallVisualCard';
import { CallIcon } from './CallIcon';
import { PRODUCT_DESIGN_MENTOR, showProductDesignAction } from '@/lib/product-design';
import { DEFAULT_MENTOR_TEAM_SIZE, MAX_GUEST_MENTORS } from '@/lib/mentor-mentions';
import { mentorsForQuestion } from '@/lib/question-mentors';
import { spokenText, VOICE_SPEEDS } from '@/lib/voice';
import { FISH_VOICE_INFO } from '@/lib/voice-info';
import { asrCost, fishSpeechCost, sumCosts, costLabel, type CallReplyCost } from '@/lib/voice-cost';
import { mentorVoiceFor } from '@/lib/prepared-voices';
import type { CallRecipient } from '@/lib/call-routing';
import { mentorFollowups, splitReply } from '@/lib/chat-followups';
import { CallWorkspaceDialog, type CallWorkspaceTab } from './CallWorkspaceDialog';
import { CallAttachmentDialog } from './CallAttachmentDialog';
import { videoTime } from '@/lib/video-types';
import './voice-call.css';

const labels: Record<CallState, string> = { connecting: 'Preparing the call', listening: 'Listening to you', hearing: 'You’re speaking', transcribing: 'Transcribing on your device', thinking: 'Preparing a reply', synthesizing: 'Waiting for Fish Audio', speaking: 'Speaking', ended: 'Call ended' };
export function VoiceCallDialog({ threadId, checkIn, initialText, founder, roster, participants, mode, history, appProfile, onAppChange, onPeopleChange, onModeChange, onMessages, onClose }: {
  threadId: string; checkIn?: CheckInLink; initialText?: string; founder: Founder; roster: Founder[]; participants?: Founder[]; mode: ModeId; history: HistoryMessage[]; appProfile?: AppProfile;
  onAppChange: (id: string | null) => void; onPeopleChange: (people: Founder[]) => void; onModeChange: (mode: ModeId) => void;
  onMessages: (messages: HistoryMessage[]) => void; onClose: () => void;
}) {
  const people = useMemo(() => [founder, ...(participants || [])].filter((person, index, all) => all.findIndex(p => p.slug === person.slug) === index).slice(0, 8), [founder, participants]);
  const settings = useSettings(), ready = !!activeConnection(settings) && !!settings.fishKey && people.every(person => !!mentorVoiceFor(person.slug, settings.mentorVoices));
  const [speakingSlug, setSpeakingSlug] = useState<string | null>(null), [focusedSlug, setFocusedSlug] = useState(founder.slug);
  const [recipient, setRecipient] = useState<CallRecipient>('auto');
  const [state, setState] = useState<CallState | 'idle'>('idle'), [detail, setDetail] = useState('');
  const [setup, setSetup] = useState(true), [captions, setCaptions] = useState(true), [muted, setMuted] = useState(false), [paused, setPaused] = useState(false);
  const [mobileHistory, setMobileHistory] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyCosts, setReplyCosts] = useState<Record<string, CallReplyCost>>({});
  const [asrSeconds, setAsrSeconds] = useState(0);
  const asrClock = useRef({ start: 0, elapsed: 0 });
  const [timing, setTiming] = useState<CallTiming>();
  const [error, setError] = useState(''), [level, setLevel] = useState(0), [seconds, setSeconds] = useState(0), [bytes, setBytes] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(initialText || ''), [messages, setMessages] = useState(history);
  const [workspace, setWorkspace] = useState<CallWorkspaceTab | 'attachments' | null>(null);
  const [attachmentNotice, setAttachmentNotice] = useState('');
  const [nextReplyNote, setNextReplyNote] = useState(false), speed = settings.voiceSpeed ?? 1;
  const [spoken, setSpoken] = useState<SpokenReply | null>(null), [revealed, setRevealed] = useState(0);
  const caption = useRef<HTMLDivElement>(null), followCaption = useRef(true);
  const mutedBeforeControls = useRef(false), pauseOperation = useRef<Promise<void>>(Promise.resolve());
  const [callHistoryStart, setCallHistoryStart] = useState(history.length);
  const controlsEpoch = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null), session = useRef<MentorCall | null>(null), started = useRef(0), scroll = useRef<HTMLDivElement>(null);
  const change = useRef(onMessages);
  useEffect(() => { change.current = onMessages; }, [onMessages]);
  useEffect(() => { session.current?.setAppProfile(appProfile); }, [appProfile]);
  useEffect(() => { session.current?.setParticipants(people); }, [people]);
  useEffect(() => { session.current?.setMode(mode); }, [mode]);
  useEffect(() => { session.current?.setSpeed(speed); }, [speed]);
  useEffect(() => { session.current?.setSearchSettings(settings); }, [settings]);
  const active = state !== 'idle' && state !== 'ended', connected = active && state !== 'connecting';
  useEffect(() => {
    const element = dialog.current, overflow = document.body.style.overflow;
    element?.showModal(); document.body.style.overflow = 'hidden';
    return () => { session.current?.stop(); element?.close(); document.body.style.overflow = overflow; };
  }, []);
  useEffect(() => { if (!connected) return; const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started.current) / 1000)), 1000); return () => clearInterval(timer); }, [connected]);
  useEffect(() => { if (captions && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight; }, [messages, captions]);
  // Reveal the reply as its audio plays, re-anchored on the pause after every sentence; freezes when paused or interrupted.
  useEffect(() => {
    if (!spoken) return;
    let frame = 0;
    const tick = () => {
      const call = session.current; if (!call) return;
      const now = call.audioTime(), chars = captionChars(spoken, now);
      setRevealed(previous => Math.max(previous, chars));
      const end = spoken.buffers.reduce((latest, buffer) => Math.max(latest, buffer.start + buffer.duration), 0);
      if (spoken.stoppedAt === undefined && !(spoken.complete && now >= end)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [spoken]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => { const clock = asrClock.current; setAsrSeconds((clock.elapsed + (clock.start ? performance.now() - clock.start : 0)) / 1000); }, 1000);
    return () => clearInterval(timer);
  }, [active]);
  function start() {
    if (!ready || active) { if (!ready) setSetup(true); return; }
    controlsEpoch.current++; setWorkspace(null); setAttachmentNotice('');
    asrClock.current = { start: 0, elapsed: 0 }; setAsrSeconds(0); setReplyCosts({}); setDraft('');
    setCallHistoryStart(messages.length);
    setError(''); setSetup(false); setFocusedSlug(founder.slug); setSpeakingSlug(null); setMuted(false); setPaused(false); setBytes(0); setSeconds(0); setTiming(undefined); started.current = 0;
    const call = new MentorCall({ founder, participants: people, mode, settings, history: messages, appProfile,
      onState: (next, message) => { setState(next); setDetail(message || ''); if (next === 'listening') { setNextReplyNote(false); if (!started.current) started.current = Date.now(); } },
      onDraft: setDraft, onSpeaker: setSpeakingSlug, onAttachmentNotice: setAttachmentNotice, onSpoken: reply => { followCaption.current = true; setRevealed(0); setSpoken(reply); }, onPaused: setPaused, onFocus: setFocusedSlug, onRecipientUsed: () => setRecipient('auto'),
      onCost: (id, cost) => setReplyCosts(previous => ({ ...previous, [id]: cost })),
      onAsrBilling: active => {
        const clock = asrClock.current;
        if (active && !clock.start) clock.start = performance.now();
        if (!active && clock.start) { clock.elapsed += performance.now() - clock.start; clock.start = 0; }
        setAsrSeconds((clock.elapsed + (clock.start ? performance.now() - clock.start : 0)) / 1000);
      },
      onMessages: next => { setMessages(next); change.current(next); }, onError: setError, onLevel: setLevel, onUsage: amount => setBytes(value => value + amount), onTiming: setTiming,
    });
    session.current = call; call.setRecipient(recipient); void call.start();
  }
  function chooseRecipient(next: CallRecipient) { setRecipient(next); session.current?.setRecipient(next); }
  // A reply already being written or spoken keeps its mode and pace.
  function chooseMode(next: ModeId) { onModeChange(next); if (replying) setNextReplyNote(true); }
  function chooseSpeed(next: number) { writeSettings({ ...settings, voiceSpeed: next }); if (replying) setNextReplyNote(true); }
  function openWorkspace(tab: CallWorkspaceTab | 'attachments') {
    if (state === 'connecting') return;
    controlsEpoch.current++;
    mutedBeforeControls.current = muted;
    if (active && session.current) {
      // The mentor keeps talking; only the microphone pauses while the panel is open.
      setDraft(''); setMuted(true);
      pauseOperation.current = session.current.setMuted(true).catch(() => { setError('Could not pause the microphone. End and reconnect the call.'); session.current?.stop(); });
    }
    setError(''); setWorkspace(tab);
  }
  function closeWorkspace() {
    setWorkspace(null);
    const call = session.current, wasMuted = mutedBeforeControls.current, epoch = controlsEpoch.current;
    void pauseOperation.current.then(async () => {
      if (call && call === session.current && active && epoch === controlsEpoch.current) {
        try { await call.setMuted(wasMuted); setMuted(wasMuted); }
        catch { setError('The microphone could not resume. End and reconnect the call.'); }
      }
    });
  }
  function close() { session.current?.stop(); onClose(); }
  const status = state === 'idle' ? ready ? 'Ready when you are' : 'Set up your first call' : paused && active ? 'Mentor paused' : muted && state === 'listening' ? 'Your microphone is muted' : state === 'thinking' && detail ? detail : labels[state];
  const replying = ['thinking', 'synthesizing', 'speaking'].includes(state);
  const latestIndex = replying && speakingSlug && spoken && !attachmentNotice ? spoken.index : messages.length - 1;
  const latest = latestIndex >= callHistoryStart || (replying && speakingSlug && spoken) ? messages[latestIndex] : undefined;
  // A reply whose voice failed shows its full text instead of a frozen partial caption.
  // The caption takes the space left under the portrait, so short screens still show what's being said.
  const showCaption = captions && !setup && !!(draft || latest || attachmentNotice) && connected;
  const currentQuestion = messages.slice(0, latestIndex + 1).findLast(message => message.role === 'user');
  const activeVisual = showCaption && !draft && !attachmentNotice && latest?.role === 'assistant' ? latest.callVisual : undefined;
  const activeDisplay = showCaption && !draft && !attachmentNotice && latest?.role === 'assistant' ? latest.callDisplay : undefined;
  const presenting = !!(activeVisual || activeDisplay);
  const following = spoken && latest?.role === 'assistant' && latest.replyStatus !== 'error' && spoken.index === latestIndex ? spoken : null;
  const captionText = attachmentNotice || draft || (following ? following.text.slice(0, revealed) : spokenText(latest?.content || ''));
  useEffect(() => { const element = caption.current; if (element && followCaption.current) element.scrollTop = element.scrollHeight; }, [captionText]);
  const featuredSlug = speakingSlug || (!draft && latest?.role === 'assistant' ? latest.personaSlug : focusedSlug);
  const featured = roster.find(person => person.slug === featuredSlug) || founder;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const suggestions = connected && state === 'listening' ? mentorFollowups(messages, people) : [];
  const draftQuestion = (question: string) => {
    // Reveal the mobile composer before focusing it, within the tap that opens the keyboard.
    flushSync(() => { setMobileHistory(false); setText(question); });
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(question.length, question.length);
  };
  const designMentor = people.length <= MAX_GUEST_MENTORS && showProductDesignAction(messages, people.map(p => p.slug), true)
    ? roster.find(p => p.slug === PRODUCT_DESIGN_MENTOR) : undefined;
  // The mentor who best fits the last spoken question, offered once while the team is still small.
  const lastQuestion = [...messages].reverse().find(message => message.role === 'user')?.content || '';
  const questionMentor = !designMentor && people.length < DEFAULT_MENTOR_TEAM_SIZE ? mentorsForQuestion(lastQuestion, roster, people.map(p => p.slug), appProfile?.productType, 1)[0]?.persona : undefined;
  const designInvitation = questionMentor ? <button type="button" onClick={() => onPeopleChange([...people, questionMentor])} disabled={state === 'connecting'} className="min-h-10 cursor-pointer rounded-xl border border-[#29292e] bg-[#151517] px-3 text-xs text-zinc-300 hover:bg-[#222225]">Invite {questionMentor.name} for this question</button> : designMentor && <button type="button" onClick={() => onPeopleChange([...people, designMentor])} disabled={state === 'connecting'} className="min-h-10 cursor-pointer rounded-xl border border-[#29292e] bg-[#151517] px-3 text-xs text-zinc-300 hover:bg-[#222225]">Invite Tim Gabe for a design review</button>;
  const speaker = (message: HistoryMessage) => message.role === 'user' ? 'You' : roster.find(persona => persona.slug === (message.personaSlug || founder.slug))?.name || founder.name;
  const llmCost = sumCosts(Object.values(replyCosts)), speechCost = fishSpeechCost(settings.fishModel, bytes), recognitionCost = asrCost(asrSeconds);
  const total = sumCosts([llmCost, speechCost, recognitionCost]);
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); close(); }} onKeyDown={trapDialogFocus} aria-label={`AI voice call with ${people.map(person => person.name).join(', ')}`}
    className="voice-call fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-[#0c0c0e] p-0 text-[#f4f4f5] backdrop:bg-[#0c0c0e] open:flex open:flex-col">
    <header className="flex h-[76px] shrink-0 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="hidden h-9 lg:grid w-9 place-items-center rounded-xl border border-[#29292e] bg-[#151517] text-[#d4d4d8]"><CallIcon size={16} /></span>
        <div className="min-w-0"><p className="truncate text-[13px] font-medium">Voice call</p><p className="mt-0.5 truncate text-[11px] text-[#85858f]">{people.length > 1 ? `${people.length} AI mentors · group call` : `${founder.name} · AI mentor`}</p></div>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {!setup && messages.length > 0 && <button type="button" aria-label="Call transcript history" aria-pressed={mobileHistory} onClick={() => { setMobileHistory(!mobileHistory); setCaptions(true); }}
          className="h-9 rounded-lg px-2 text-xs text-zinc-300 hover:bg-[#222225] lg:hidden">{mobileHistory ? 'Back to call' : 'History'}</button>}
        <button onClick={() => { setCaptions(!captions); setMobileHistory(false); }} aria-label="Toggle call transcript" aria-pressed={captions} title="Transcript" className={`flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs transition-colors hover:bg-[#222225] ${captions ? 'bg-[#202023] text-[#e4e4e7]' : 'bg-[#0c0c0e] text-[#a1a1aa]'}`}><CallIcon name="captions" size={17} /><span className="hidden sm:inline">Transcript</span></button>
        {!active && <button onClick={() => setSetup(!setup)} aria-label="Call settings" aria-pressed={setup} title="Call settings" className="grid h-9 w-9 place-items-center rounded-lg bg-[#0c0c0e] text-[#a1a1aa] transition-colors hover:bg-[#222225] hover:text-white"><CallIcon name="settings" size={17} /></button>}
        <button onClick={close} aria-label={active ? 'End call and close' : 'Close call'} className="ml-1 grid h-9 w-9 place-items-center rounded-lg bg-[#0c0c0e] text-[#a1a1aa] transition-colors hover:bg-[#222225] hover:text-white"><CallIcon name="close" size={18} /></button>
        <SupportLink surface="call" />
      </div>
    </header>
    <details className="v-controls" open={!setup || undefined}><summary>Call controls <span>{mode === 'deep' ? 'Deep dive' : mode} · Playback {speed}×</span></summary>
    <div className={`flex shrink-0 items-center gap-2 px-5 pb-4 sm:px-8 ${connected || presenting ? 'overflow-x-auto [&>*]:flex-none sm:flex-wrap' : 'flex-wrap'}`} aria-label="Call workspace">
      <button type="button" onClick={() => openWorkspace('app')} disabled={state === 'connecting'} className="flex min-h-10 min-w-0 max-w-full flex-1 items-center gap-2 rounded-xl border border-[#29292e] bg-[#151517] px-3 text-xs text-zinc-300 hover:bg-[#222225] disabled:opacity-40 sm:flex-none"><CallIcon name="app" size={16} /><span className="min-w-0 text-left"><span className="block">Product context</span><span className="block truncate text-[10px] text-zinc-500 sm:hidden">{appProfile?.name || 'None selected'}</span></span><span className="hidden max-w-40 truncate text-zinc-500 sm:inline">{appProfile?.name || 'None selected'}</span></button>
      {designInvitation && (setup || !captions ? designInvitation : !mobileHistory && <div className="lg:hidden">{designInvitation}</div>)}
      <button type="button" onClick={() => openWorkspace('mentors')} disabled={state === 'connecting'} className="flex min-h-10 items-center gap-2 rounded-xl border border-[#29292e] bg-[#151517] px-3 text-xs text-zinc-300 hover:bg-[#222225] disabled:opacity-40"><CallIcon name="invite" size={16} />Invite mentors<span className="text-zinc-500">{people.length}/8</span></button>
      <ReplyModePicker mode={mode} onChange={chooseMode} label="Call mode" />
      <label title="How fast the mentor speaks" className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#29292e] bg-[#151517] pl-3 pr-2 text-xs text-zinc-500 focus-within:border-zinc-500 hover:bg-[#222225]">Playback speed
        <select aria-label="Voice speed" value={speed} onChange={event => chooseSpeed(Number(event.target.value))} className="cursor-pointer bg-[#151517] py-2 text-zinc-300 outline-none">{VOICE_SPEEDS.map(value => <option key={value} value={value}>{value === 1 ? '1× normal' : `${value}×`}</option>)}</select>
      </label>
      <label className="flex min-h-10 items-center gap-2 rounded-xl border border-[#29292e] bg-[#151517] px-3 text-xs text-zinc-400">Web
        <select aria-label="Call web search" value={webMode(settings.webMode)} onChange={e => writeSettings({ ...settings, webMode: webMode(e.target.value) })} className="bg-[#151517] text-zinc-200">
          <option value="auto">Automatic</option><option value="always">Always</option><option value="off">Off</option>
        </select>
      </label>
      {webMode(settings.webMode) !== 'off' && !settings.device && !searchConnection(settings) && <button type="button" className="text-xs text-muted underline" onClick={() => openSettings({ provider: 'openai', forSearch: true })}>Connect web search</button>}
      {nextReplyNote && <p role="status" className="w-full text-[11px] text-zinc-500">Changes apply from the next reply.</p>}
    </div>
    </details>
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <main className={`${setup ? 'hidden' : mobileHistory ? 'hidden lg:flex' : 'flex'} min-h-0 min-w-0 flex-1 flex-col`}>
        <div className={`flex min-h-0 flex-1 flex-col items-center justify-center-safe overflow-y-auto px-6 ${presenting ? 'gap-3 py-3' : 'py-5 sm:py-8'}`}>
          <div className={`flex min-h-8 max-w-full shrink-0 items-center gap-2.5 rounded-full border border-[#29292e] bg-[#151517] px-3.5 py-1.5 ${presenting ? '' : 'mb-4 sm:mb-9'}`}>
            {presenting && <><Avatar src={featured.avatar} name={featured.name} size={22} /><span className="truncate text-xs font-medium">{featured.name}</span>{activeVisual && <CallVisualSource visual={activeVisual} />}</>}
            {connected && <div className={`h-3.5 items-center gap-[3px] ${presenting ? 'hidden sm:flex' : 'flex'}`} aria-hidden="true">{[0.5, 0.9, 1, 0.65, 0.45].map((scale, index) => <span key={index} className="w-[2px] rounded-full bg-[#d4d4d8] transition-[height] duration-100" style={{ height: 3 + level * scale * 11 }} />)}</div>}
            <p role="status" className="text-[11px] font-medium text-[#b8b8c0]">{status}</p>
            {connected && <span className="border-l border-[#35353a] pl-2.5 font-mono text-[11px] tabular-nums text-[#85858f]">{time}</span>}
          </div>
          {people.length > 1 && <div className="mb-4 flex w-full max-w-xl shrink-0 gap-2 overflow-x-auto pb-1 sm:mb-7 sm:flex-wrap sm:justify-center" role="group" aria-label="Who should answer next?">{people.map(person => <button key={person.slug} type="button" onClick={() => chooseRecipient(person.slug)} aria-pressed={recipient === person.slug} aria-label={`Ask ${person.name} next`} className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${speakingSlug === person.slug ? 'border-zinc-400 bg-[#252529] text-white' : recipient === person.slug ? 'border-zinc-500 bg-[#202023] text-white' : 'border-[#29292e] bg-[#151517] text-zinc-400 hover:border-zinc-500'}`}><Avatar src={person.avatar} name={person.name} size={28} /><span>{person.name}<span className="mt-0.5 block text-[10px]">{speakingSlug === person.slug ? state === 'speaking' ? 'Speaking' : 'Preparing reply' : recipient === person.slug ? 'Next question' : 'In the call'}</span></span></button>)}</div>}
          {!presenting && <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:gap-0">
            <Avatar src={featured.avatar} name={featured.name} size={people.length > 1 ? 104 : 152} className={`max-sm:size-20! ${showCaption ? '[@media(max-height:900px)]:size-24!' : ''}`} eager />
            <div><h2 className="text-[25px] font-medium tracking-[-0.035em] sm:mt-7 sm:text-center sm:text-[34px]">{featured.name}</h2>
              <p className="mt-2 text-[11px] text-[#85858f] sm:text-center sm:text-xs">AI simulation · {mentorVoiceFor(featured.slug, settings.mentorVoices)?.kind === 'prepared' || mentorVoiceFor(featured.slug, settings.mentorVoices)?.kind === 'sample' ? 'Cloned voice' : mentorVoiceFor(featured.slug, settings.mentorVoices)?.kind === 'generic' ? 'Generic AI voice' : 'Selected voice'}</p></div>
          </div>}
          {people.length > 1 && <div className="mt-3 text-center sm:mt-5">
            <div className="flex justify-center gap-2"><button type="button" onClick={() => chooseRecipient('auto')} aria-pressed={recipient === 'auto'} className={`rounded-full border px-3 py-2 text-xs ${recipient === 'auto' ? 'border-zinc-500 bg-[#252529] text-white' : 'border-[#29292e] bg-[#151517] text-zinc-400'}`}>One mentor</button><button type="button" onClick={() => chooseRecipient('team')} aria-pressed={recipient === 'team'} className={`rounded-full border px-3 py-2 text-xs ${recipient === 'team' ? 'border-zinc-500 bg-[#252529] text-white' : 'border-[#29292e] bg-[#151517] text-zinc-400'}`}>Whole team</button></div>
            {!presenting && <p className="mt-3 max-w-sm text-[11px] leading-relaxed text-zinc-500">{recipient === 'team' ? `By default: ${people.length} replies, spoken in turn. Say names to ask only them, in that order. Team mode stays on. Each reply adds AI usage.` : `Say one or more names to choose who answers, in that order. Otherwise ${people.find(person => person.slug === focusedSlug)?.name || founder.name} answers. You can interrupt at any time.`}</p>}
          </div>}
          {state === 'connecting' && <p className="mt-7 max-w-sm text-center text-xs leading-relaxed text-[#a1a1aa]">{detail}<br /><span className="text-[#85858f]">{settings.callTranscription === 'fish' ? 'Live transcription uses your Fish account.' : 'The first call downloads a speech model to your device.'}</span></p>}
          {state === 'synthesizing' && !presenting && <p className="mt-5 max-w-sm text-center text-xs leading-relaxed text-muted">The reply is ready to speak. Fish’s free tier can have variable wait times.</p>}
          {showCaption && <div className={`flex w-full max-w-[640px] flex-1 flex-col text-center ${presenting ? 'min-h-48 justify-center gap-2' : 'mt-5 min-h-[7rem] sm:mt-6'}`}>
            {!presenting && <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#85858f]">{attachmentNotice ? featured.name : draft ? 'You · live' : speaker(latest!)}</p>}
            {activeVisual && <CallVisualCard visual={activeVisual} featured />}
            {activeDisplay && <div className="min-h-24 max-h-[36dvh] overflow-auto rounded-xl bg-panel p-3 text-left"><ReplyContent text={activeDisplay} roster={roster} /></div>}
            <div ref={caption} onScroll={event => { const element = event.currentTarget; followCaption.current = element.scrollHeight - element.scrollTop - element.clientHeight < 24; }} className={`overflow-y-auto overscroll-contain px-1 ${presenting ? 'h-[3.5em] shrink-0' : 'min-h-0 flex-1'}`}>
              <p className="text-base leading-[1.75] tracking-[-0.01em] text-[#e4e4e7] sm:text-lg">{captionText || '…'}</p>
            </div>
          </div>}
          {showCaption && !draft && !attachmentNotice && currentQuestion?.webLookup && <div className="max-h-[23dvh] w-full max-w-[640px] shrink-0 overflow-auto"><WebLookupSources key={currentQuestion.webLookup.checkedAt} lookup={currentQuestion.webLookup} expanded /></div>}
          {connected && (!presenting || replying) && <div className={presenting ? 'h-9 shrink-0' : 'mt-5 h-9'}>{['speaking', 'thinking', 'synthesizing'].includes(state) && <button aria-label="Interrupt mentor" onClick={() => session.current?.interrupt()} className="h-9 rounded-full border border-[#35353c] bg-[#151517] px-4 text-xs text-[#b8b8c0] transition-colors hover:border-[#71717a] hover:text-white">Let me jump in</button>}</div>}
          {!active && <p className="mt-6 max-w-sm text-center text-sm leading-relaxed text-[#a1a1aa]">{state === 'ended' ? 'Your conversation is saved in the chat.' : 'Talk through your next move.'}</p>}
          {error && <p role="alert" className="mt-6 max-w-xl rounded-xl border border-[#65333a] bg-[#26161b] px-4 py-3 text-sm text-[#fda4af]">{error}</p>}
        </div>
        <div className="shrink-0 px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 sm:px-8 sm:pb-8">
          <div className="mx-auto flex w-fit max-w-full items-center gap-5">
            {active ? <>
              <Control label={muted ? 'Unmute' : 'Mute'} ariaLabel={muted ? 'Unmute microphone' : 'Mute microphone'} icon={muted ? 'mute' : 'mic'} pressed={muted} disabled={!connected} onClick={() => { const next = !muted; setMuted(next); void session.current?.setMuted(next).catch(() => setError('The microphone could not change state. End and reconnect the call.')); }} />
              <Control label={paused ? 'Resume' : 'Pause'} ariaLabel={paused ? 'Resume mentor' : 'Pause mentor'} icon={paused ? 'play' : 'pause'} pressed={paused} disabled={!connected || (!paused && !replying)} onClick={() => { void session.current?.setPaused(!paused).catch(() => setError('The mentor’s voice could not change state. End and reconnect the call.')); }} />
              <button aria-label="End call" onClick={() => session.current?.stop()} className="group flex w-14 flex-col items-center gap-2 bg-[#0c0c0e] text-[10px] text-[#a1a1aa]">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#ed3b4d] text-white transition-colors group-hover:bg-[#ff5363]"><CallIcon name="hangup" size={22} /></span>End call
              </button>
            </> : <button onClick={() => setSetup(true)} className="flex h-11 items-center gap-2.5 rounded-full bg-[#f4f4f5] px-6 text-[13px] font-medium text-[#18181b] transition-colors hover:bg-white"><CallIcon size={16} />{ready ? state === 'ended' ? 'Call again' : 'Start call' : 'Set up call'}</button>}
          </div>
          {connected && <form className="mx-auto mt-5 flex max-w-[440px] items-center gap-2 rounded-2xl border border-[#29292e] bg-[#111113] p-1.5" onSubmit={event => { event.preventDefault(); if (text.trim()) { setError(''); void session.current?.send(text); setText(''); } }}>
            <button type="button" aria-label="Attach pictures or video to call" title="Attach pictures or video" onClick={() => openWorkspace('attachments')} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-zinc-300 hover:bg-[#222225]"><CallIcon name="attach" size={19} /></button>
            <input ref={inputRef} aria-label="Type during call" value={text} maxLength={12000} onChange={event => setText(event.target.value)} placeholder="Or type a message…" className="min-w-0 flex-1 bg-[#111113] py-2 text-[13px] text-[#e4e4e7] outline-none placeholder:text-[#85858f]" />
            <button aria-label="Send" disabled={!text.trim()} className="chat-primary-action grid h-8 w-8 shrink-0 place-items-center rounded-xl"><CallIcon name="send" size={17} /></button>
          </form>}
          <p className="mx-auto mt-4 max-w-lg text-center text-[10px] leading-relaxed text-[#85858f]">{active ? 'Pause for a reply · Headphones recommended · Closing this tab ends the call' : 'Your microphone stays off until you start.'}</p>
          {(active || state === 'ended') && <details className="mx-auto mt-3 max-w-lg text-center text-xs text-muted">
            <summary className="cursor-pointer">Estimated call cost · {costLabel(total)} USD</summary>
            <p className="mt-3 text-[11px] leading-relaxed">{FISH_VOICE_INFO.billingDisclosure} AI replies are billed separately by your AI provider.</p>
            <dl className="mx-auto mt-3 max-w-xs space-y-1.5 text-[11px]">
              <div className="flex justify-between"><dt>AI replies</dt><dd>{costLabel(llmCost)}</dd></div>
              <div className="flex justify-between"><dt>Fish speech</dt><dd>{costLabel(speechCost)}</dd></div>
              <div className="flex justify-between"><dt>Transcription</dt><dd>{costLabel(recognitionCost)}</dd></div>
            </dl>
            <p className="mt-3 text-[10px] leading-relaxed text-dim">Estimates use provider token usage when returned, otherwise the prompt and reply allowance. Interrupted requests can still be billed. Unknown prices stay unavailable. Optional search charges and account discounts are excluded. Check your provider’s invoice for the final amount.{settings.callTranscription === 'fish' && ' Transcription bills connected time, including mute and silence.'}</p>
          </details>}
          {timing && <details className="mx-auto mt-3 max-w-lg text-center text-[10px] text-dim"><summary className="cursor-pointer">{settings.callTranscription === 'fish' ? 'Transcript to first audio' : 'Last reply started in'} {(timing.totalMs / 1000).toFixed(1)}s</summary><p className="mt-2">{settings.callTranscription === 'fish' ? 'Live transcription · ' : `Recognition ${(timing.recognitionMs / 1000).toFixed(1)}s · `}AI to first spoken phrase {(timing.replyMs / 1000).toFixed(1)}s · Fish audio {(timing.speechMs / 1000).toFixed(1)}s</p></details>}
        </div>
      </main>
      {setup ? <aside aria-label="Voice call setup" className="mx-auto mb-5 min-h-0 w-[calc(100%-24px)] max-w-[560px] overflow-y-auto rounded-2xl border border-[#29292e] bg-[#111113] p-5 text-text sm:mb-8 sm:p-8">
        <FishVoiceSetup founder={founder} participants={people} history={messages} mode={mode} appProfile={appProfile} onStart={start} onCancel={close} />
      </aside>
        : captions && <aside className={`mb-5 min-h-0 flex-col rounded-2xl border border-[#29292e] bg-[#111113] lg:mr-5 lg:flex lg:w-[320px] lg:flex-none ${mobileHistory ? 'mx-4 flex flex-1 lg:ml-0' : 'hidden'}`} aria-label="Call transcript">
          <div className="flex items-center justify-between border-b border-[#242428] px-5 py-5"><div><h3 className="text-[13px] font-medium">Transcript</h3><p className="mt-1 text-[11px] text-[#85858f]">Saved to this chat</p></div><ShareChat threadId={threadId} host={founder.slug} messages={messages} /></div>
          {threadId && <ChatSyncControl slug={founder.slug} id={threadId} />}
          {checkIn && <div className="border-b border-[#242428] p-4"><CheckInCard link={checkIn} compact /></div>}
          <div ref={scroll} className="min-h-0 flex-1 space-y-7 overflow-y-auto p-5">{messages.length ? messages.map((message, i) => <div key={i}>
            <p className="mb-2 text-[11px] font-medium text-[#85858f]">{speaker(message)}{message.replyStatus === 'stopped' ? ' · interrupted' : message.replyStatus === 'error' ? ' · incomplete' : ''}{message.role === 'assistant' && message.callVisual && <CallVisualSource visual={message.callVisual} />}</p>
            {message.images?.length ? <div className="mb-2 flex gap-2 overflow-x-auto">{message.images.map(image => <ImageZoom key={image.id} src={image.dataUrl} download={image.name} label={image.name} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.dataUrl} alt={image.name} className="h-20 w-20 rounded-lg border border-[#35353c] bg-[#151517] object-contain" />
            </ImageZoom>)}</div> : message.imageNames?.length ? <p className="mb-2 text-xs text-zinc-400">Earlier pictures need reattaching to review again.</p> : null}
            {message.video?.previewUrl && <VideoPlayer src={message.video.previewUrl} audioSrc={message.video.audioPreviewUrl} label={`Attached video ${message.video.name}`} className="mb-2 max-h-48 rounded-lg" />}
            {message.video && <div className="mb-2 rounded-xl border border-[#35353c] bg-[#151517] p-3"><p className="break-words text-xs text-zinc-200">{message.video.name} · {videoTime(message.video.duration)}</p><p className="mt-1 text-xs leading-relaxed text-zinc-400">{message.video.times.length} sampled frames{message.video.transcript ? ' · transcript included' : ' · no transcript'}</p></div>}
            {message.videoName && !message.video && <p className="mb-2 break-words text-xs text-zinc-400">Earlier video: {message.videoName}. Reattach to review again.</p>}
            {message.role === 'assistant' ? <ReplyContent text={splitReply(message.content).text || '…'} roster={roster} pending={message.replyStatus === 'pending'} />
              : <p className="whitespace-pre-wrap rounded-xl bg-[#202023] px-3.5 py-2.5 text-[13px] leading-[1.8] text-[#e4e4e7]">{message.content || '…'}</p>}
            {message.backupModel && <p className="text-xs text-muted">Using backup · {message.backupModel}</p>}
            {message.callDisplay && <ReplyContent text={message.callDisplay} roster={roster} />}
            {message.role === 'user' && <WebLookupSources lookup={message.webLookup} />}
            {message.role === 'assistant' && message.callVisual && <CallVisualCard visual={message.callVisual} />}
            {message.replyStatus === 'error' && message.replyError && <p className="mt-2 text-xs leading-relaxed text-rose-300">{message.replyError}</p>}
            {message.role === 'assistant' && message.content && (!message.replyStatus || message.replyStatus === 'complete') && <MentorReplyActions origin={{ hostSlug: founder.slug, chatId: threadId, messageIndex: i }} team={people.map(person => person.slug)} founder={roster.find(p => p.slug === (message.personaSlug || founder.slug)) || founder}
              onPrepare={connected ? prompt=>{if(text.trim())return false;setText(prompt);return true;} : undefined} text={splitReply(message.content).text} app={messages.slice(0, i).findLast(m => m.role === 'user')?.appContext} />}
            {connected && (message.replyStatus === 'stopped' || message.replyStatus === 'error') && <button type="button" disabled={state !== 'listening'} onClick={() => { setError(''); void session.current?.retry(i); }}
              className="mt-2 text-xs text-muted underline disabled:opacity-40">Retry this mentor</button>}
            {i === messages.length - 1 && designInvitation && <div className="mt-3">{designInvitation}</div>}
            {i === messages.length - 1 && suggestions.length > 0 && <FollowupQuestions inCall
              suggestions={suggestions} value={text} onChoose={draftQuestion} />}
          </div>) : <p className="text-[13px] leading-relaxed text-[#85858f]">Start with what’s on your mind. Your conversation will appear here.</p>}</div>
        </aside>}
    </div>
    {workspace === 'attachments' ? connected && <CallAttachmentDialog history={messages} appProfile={appProfile} connection={activeConnection(settings)} initialText={text} error={error} notice={attachmentNotice} fast={settings.callTranscription === 'fish'}
      onSend={async (content, attachments, onSent, progress) => { setError(''); await pauseOperation.current; await session.current?.sendWithAttachments(content, attachments, onSent, progress); }}
      onCancelSend={() => session.current?.interrupt()} onClose={sent => { if (sent) setText(''); closeWorkspace(); }} />
      : workspace && <CallWorkspaceDialog initialTab={workspace} founder={founder} people={people} roster={roster} appProfile={appProfile} question={lastQuestion} connected={connected} fast={settings.callTranscription === 'fish'} onAppChange={onAppChange} onPeopleChange={onPeopleChange} onClose={closeWorkspace} />}
  </dialog>;
}
function Control({ label, ariaLabel, icon, onClick, disabled, pressed }: { label: string; ariaLabel: string; icon: 'mute' | 'mic' | 'pause' | 'play'; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return <button aria-label={ariaLabel} aria-pressed={pressed} disabled={disabled} onClick={onClick} className="group flex w-14 flex-col items-center gap-2 bg-[#0c0c0e] text-[10px] text-[#a1a1aa] disabled:opacity-35">
    <span className={`grid h-14 w-14 place-items-center rounded-full border transition-colors ${pressed ? 'border-[#71717a] bg-[#303035] text-white' : 'border-[#35353a] bg-[#202023] text-[#e4e4e7] group-hover:bg-[#303035]'}`}><CallIcon name={icon} size={21} /></span>{label}
  </button>;
}
