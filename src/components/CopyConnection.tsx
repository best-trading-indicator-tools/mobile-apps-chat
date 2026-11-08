'use client';
import { useEffect, useRef, useState } from 'react';
import { countUsage } from '@/lib/usage';

export function CopyConnection({ text, label = 'Copy', onCopyError }: { text: string; label?: string; onCopyError?: () => void }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setStatus('copied'); countUsage({ name: 'Connection Copied', props: { item: label } }); }
    catch { setStatus('failed'); onCopyError?.(); }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), 3000);
  }
  return <button type="button" onClick={copy} aria-live="polite" className="shrink-0 rounded-full border border-line-strong px-4 py-2.5 text-xs font-medium text-text transition hover:border-sauce hover:text-sauce focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce bg-panel">
    {status === 'copied' ? 'Copied ✓' : status === 'failed' ? 'Select and copy the text' : label}
  </button>;
}
