'use client';

import { useRef, useState } from 'react';

/** Clipboard API first; the old textarea copy when the browser refuses it. */
async function writeClipboard(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* permission refused: try the fallback */ }
  const area = document.createElement('textarea');
  area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
  document.body.appendChild(area); area.select();
  const ok = document.execCommand('copy');
  area.remove();
  return ok;
}

/** “Copy the build prompt” for an AI coding assistant, with the prompt readable underneath, and “Copy the hook”. */
export function CopyPrompt({ prompt, hook, compact = false }: { prompt: string; hook: string; compact?: boolean }) {
  const [copied, setCopied] = useState<'prompt' | 'hook' | null>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const copy = async (what: 'prompt' | 'hook') => {
    // If no copy works, open the prompt so it can be selected by hand.
    if (!(await writeClipboard(what === 'prompt' ? prompt : hook))) { if (details.current) details.current.open = true; return; }
    setCopied(what);
    setTimeout(() => setCopied(c => (c === what ? null : c)), 2000);
  };
  const size = compact ? 'min-h-9 px-3.5 text-[13px]' : 'min-h-11 px-5 text-sm';
  return <div className={compact ? 'mt-2' : 'mt-4'}>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => copy('prompt')} className={`inline-flex items-center rounded-full bg-sauce font-semibold text-bg hover:bg-[#ff824d] ${size}`}>
        {copied === 'prompt' ? 'Copied ✓ Paste it in Claude, Cursor or Lovable' : 'Copy the build prompt'}
      </button>
      <button type="button" onClick={() => copy('hook')} className={`inline-flex items-center rounded-full border border-line-strong bg-bg font-semibold text-text hover:border-text ${size}`}>
        {copied === 'hook' ? 'Copied ✓' : 'Copy the hook'}
      </button>
    </div>
    <details ref={details} className={`group ${compact ? 'mt-1.5' : 'mt-3 rounded-xl border border-line bg-bg'}`}>
      <summary className={`cursor-pointer list-none text-[13px] font-semibold text-muted hover:text-text ${compact ? 'py-1' : 'px-4 py-2.5'}`}>See the prompt <span aria-hidden="true" className="inline-block transition group-open:rotate-90">›</span></summary>
      <pre className={`max-h-72 overflow-y-auto whitespace-pre-wrap ${compact ? 'mt-1 rounded-xl border border-line bg-bg' : 'border-t border-line'} px-4 py-3 font-mono text-[12px] leading-5 text-[#d8d7d5]`}>{prompt}</pre>
    </details>
  </div>;
}
