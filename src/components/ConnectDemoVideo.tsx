'use client';

import { useRef, useState } from 'react';

// A real recording of Claude Code pairing. It stays on a dimmed thumbnail with a play button until the visitor starts it,
// so it never reads as part of the page beside it.
export function ConnectDemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [progress, setProgress] = useState(0);
  function play() {
    const element = video.current;
    if (!element) return;
    if (state === 'ended') element.currentTime = 0;
    setState('playing');
    void element.play().catch(() => setState('idle'));
  }
  return <figure className="overflow-hidden rounded-2xl border border-line-strong bg-panel">
    <figcaption className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
      <span className="flex items-center gap-2 text-sm font-semibold text-text">
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-sauce"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12.5v-9Zm4.5 1.8v5.4c0 .4.4.6.7.4l4.2-2.7a.5.5 0 0 0 0-.8L7.2 4.9a.5.5 0 0 0-.7.4Z" /></svg>
        Demo video
      </span>
      <span className="font-mono text-[11px] uppercase tracking-wider text-dim">0:20 · Claude Code</span>
    </figcaption>
    <div className="relative bg-black">
      <video ref={video} className="block aspect-[4/5] w-full" src="/demo/sauce-connect-pairing.mp4" poster="/demo/sauce-connect-pairing.webp"
        muted playsInline preload="metadata" controls={state === 'playing'} onEnded={() => setState('ended')}
        onTimeUpdate={e => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
        aria-label="Recording: Sauce Connect starts in Terminal, the browser asks to pair Claude Code, y approves it and the page shows it paired." />
      {state !== 'playing' && <button type="button" onClick={play} className="group absolute inset-0 flex flex-col items-center justify-center gap-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sauce">
        <span className="flex size-20 items-center justify-center rounded-full sauce-bg shadow-[0_10px_30px_rgba(0,0,0,0.55)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
          {state === 'ended'
            ? <svg aria-hidden viewBox="0 0 24 24" className="size-8 fill-none stroke-white stroke-[2.4]"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            : <svg aria-hidden viewBox="0 0 24 24" className="ml-1 size-8 fill-white"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 0 0 0-1.6l-11-7.2C7.9 3.5 7 4 7 4.8Z" /></svg>}
        </span>
        <span className="rounded-full border border-line-strong bg-bg px-4 py-2 text-sm font-medium text-text">{state === 'ended' ? 'Watch again' : 'Watch the 20-second demo'}</span>
      </button>}
    </div>
    <div aria-hidden className="h-1 bg-bg"><div className="h-full sauce-bg" style={{ width: `${(progress * 100).toFixed(1)}%` }} /></div>
  </figure>;
}
