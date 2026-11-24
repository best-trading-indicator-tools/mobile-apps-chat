'use client';

import { useEffect, useState } from 'react';

export const PAIRED_EVENT = 'sauce:paired';

// Announces a finished pairing. The settings dialog closes on success, so the confirmation lives here.
export function announcePaired(model: string) {
  window.dispatchEvent(new CustomEvent(PAIRED_EVENT, { detail: { model } }));
}

export function PairedNotice() {
  const [model, setModel] = useState<string | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const show = (event: Event) => {
      const next = (event as CustomEvent<{ model?: unknown }>).detail?.model;
      if (typeof next !== 'string' || !next) return;
      setModel(next);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setModel(null), 7000);
    };
    window.addEventListener(PAIRED_EVENT, show);
    return () => { window.removeEventListener(PAIRED_EVENT, show); window.clearTimeout(timer); };
  }, []);
  if (!model) return null;
  return <div role="status" aria-live="polite" className="fixed inset-x-0 bottom-5 z-[100] flex justify-center px-4 pointer-events-none">
    <div className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line-strong bg-panel p-4 shadow-2xl shadow-black/50">
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full sauce-bg text-sm font-bold text-white">✓</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text">{model} is connected</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">Your replies now run on your own plan. Keep Sauce Connect open in Terminal while you chat or call.</p>
      </div>
      <button type="button" onClick={() => setModel(null)} aria-label="Close" className="-mr-1 -mt-1 rounded-lg px-2 py-1 text-muted hover:text-text">×</button>
    </div>
  </div>;
}
