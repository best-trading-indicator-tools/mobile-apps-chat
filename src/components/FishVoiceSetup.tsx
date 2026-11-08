"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import { activeConnection, getSettings, useSettings, writeSettings } from './settings-store';
import { decodeVoiceFile, LocalCallTranscriber, voiceClip } from '@/lib/voice-audio';
import { PREPARED_VOICES, mentorVoiceFor, GENERIC_VOICE } from '@/lib/prepared-voices';
import type { FishModel, MentorVoice } from '@/lib/voice';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';
import { CallProviderStep } from './CallProviderStep';
import { CallCostPreview } from './CallCostPreview';
import type { HistoryMessage } from '@/lib/chat-history';
import type { AppProfile } from '@/lib/app-profile';
import { PROVIDERS } from '@/lib/provider-catalog';
import { asrCost, costLabel } from '@/lib/voice-cost';
import { publicMode } from '@/lib/mode-catalog';
import { Avatar } from './Avatar';

const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-sm text-text outline-none focus:border-sauce';
export function FishVoiceSetup({ founder: host, participants, history, mode, appProfile, onStart, onCancel }: { founder: Founder; participants?: Founder[]; history: HistoryMessage[]; mode: string; appProfile?: AppProfile; onStart: () => void; onCancel: () => void }) {
  const people = useMemo(() => [host, ...(participants || [])].filter((person, index, all) => all.findIndex(p => p.slug === person.slug) === index).slice(0, 8), [host, participants]);
  const [selectedSlug, setSelectedSlug] = useState(host.slug);
  const founder = people.find(person => person.slug === selectedSlug) || host;
  const settings = useSettings(), voice = mentorVoiceFor(founder.slug, settings.mentorVoices), prepared = PREPARED_VOICES[founder.slug];
  const missing = people.filter(person => !mentorVoiceFor(person.slug, settings.mentorVoices));
  const connection = activeConnection(settings);
  const [step, setStep] = useState(() => !connection ? 0 : !settings.fishKey ? 1 : missing.length || people.length > 1 ? 2 : 3);
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block: 'nearest' }); }, [step]);
  const [key, setKey] = useState(''), [voiceId, setVoiceId] = useState(voice?.id || ''), [error, setError] = useState('');
  const [busy, setBusy] = useState(''), [audio, setAudio] = useState<AudioBuffer>(), [filename, setFilename] = useState('');
  const [start, setStart] = useState(0), [duration, setDuration] = useState(20), [transcript, setTranscript] = useState('');
  const [preview, setPreview] = useState(''), [showEditor, setShowEditor] = useState(false);
  const abort = useRef<AbortController | null>(null), generation = useRef(0), pending = useRef(false);
  const localSpeech = useRef<LocalCallTranscriber | null>(null);
  useEffect(() => () => { generation.current++; abort.current?.abort(); localSpeech.current?.dispose(); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function request(path: string, body?: object | FormData, apiKey = settings.fishKey) {
    const controller = new AbortController(); abort.current = controller;
    const res = await fetch(`/api/voice/${path}`, { method: 'POST', signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}`, ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }) },
      ...(body ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}) });
    const data = await res.json(); controller.signal.throwIfAborted();
    if (!res.ok) throw new Error(data.error || 'The voice connection could not be completed.');
    return data;
  }
  async function task(label: string, work: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true; setBusy(label); setError('');
    const current = ++generation.current;
    try { await work(); } catch (error) { if (current === generation.current) setError((error as Error).message); }
    finally { if (current === generation.current) { setBusy(''); pending.current = false; } }
  }
  function saveVoice(value: MentorVoice) {
    if (abort.current?.signal.aborted) return;
    const current = getSettings(); writeSettings({ ...current, mentorVoices: { ...current.mentorVoices, [founder.slug]: value } }); setVoiceId(value.id); setShowEditor(false);
  }
  async function selectSample(blob: Blob, words: string) {
    const version = generation.current, bytes = new Uint8Array(await blob.arrayBuffer());
    if (!words.trim()) {
      const worker = new LocalCallTranscriber(setBusy); localSpeech.current = worker;
      try {
        await worker.ready;
        const samples = new Float32Array((bytes.length - 44) / 2), view = new DataView(bytes.buffer);
        for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(44 + i * 2, true) / 32768;
        words = (await worker.transcribe(samples)).trim();
      } finally { worker.dispose(); localSpeech.current = null; }
    }
    if (version !== generation.current) return;
    if (!words.trim()) throw new Error('The words could not be transcribed. Enter the exact sample text and try again.');
    let binary = ''; for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    setTranscript(words);
    saveVoice({ id: crypto.randomUUID(), title: `${founder.name} · your voice sample`, kind: 'sample', audio: btoa(binary), transcript: words });
  }
  return <div className="space-y-5">
    <div ref={heading} tabIndex={-1} className="outline-none">
      <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Call setup · Step {step + 1} of 4</p>
      <ol aria-label="Call setup progress" className="mt-5 grid grid-cols-4 gap-3">{['AI provider', 'Fish Audio', 'Voice', 'Microphone'].map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>
        <div className={`h-0.5 rounded-full ${index <= step ? 'bg-zinc-100' : 'bg-zinc-800'}`} /><span className={`mt-2 block text-[10px] ${index === step ? 'text-text' : 'text-dim'}`}>{label}</span>
      </li>)}</ol>
    </div>
    {step === 0 && <CallProviderStep onContinue={() => setStep(1)} />}
    {step === 1 && <section>
      <h3 className="text-2xl font-medium tracking-tight">Now, the voice.</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">Fish Audio turns the AI’s written answer into speech. It needs its own API key, separate from your {connection ? PROVIDERS[connection.provider].label : 'AI provider'} key.</p>

      <div className="mt-5 flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">Fish Audio connection</h4>{settings.fishKey && <button disabled={!!busy} onClick={() => writeSettings({ ...getSettings(), fishKey: undefined })} className="text-xs text-muted underline underline-offset-4">Disconnect</button>}</div>
      {settings.fishKey ? <p className="mt-2 text-xs text-good">Your Fish key is connected in this browser.</p> : <>
        <label className="mt-3 block text-xs text-muted">Your Fish Audio API key<input aria-label="Fish Audio API key" type="password" autoComplete="off" spellCheck={false} value={key} onChange={event => setKey(event.target.value)} className={field} placeholder="Paste your Fish Audio key" disabled={!!busy} /></label>
        <button disabled={!!busy || !key.trim()} onClick={() => void task('Connecting Fish Audio…', async () => { await request('connect', undefined, key.trim()); if (!abort.current?.signal.aborted) { writeSettings({ ...getSettings(), fishKey: key.trim() }); setKey(''); } })} className="mt-3 w-full rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-semibold text-[#18181b] hover:bg-white disabled:opacity-40">Connect Fish Audio</button>
        <p className="mt-2 text-xs leading-relaxed text-dim">Saved in this browser until you disconnect it, and forwarded through Sauce to Fish. <a href="https://fish.audio/app/api-keys" target="_blank" rel="noreferrer" className="text-muted underline underline-offset-4">Get a key ↗</a></p>
      </>}
      <label className="mt-3 block text-xs text-muted">Speech model<select value={settings.fishModel || 's2.1-pro-free'} disabled={!!busy} onChange={event => writeSettings({ ...getSettings(), fishModel: event.target.value as FishModel })} className={field}><option value="s2.1-pro-free">S2.1 Pro Free · $0 speech generation</option><option value="s2.1-pro">S2.1 Pro · paid, priority performance</option></select></label>
      <p className="mt-2 text-[11px] leading-relaxed text-dim">Currently free through {fish.freeThrough}, with no latency guarantee. Paid speech: $15 per million UTF-8 bytes. Local microphone transcription is free. <a href={fish.pricingUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Current Fish pricing ↗</a></p>
      <div className="mt-4 rounded-xl border border-line bg-bg p-3 text-xs leading-relaxed text-muted">
        <p className="font-medium text-text">Planning to use Fast? Fund your Fish API balance.</p>
        <p className="mt-2">{fish.fastCreditNotice} {fish.billingDisclosure} No Fish subscription is required.</p>
        <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-text underline underline-offset-4">Add API credit on Fish ↗</a>
      </div>
      {settings.fishKey && <button onClick={() => setStep(2)} disabled={!!busy} className="mt-6 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900">Continue to voice →</button>}
    </section>}
    {step === 2 && <section>
      {people.length > 1 && <div className="mb-6">
        <h3 className="text-2xl font-medium tracking-tight">Meet your call team.</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">One mentor answers by default. Say one or more names to ask only those mentors, in the order you name them. Whole team includes everyone when you do not name anyone. Each person uses their own voice and your one Fish connection.</p>
        <div role="group" aria-label="Team voice setup" className="mt-4 space-y-2">{people.map(person => <button type="button" key={person.slug} disabled={!!busy} aria-pressed={founder.slug === person.slug} onClick={() => { generation.current++; abort.current?.abort(); abort.current = null; setSelectedSlug(person.slug); setVoiceId(mentorVoiceFor(person.slug, settings.mentorVoices)?.id || ''); setShowEditor(false); setAudio(undefined); setFilename(''); setTranscript(''); setPreview(''); setError(''); }} className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left text-sm ${founder.slug === person.slug ? 'border-zinc-500 bg-[#202023]' : 'border-line bg-bg'}`}><span className="flex min-w-0 items-center gap-3"><Avatar src={person.avatar} name={person.name} size={36} /><span className="min-w-0">{person.name}</span></span><span className="shrink-0 text-xs text-muted">{mentorVoiceFor(person.slug, settings.mentorVoices)?.kind === 'generic' ? 'Generic voice' : 'Voice ready'}</span></button>)}</div>
      </div>}
      <div className="flex items-center justify-between gap-3"><h3 className="text-2xl font-medium tracking-tight">{people.length > 1 ? founder.name : 'Choose the voice.'}</h3>{voice && <span className="text-xs text-good">Ready</span>}</div>
      {voice && <div className="mt-3"><p className="text-sm text-muted">{voice.title}</p>{voice.kind === 'generic' && <p className="mt-2 text-xs leading-relaxed text-dim">A generic AI voice is ready. A usable founder recording isn’t available here yet; this does not imitate {founder.name}’s voice.</p>}<button onClick={() => setShowEditor(!showEditor)} disabled={!!busy} className="mt-2 text-xs text-sauce underline underline-offset-4">{showEditor ? 'Keep this voice' : 'Change voice'}</button></div>}
      {(!voice || showEditor) && <div className="mt-3 space-y-4">
        {prepared && <div className="rounded-xl border border-[#36363d] bg-[#1b1b1f] p-3">
          <p className="text-sm font-medium text-[#f4f4f5]">A sample from {founder.name}’s real voice</p>
          <a href={prepared.source} target="_blank" rel="noreferrer" className="mt-1 block text-xs text-[#a1a1aa] underline underline-offset-4">{prepared.title} · {prepared.interval} ↗</a>
          <audio controls preload="none" src={prepared.audio} className="mt-3 h-9 w-full" aria-label={`${founder.name} original voice sample`} />
          <button disabled={!settings.fishKey || !!busy} onClick={() => saveVoice({ id: founder.slug, title: `${founder.name} · original video sample`, kind: 'prepared' })} className="mt-3 w-full rounded-xl bg-[#f4f4f5] px-3 py-2.5 text-sm font-semibold text-[#18181b] disabled:opacity-40">Use this real voice</button>
          <p className="mt-2 text-[11px] text-[#a1a1aa]">Instant cloning from this reference. No stored-model setup needed.</p>
        </div>}
        <details open={!prepared}><summary className="cursor-pointer text-sm text-muted">Clone from a podcast or short video</summary>
          <p className="mt-2 text-xs leading-relaxed text-dim">Upload a recording, then pick 10–30 seconds where only {founder.name} speaks. Clear speech without music works best. Audio is extracted on your device.</p>
          <label className="mt-3 block text-xs text-muted">Audio or video clip<input type="file" aria-label="Voice reference recording" accept="audio/*,video/mp4,video/quicktime,video/webm" disabled={!!busy} className="mt-2 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-panel-strong file:px-3 file:py-2 file:text-text" onChange={event => {
            const file = event.target.files?.[0]; if (!file) return;
            void task('Extracting the audio…', async () => { const version = generation.current; const decoded = await decodeVoiceFile(file); if (version !== generation.current) return; setAudio(decoded); setFilename(file.name); setStart(0); setDuration(Math.min(20, Math.floor(decoded.duration))); setTranscript(''); setPreview(''); });
          }} /></label>
          {audio && <div className="mt-3 space-y-3">
            <p className="truncate text-xs text-dim">{filename} · {Math.round(audio.duration)} seconds</p>
            <div className="grid grid-cols-2 gap-3"><label className="text-xs text-muted">Start (seconds)<input type="number" min="0" step="0.1" aria-label="Sample start seconds" value={start} onChange={event => { setStart(Number(event.target.value)); setPreview(''); }} className={field} /></label><label className="text-xs text-muted">Length (seconds)<input type="number" min="10" max="30" step="0.1" aria-label="Sample duration seconds" value={duration} onChange={event => { setDuration(Number(event.target.value)); setPreview(''); }} className={field} /></label></div>
            <button disabled={!!busy} onClick={() => void task('Preparing preview…', async () => { const version = generation.current, blob = await voiceClip(audio, start, duration); if (version === generation.current) setPreview(URL.createObjectURL(blob)); })} className="text-xs text-sauce underline underline-offset-4">Preview selected audio</button>
            {preview && <audio controls src={preview} className="h-9 w-full" />}
            <label className="block text-xs text-muted">Exact words in this sample (optional)<textarea value={transcript} onChange={event => setTranscript(event.target.value)} maxLength={5000} rows={3} className={field} placeholder="Transcribed on your device if left empty." /></label>
            <button disabled={!settings.fishKey || !!busy} onClick={() => void task('Preparing the voice reference…', async () => { const version = generation.current, blob = await voiceClip(audio, start, duration); if (version === generation.current) await selectSample(blob, transcript); })} className="w-full rounded-xl bg-[#f4f4f5] px-3 py-2.5 text-sm font-semibold text-[#18181b] disabled:opacity-40">Use this voice sample</button>
            <p className="text-[11px] leading-relaxed text-dim">This clip stays in tab memory and is sent to Fish with each spoken reply for instant cloning. Reloading clears uploaded clips. Fish’s processing and retention policies apply.</p>
          </div>}
        </details>
        <button type="button" disabled={!!busy} onClick={() => saveVoice(GENERIC_VOICE)} className="text-xs text-muted underline underline-offset-4">Use a generic AI voice</button><details><summary className="cursor-pointer text-sm text-muted">Already have a Fish voice?</summary><label className="mt-3 block text-xs text-muted">Voice ID<input aria-label="Fish voice ID" value={voiceId} onChange={event => setVoiceId(event.target.value)} className={field} placeholder="Paste the voice ID from Fish" /></label><button disabled={!settings.fishKey || !voiceId.trim() || !!busy} onClick={() => void task('Checking your voice…', async () => saveVoice(await request('model', { id: voiceId.trim() }))) } className="mt-3 text-sm text-sauce underline underline-offset-4 disabled:opacity-40">Connect voice</button></details>
      </div>}
      {missing.length > 0 && people.length > 1 && <p className="mt-4 text-xs text-muted">Add a voice for {missing.map(person => person.name).join(', ')} to continue. Prepared samples are selected automatically where available.</p>}
      {missing.length === 0 && <button onClick={() => setStep(3)} disabled={!!busy} className="mt-6 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900">Continue to microphone →</button>}
    </section>}
    {step === 3 && <section>
      <div className="v-ready-mentor"><Avatar src={host.avatar} name={host.name} size={60} /><div><h3>{host.name}</h3><p>{people.length>1 ? people.length+' AI mentors' : 'AI mentor'} · {publicMode(mode).label} mode</p></div></div>
      <fieldset className="v-transcription"><legend>Transcription</legend><p>Choose how Sauce hears your questions.</p>
        {([{ id: 'fish', title: 'Fast', price: costLabel(asrCost(3600)) + ' / hour', detail: 'Fish transcribes as you speak. Shorter pauses.' }, { id: 'local', title: 'Local', price: 'Free', detail: 'Audio stays on this device for transcription. Replies take longer.' }] as const).map(option => <label key={option.id} data-selected={(settings.callTranscription || 'local') === option.id}>
          <input type="radio" name="call-transcription" value={option.id} checked={(settings.callTranscription || 'local') === option.id} onChange={()=>writeSettings({...getSettings(),callTranscription:option.id})} />
          <span><b>{option.title}</b><small>{option.detail}</small></span><strong>{option.price}</strong>
        </label>)}
      </fieldset>
      <details className="mt-4 text-xs text-muted"><summary className="cursor-pointer">Your connections · {connection ? PROVIDERS[connection.provider].label : 'AI provider'} + Fish Audio</summary><dl className="mt-2 divide-y divide-line text-xs">
        <div className="flex justify-between gap-4 py-3"><dt className="text-muted">AI provider</dt><dd>{connection ? PROVIDERS[connection.provider].label : 'Not connected'}</dd></div>
        <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Speech</dt><dd>{settings.fishModel === 's2.1-pro' ? 'Fish S2.1 Pro · paid' : 'Fish S2.1 Pro Free'}</dd></div>
        <div className="py-3"><dt className="text-muted">Voices</dt><dd className="mt-1">{people.map(person => `${person.name}: ${mentorVoiceFor(person.slug, settings.mentorVoices)?.title || 'Not set'}`).join(' · ')}</dd></div>
      </dl></details>
      <details className="v-cost-details"><summary>Connections, rates and billing details</summary>
        <CallCostPreview key={`${connection?.provider}:${connection?.model}`} settings={settings} history={history} slug={host.slug} participants={people.map(person => person.slug)} mode={mode} appProfile={appProfile} />
      </details>
      <div className="v-cost-summary"><span>10 min of {settings.callTranscription === 'fish' ? 'Fast' : 'Local'} transcription</span><strong>{costLabel(asrCost(settings.callTranscription === 'fish' ? 600 : 0))}</strong></div>
      <p className="v-cost-note">{settings.callTranscription === 'fish' ? 'Fish bills connected time, including silence and mute. Hang up to stop billing.' : 'Local transcription has no transcription charge.'} AI replies{settings.fishModel === 's2.1-pro' ? ' and your selected speech model are' : ' are'} billed separately.</p>
      <button onClick={onStart} disabled={!connection || !settings.fishKey || missing.length > 0} className="v-start">{settings.callTranscription === 'fish' ? 'Start Fast call · billed by Fish' : 'Start Local call'}</button>
      <p className="mt-3 text-xs leading-relaxed text-dim">Allow microphone access when prompted. Headphones recommended. AI simulation; closing this tab ends the call.</p>
    </section>}
    <div className="flex items-center justify-between border-t border-line pt-4">
      {step > 0 ? <button disabled={!!busy} onClick={() => { setStep(step - 1); setError(''); }} className="py-2 text-sm text-muted hover:text-white">← Back</button> : <span />}
      <button onClick={onCancel} className="py-2 text-sm text-muted hover:text-white">Return to text chat</button>
    </div>
    <p className="text-[11px] leading-relaxed text-dim">Independent recommendation; Sauce is not affiliated with Fish Audio. <a href="/voice" target="_blank" rel="noreferrer" className="text-muted underline underline-offset-4">Voice-mode guide, free tier & privacy ↗</a></p>
    {busy && <p role="status" className="text-sm text-muted">{busy}</p>}
    {error && <p role="alert" className="rounded-xl border border-[#65333a] bg-[#26161b] p-3 text-xs leading-relaxed text-[#fda4af]">{error}</p>}
  </div>;
}
