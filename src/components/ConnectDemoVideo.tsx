'use client';

import { useEffect, useRef } from 'react';

// Plays the real pairing recording once when it scrolls into view. Reduced motion keeps the poster until the visitor presses play.
export function ConnectDemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      void element.play().catch(() => {});
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <figure className="overflow-hidden rounded-2xl border border-line-strong bg-panel">
    <figcaption className="flex items-baseline justify-between gap-3 px-4 pb-3 pt-4">
      <span className="text-sm font-semibold text-text">Watch it pair</span>
      <span className="font-mono text-[11px] uppercase tracking-wider text-dim">Real recording · Claude Code</span>
    </figcaption>
    <video ref={video} className="block aspect-[4/5] w-full bg-bg" src="/demo/sauce-connect-pairing.mp4" poster="/demo/sauce-connect-pairing.webp"
      muted playsInline controls preload="metadata" aria-label="Recording: Sauce Connect starts in Terminal, the browser asks to pair Claude Code, y approves it and the page shows it paired." />
  </figure>;
}
