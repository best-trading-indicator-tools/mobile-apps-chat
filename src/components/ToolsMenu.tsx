'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { GROWTH_TOOLS } from '@/lib/growth-tools';

export function ToolsMenu({ active = false }: { active?: boolean }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);
  return <div className="relative shrink-0" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
  }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 py-2 text-sm transition-colors hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce sm:px-3 ${active || open ? 'text-sauce' : 'text-muted'}`}>
      Tools <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    <div id={id} hidden={!open} className="absolute left-0 top-full z-50 mt-2 w-[min(300px,calc(100vw-32px))] rounded-2xl border border-[#38383e] bg-[#141418] p-2 shadow-xl sm:left-auto sm:right-0">
      <p className="px-3 pt-2 pb-1 text-xs text-muted">Free tools for makers</p>
      {GROWTH_TOOLS.map(tool => <Link key={tool.slug} href={'/tools/'+tool.slug} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#232329] focus-visible:outline-2 focus-visible:outline-sauce">
        <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tool.accent === 'mint' ? 'border-[#30554d] bg-[#192b27] text-[#9be5ca]' : 'border-[#65402e] bg-[#2f211b] text-[#ff8c55]'}`}>{tool.accent === 'mint' ? '↗' : '↝'}</span>
        <span><span className="block text-sm font-medium text-text">{tool.name}</span><span className="mt-1 block text-xs text-muted">{tool.short}</span></span>
      </Link>)}
      <Link href="/tools" onClick={() => setOpen(false)} className="mt-1 block rounded-xl border-t border-line px-3 py-3 text-sm text-muted hover:bg-[#232329] hover:text-text">Explore all tools <span aria-hidden="true">↗</span></Link>
    </div>
  </div>;
}
