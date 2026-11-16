'use client';
import { useId, useState } from 'react';
import { CopyConnection } from '@/components/CopyConnection';

export type TemplateVariant = { id: string; label: string; blocks: { title: string; body: string }[] };

/** Brackets mark what the user fills in; they read as fields, not as finished copy. */
function Filled({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\])/g).map((part, i) => part.startsWith('[') && part.endsWith(']')
    ? <mark key={i} className="rounded bg-[#2a2420] px-1 text-[#ffc3a5]">{part}</mark>
    : <span key={i}>{part}</span>)}</>;
}

export function TemplateBuilder({ variants, defaultId }: { variants: TemplateVariant[]; defaultId?: string }) {
  const id = useId();
  const [nicheId, setNicheId] = useState(defaultId ?? variants[0].id);
  const current = variants.find(v => v.id === nicheId) ?? variants[0];
  const all = current.blocks.map(b => `${b.title}\n${b.body}`).join('\n\n');
  return <section aria-labelledby={id + '-t'} className="mt-8">
    <div className="flex flex-col gap-4 rounded-2xl border border-line-strong bg-panel p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="text-sm font-medium">Your niche</label>
        <div className="relative mt-2 max-w-sm">
          <select id={id} value={nicheId} onChange={e => setNicheId(e.target.value)}
            className="min-h-12 w-full appearance-none rounded-xl border border-line-strong bg-bg px-4 pr-10 text-base text-text focus:border-text focus:outline-none">
            {variants.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <CopyConnection text={all} label="Copy the whole template" />
    </div>
    <h2 id={id + '-t'} className="sr-only">Template for {current.label}</h2>
    <p className="mt-3 text-sm text-dim" aria-live="polite">Filled in for {current.label}. <mark className="rounded bg-[#2a2420] px-1 text-[#ffc3a5]">[Highlighted]</mark> parts are yours to replace.</p>
    <ol className="mt-5 space-y-4">{current.blocks.map((b, i) => <li key={current.id + b.title} className="rounded-2xl border border-line p-5">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold"><span className="me-2 font-mono text-sm text-dim">{String(i + 1).padStart(2, '0')}</span>{b.title}</h3>
        <CopyConnection text={b.body} label="Copy" />
      </div>
      <p className="mt-3 whitespace-pre-line text-[0.975rem] leading-7 text-[#d8d7d5]"><Filled text={b.body} /></p>
    </li>)}</ol>
  </section>;
}
