"use client";

import { youtubePreviewUrl } from '@/lib/store-preview-types';
import { VideoPlayer } from './VideoPlayer';
import { useEffect, useRef, useState } from 'react';
import { analyzeVideoAudio } from '@/lib/video-transcription';
import { supportsAudioReview } from '@/lib/audio-types';
import { MAX_TRANSCRIPT_CHARS, VIDEO_REVIEW_TYPES, VIDEO_REVIEW_LABELS, videoTime, type PreparedVideo, type VideoReviewType } from '@/lib/video-types';

export function VideoAttachmentEditor({video,onChange,onRemove,onBusy,provider}: {video:PreparedVideo;onChange:(video:PreparedVideo)=>void;onRemove:()=>void;onBusy:(busy:boolean)=>void;provider?:string|null}) {
  const [status,setStatus]=useState('Checking audio automatically…');
  const [busy,setBusy]=useState(!video.audio);
  const [warning,setWarning]=useState('');
  const abort=useRef<AbortController|null>(null);
  const current=useRef(video); const change=useRef(onChange); const notify=useRef(onBusy);
  useEffect(()=>{current.current=video;change.current=onChange;notify.current=onBusy;},[video,onChange,onBusy]);
  async function checkAudio() {
    abort.current?.abort();
    const controller=new AbortController();abort.current=controller;
    setBusy(true);setWarning('');notify.current(true);
    try {
      const {warning:issue,...result}=await analyzeVideoAudio(current.current.audioFile || current.current.file,controller.signal,setStatus);
      if(!controller.signal.aborted) {
        change.current({...current.current,...result});
        setWarning(issue || '');
      }
    } catch(e) {if(!controller.signal.aborted) setWarning((e as Error).message);}
    finally {if(abort.current===controller){setBusy(false);notify.current(false);abort.current=null;}}
  }
  const start = useRef(checkAudio);
  useEffect(()=>{
    const timer = window.setTimeout(()=>{if (!current.current.audio) void start.current();},0);
    return ()=>{window.clearTimeout(timer);abort.current?.abort();notify.current(false);};
  },[]);
  const summary = video.transcript ? `${video.transcriptSource === 'provided' ? 'Speech transcript' : 'Speech transcribed automatically'} · included in your review` : video.audio?.speech === 'not-detected' ? 'No speech detected · no transcript needed' : 'No transcript available · you can still get feedback';
  return <div className="mb-3 rounded-2xl border border-line bg-panel p-3 text-xs">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <VideoPlayer src={video.previewUrl} audioSrc={video.audioPreviewUrl} label={`Preview ${video.name}`} className="col-span-2 max-h-48 w-full rounded-lg bg-black sm:col-span-1 sm:max-h-40 sm:w-32" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium" title={video.name}>{video.name}</p>
        <p className="mt-1 text-dim">{videoTime(video.duration)} · {video.width} × {video.height}</p>
        <p className="mt-2 text-muted">{youtubePreviewUrl(video.storePreviewUrl) ? "Store clip ready · full YouTube video not included. Send to analyze this excerpt." : video.storePreviewUrl ? "Store preview ready · sampled frames. Send to analyze." : "Ready to review."}</p>
        <p className="mt-2 text-muted">Feedback on what to keep, what to change and why.</p>
      </div>
      <button type="button" onClick={()=>{abort.current?.abort();onRemove();}} aria-label={`Remove video ${video.name}`} className="rounded px-2 py-1 text-muted hover:bg-panel-strong">×</button>
    </div>
    <label className="mt-3 block text-muted">Review focus<select aria-label="Video review focus" value={video.reviewType} onChange={e=>onChange({...video,reviewType:e.target.value as VideoReviewType})} className="mt-1 block w-full rounded border border-line bg-bg px-2 py-1.5 text-text">{VIDEO_REVIEW_TYPES.map(type=><option key={type} value={type}>{VIDEO_REVIEW_LABELS[type]}</option>)}</select></label>
    <p role="status" className="mt-3 text-muted">{busy ? status : summary}</p>
    {busy && <button type="button" onClick={()=>{abort.current?.abort();setWarning('Automatic speech check skipped. Visual feedback is still available.');}} className="mt-2 text-sauce">Skip speech check</button>}
    {!busy && warning && <div className="mt-2 text-dim"><p>{warning}</p><button type="button" onClick={()=>void checkAudio()} className="mt-1 text-sauce">Retry automatic check</button></div>}
    {!busy && (video.audio?.state === 'silent' ? <p className="mt-2 text-dim">The decoded track is silent or nearly silent. Sound review is skipped.</p> : video.audio?.state === 'ready' ? <p className="mt-2 text-dim">{supportsAudioReview(provider) ? 'Sound & voice feedback runs when you send, using your connected provider. Derived audio is sent in up to five 60-second parts; additional API charges apply.' : 'Local audio level checks included. Connect OpenAI or Gemini for listening feedback on voice clarity, background noise, echo and music balance.'}</p> : <p className="mt-2 text-dim">Audio is unavailable for this upload. Feedback will use the visible video frames.</p>)}
    {!busy && (video.transcript || video.audio?.speech === 'detected') && <details className="mt-3">
      <summary className="cursor-pointer text-muted">Transcript (optional to view or correct)</summary>
      <p className="mt-2 text-[11px] text-dim">{video.transcript ? 'Already included automatically. No review or confirmation needed; speech recognition can make mistakes.' : 'The automatic transcript is unavailable. Adding spoken lines here is optional; you can still send for feedback.'}</p>
      <textarea aria-label="Video speech transcript" value={video.transcript} maxLength={MAX_TRANSCRIPT_CHARS} onChange={e=>onChange({...video,transcript:e.target.value,transcriptSource:e.target.value?'provided':'none'})} placeholder="Spoken words, if you want to correct them." rows={3} className="mt-2 w-full resize-y rounded-lg border border-line bg-bg p-2 text-text outline-none focus:border-sauce" />
    </details>}
  </div>;
}
