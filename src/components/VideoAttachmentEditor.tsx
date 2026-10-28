"use client";

import { useEffect, useRef, useState } from 'react';
import { transcribeVideo } from '@/lib/video-transcription';
import { MAX_TRANSCRIPT_CHARS, videoTime, type PreparedVideo, type VideoReviewType } from '@/lib/video-types';

export function VideoAttachmentEditor({video,onChange,onRemove,onBusy}: {video:PreparedVideo;onChange:(video:PreparedVideo)=>void;onRemove:()=>void;onBusy:(busy:boolean)=>void}) {
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const abort=useRef<AbortController|null>(null);
  const current=useRef(video); const change=useRef(onChange); const notify=useRef(onBusy);
  useEffect(()=>{current.current=video;change.current=onChange;notify.current=onBusy;},[video,onChange,onBusy]);
  async function transcribe() {
    abort.current?.abort();
    const controller=new AbortController();abort.current=controller;
    setBusy(true);notify.current(true);
    try {
      const transcript=await transcribeVideo(current.current.file,controller.signal,setStatus);
      if(!controller.signal.aborted) {
        change.current({...current.current,transcript,transcriptSource:transcript?'automatic':'none'});
        setStatus(transcript?'Automatic transcript — check names and wording before sending.':'No transcript detected. Add spoken lines if needed; a blank transcript does not prove silence.');
      }
    } catch(e) {if(!controller.signal.aborted) setStatus((e as Error).message);}
    finally {if(abort.current===controller){setBusy(false);notify.current(false);abort.current=null;}}
  }
  const start = useRef(transcribe);
  useEffect(()=>{
    const timer = window.setTimeout(()=>{if (!current.current.transcript) void start.current();},0);
    return ()=>{window.clearTimeout(timer);abort.current?.abort();notify.current(false);};
  },[]);
  return <div className="mb-3 rounded-2xl border border-line bg-panel p-3 text-xs">
    <div className="flex items-start gap-3">
      <video src={video.previewUrl} controls playsInline preload="metadata" className="max-h-40 w-32 shrink-0 rounded-lg bg-black" aria-label={`Preview ${video.name}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium" title={video.name}>{video.name}</p>
        <p className="mt-1 text-dim">{videoTime(video.duration)} · {video.width} × {video.height}</p>
        <p className="mt-2 text-muted">{video.times.length} timestamped samples + opening close-ups. {video.transcript ? "Speech transcript included." : "Visual review; audio is not heard."}</p>
      </div>
      <button type="button" onClick={()=>{abort.current?.abort();onRemove();}} aria-label={`Remove video ${video.name}`} className="rounded px-2 py-1 text-muted hover:bg-white/10">×</button>
    </div>
    <label className="mt-3 block text-muted">Review focus<select aria-label="Video review focus" value={video.reviewType} onChange={e=>onChange({...video,reviewType:e.target.value as VideoReviewType})} className="ml-2 max-w-full rounded border border-line bg-bg px-2 py-1.5 text-text"><option value="auto">Let the persona decide</option><option value="ugc">UGC / marketing</option><option value="onboarding">App onboarding / paywall</option><option value="general">Other / launch video</option></select></label>
    <details className="mt-3" open={busy || undefined}>
      <summary className="cursor-pointer text-muted">{video.transcript ? "Speech transcript ready — view or correct" : "Speech transcript for hook & script feedback"}</summary>
      <p className="mt-2 text-[11px] text-dim">Transcribe on your device (about 100 MB download on first use), or paste spoken lines. This doesn’t analyze music or sound quality.</p>
      <div className="my-2 flex gap-2">
        <button type="button" onClick={()=>void transcribe()} disabled={busy} className="rounded-lg border border-line px-3 py-2 disabled:opacity-40">Transcribe speech locally</button>
        {busy && <button type="button" onClick={()=>{abort.current?.abort();setStatus('Transcription skipped. Continue with visuals, or paste spoken lines below.');}} className="text-sauce">Skip transcription</button>}
      </div>
      {status && <p role="status" className="mb-2 text-[11px] text-muted">{status}</p>}
      <textarea aria-label="Video speech transcript" value={video.transcript} disabled={busy} maxLength={MAX_TRANSCRIPT_CHARS} onChange={e=>onChange({...video,transcript:e.target.value,transcriptSource:e.target.value?'provided':'none'})} placeholder="Paste spoken lines here. Timestamps help." rows={3} className="w-full resize-y rounded-lg border border-line bg-bg p-2 text-text outline-none focus:border-sauce/50" />
    </details>
  </div>;
}
