"use client";

import { useEffect, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import { activeConnection, getSettings, openSettings, useSettings, writeSettings } from './settings-store';
import { decodeVoiceFile, LocalCallTranscriber, voiceClip } from '@/lib/voice-audio';
import { PREPARED_VOICES } from '@/lib/prepared-voices';
import type { FishModel, MentorVoice } from '@/lib/voice';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';

const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-sm text-text outline-none focus:border-sauce';
export function FishVoiceSetup({ founder, onCloseForSettings }: { founder: Founder; onCloseForSettings: () => void }) {
  const settings = useSettings(), voice = settings.mentorVoices?.[founder.slug], prepared = PREPARED_VOICES[founder.slug];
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
    <div><p className="text-[11px] uppercase tracking-[0.18em] text-dim">Call setup</p><h3 className="mt-1 text-xl font-semibold">Make it a conversation.</h3><p className="mt-2 text-sm leading-relaxed text-muted">Connect once per tab. Prepared voices and Fish voice IDs stay selected on this device; uploaded clips stay in this tab only.</p></div>
    <section className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">1. The conversation</h4><span className={`text-xs ${activeConnection(settings) ? 'text-good' : 'text-dim'}`}>{activeConnection(settings) ? 'Connected' : 'Not connected'}</span></div>
      <p className="mt-2 text-xs leading-relaxed text-muted">Uses your selected AI provider and this chat’s mentor research. Its usual API charges apply.</p>
      {!activeConnection(settings) && <button onClick={() => { onCloseForSettings(); openSettings(); }} className="mt-3 text-sm font-medium text-sauce underline underline-offset-4">Connect an AI provider →</button>}
    </section>
    <section className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">2. Fish Audio</h4>{settings.fishKey && <button disabled={!!busy} onClick={() => writeSettings({ ...getSettings(), fishKey: undefined })} className="text-xs text-muted underline underline-offset-4">Disconnect</button>}</div>
      {settings.fishKey ? <p className="mt-2 text-xs text-good">Your Fish key is connected for this tab.</p> : <>
        <label className="mt-3 block text-xs text-muted">Your Fish Audio API key<input aria-label="Fish Audio API key" type="password" autoComplete="off" spellCheck={false} value={key} onChange={event => setKey(event.target.value)} className={field} placeholder="Paste your Fish Audio key" disabled={!!busy} /></label>
        <button disabled={!!busy || !key.trim()} onClick={() => void task('Connecting Fish Audio…', async () => { await request('connect', undefined, key.trim()); if (!abort.current?.signal.aborted) { writeSettings({ ...getSettings(), fishKey: key.trim() }); setKey(''); } })} className="mt-3 w-full rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-semibold text-[#18181b] hover:bg-white disabled:opacity-40">Connect Fish Audio</button>
        <p className="mt-2 text-xs leading-relaxed text-dim">Held in this tab’s memory and forwarded through Sauce to Fish. <a href="https://fish.audio/app/api-keys" target="_blank" rel="noreferrer" className="text-muted underline underline-offset-4">Get a key ↗</a></p>
      </>}
      <label className="mt-3 block text-xs text-muted">Speech model<select value={settings.fishModel || 's2.1-pro-free'} disabled={!!busy} onChange={event => writeSettings({ ...getSettings(), fishModel: event.target.value as FishModel })} className={field}><option value="s2.1-pro-free">S2.1 Pro Free · $0 speech generation</option><option value="s2.1-pro">S2.1 Pro · paid, priority performance</option></select></label>
      <p className="mt-2 text-[11px] leading-relaxed text-dim">Currently free through {fish.freeThrough}, with no latency guarantee. Paid speech: $15 per million UTF-8 bytes. Local microphone transcription is free. <a href={fish.pricingUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Current Fish pricing ↗</a></p>
    </section>
    <section className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">3. {founder.name}’s voice</h4>{voice && <span className="text-xs text-good">Ready</span>}</div>
      {voice && <div className="mt-3"><p className="text-sm text-muted">{voice.title}</p><button onClick={() => setShowEditor(!showEditor)} disabled={!!busy} className="mt-2 text-xs text-sauce underline underline-offset-4">{showEditor ? 'Keep this voice' : 'Change voice'}</button></div>}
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
        <details><summary className="cursor-pointer text-sm text-muted">Already have a Fish voice?</summary><label className="mt-3 block text-xs text-muted">Voice ID<input aria-label="Fish voice ID" value={voiceId} onChange={event => setVoiceId(event.target.value)} className={field} placeholder="Paste the voice ID from Fish" /></label><button disabled={!settings.fishKey || !voiceId.trim() || !!busy} onClick={() => void task('Checking your voice…', async () => saveVoice(await request('model', { id: voiceId.trim() }))) } className="mt-3 text-sm text-sauce underline underline-offset-4 disabled:opacity-40">Connect voice</button></details>
      </div>}
    </section>
    <p className="text-[11px] leading-relaxed text-dim">Independent recommendation; Sauce is not affiliated with Fish Audio. <a href="/voice" target="_blank" rel="noreferrer" className="text-muted underline underline-offset-4">Voice-mode guide, free tier & privacy ↗</a></p>
    {busy && <p role="status" className="text-sm text-muted">{busy}</p>}
    {error && <p role="alert" className="rounded-xl border border-[#65333a] bg-[#26161b] p-3 text-xs leading-relaxed text-[#fda4af]">{error}</p>}
  </div>;
}
