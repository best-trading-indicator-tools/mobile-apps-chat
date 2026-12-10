'use client';
import Link from 'next/link';
import { HANDOFF_ASSISTANTS, freeToolsFor, handoffPrompt } from '@/lib/no-ai-handoff';
import { trackHandoff } from '@/lib/datafast-browser';

type Mentor = { name: string; slug: string };

/** Shown instead of a bare connection wall: the question still gets an answer route. */
export function NoAiHandoff({ mentors, question, hasMedia, onConnect, onClose }: { mentors: Mentor[]; question: string; hasMedia: boolean; onConnect: () => void; onClose: () => void }) {
  const prompt = handoffPrompt(mentors, question, hasMedia);
  const host = mentors[0]?.slug ?? '';
  const tools = freeToolsFor(question);
  const pill = 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2';
  return <section aria-labelledby="no-ai-title" className="mb-2 rounded-xl bg-panel px-4 py-3 text-sm hairline">
    <div className="flex items-start justify-between gap-3">
      <h2 id="no-ai-title" className="font-semibold text-text">No AI connected here yet. Get the answer anyway:</h2>
      <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-text">×</button>
    </div>
    <ul className="mt-3 flex flex-wrap gap-2">{HANDOFF_ASSISTANTS.map(a => <li key={a.id}>
      <a href={a.href(prompt)} target="_blank" rel="noopener nofollow" onClick={() => trackHandoff(host, a.id)} className={pill + ' bg-sauce font-medium text-bg hover:opacity-90'}>Answer in {a.name} ↗</a>
    </li>)}</ul>
    <p className="mt-2 text-xs text-muted">Opens your own {HANDOFF_ASSISTANTS.map(a => a.name).join(' or ')} with this question and the mentor’s research link. Free, nothing to install.</p>
    <p className="mt-3 text-muted">Free right now, no AI needed: {tools.map((tool, i) => <span key={tool.href}>{i > 0 && ' · '}<Link href={tool.href} onClick={() => trackHandoff(host, 'tool')} className="text-text underline underline-offset-4">{tool.label}</Link></span>)}</p>
    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-muted">
      <button type="button" onClick={() => { trackHandoff(host, 'connect'); onConnect(); }} className="text-text underline underline-offset-4">Answer here: connect your ChatGPT, Claude or Grok plan</button>
      <Link href="/connect" onClick={() => trackHandoff(host, 'mcp')} className="underline underline-offset-4">Add Sauce to ChatGPT or Claude for every chat</Link>
    </p>
  </section>;
}
