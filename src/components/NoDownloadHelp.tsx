'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CopyConnection } from './CopyConnection';

type PublicBrief = { personaContext?: string; sourceNotes?: { summary?: string; excerpt?: string; url?: string }[] };

export function NoDownloadHelp({ name, url, onUseKey, mentor }: { name: string; url: string; onUseKey: () => void; mentor?: string }) {
  const path = usePathname();
  const slug = mentor || /^\/chat\/([a-z0-9-]+)\/?$/.exec(path)?.[1] || 'marc-louvion';
  const [result, setResult] = useState<{ slug: string; text: string }>();
  useEffect(() => {
    const ctrl = new AbortController();
    const fallback = 'Use the public Sauce mentor profile at https://gimmethesauce.com/chat/' + slug + '. If you can’t read it, ask me to paste the research.';
    async function prepare() {
      try {
        const response = await fetch('/api/integrations', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: 'get_persona_context', arguments: { slug, question: 'What should an app founder test next?', mode: 'normal' } }) });
        if (!response.ok) throw new Error();
        const brief: PublicBrief = await response.json();
        if (!brief.personaContext) throw new Error();
        const notes = (brief.sourceNotes || []).slice(0, 3).map(note => [note.summary || note.excerpt, note.url].filter(Boolean).join('\n')).filter(Boolean);
        const text = ['Answer my next question using this Sauce mentor’s public research. These are AI-generated perspectives inspired by public material.', brief.personaContext, ...notes, 'Mentor profile: https://gimmethesauce.com/chat/' + slug, 'Ask me what decision I’m working on.'].join('\n\n');
        if (!ctrl.signal.aborted) setResult({ slug, text });
      } catch { if (!ctrl.signal.aborted) setResult({ slug, text: fallback }); }
    }
    void prepare();
    return () => ctrl.abort();
  }, [slug]);
  const text = result?.slug === slug ? result.text : '';
  return <div className="mt-3 space-y-3 text-sm text-muted">
    <p>To keep chatting here, <button type="button" onClick={onUseKey} className="text-text underline underline-offset-4">use an API key</button>. Pairing on a managed computer requires your administrator to allow Sauce Connect.</p>
    <p>Or copy a mentor brief and paste it into {name}. The conversation continues in that app without installing anything.</p>
    {text ? <><details><summary className="cursor-pointer text-xs text-muted">Preview the mentor brief</summary><textarea aria-label="Mentor brief" value={text} readOnly className="mt-2 h-28 w-full rounded-lg border border-line bg-bg p-2 text-xs text-text" /></details>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3"><CopyConnection key={slug} text={text} label="Copy mentor brief" /><a href={url} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Open {name} ↗</a></div></> : <p role="status" className="text-xs">Preparing mentor brief…</p>}
  </div>;
}
