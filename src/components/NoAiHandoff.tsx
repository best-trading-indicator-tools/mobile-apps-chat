'use client';
import Link from 'next/link';
import { HANDOFF_ASSISTANTS, freeToolsFor, handoffPrompt } from '@/lib/no-ai-handoff';
import { trackHandoff } from '@/lib/datafast-browser';

type Mentor = { name: string; slug: string };

/**
 * Shown instead of a bare connection wall. Connecting here comes first: the site's chat
 * carries the sourced research, the mentor team and the product context. The visitor's
 * own ChatGPT or Claude and a free tool stay as quick fallbacks, so nobody leaves empty-handed.
 */
export function NoAiHandoff({ mentors, question, hasMedia, onConnect, onClose }: { mentors: Mentor[]; question: string; hasMedia: boolean; onConnect: () => void; onClose: () => void }) {
  const prompt = handoffPrompt(mentors, question, hasMedia);
  const host = mentors[0]?.slug ?? '';
  const tools = freeToolsFor(question);
  const who = mentors.length > 1 ? 'all ' + mentors.length + ' mentors' : mentors[0]?.name ?? 'your mentor';
  const link = 'text-text underline underline-offset-4';
  return <section aria-labelledby="no-ai-title" className="mb-2 rounded-xl bg-panel px-4 py-3 text-left text-sm hairline">
    <div className="flex items-start justify-between gap-3">
      <h2 id="no-ai-title" className="font-semibold text-text">Connect your AI to get the full answer</h2>
      <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-text">×</button>
    </div>
    <p className="mt-1 text-muted">Replies from {who} with their sourced research and your product context. Free on your Claude, ChatGPT or Grok plan.</p>
    <button type="button" onClick={() => { trackHandoff(host, 'connect'); onConnect(); }}
      className="mt-3 inline-flex items-center gap-2 rounded-full bg-sauce px-4 py-2 text-sm font-medium text-bg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2">Connect my AI</button>
    <div className="mt-4 space-y-2 border-t border-line pt-3 text-muted">
      <p>Just a quick take? Ask in{' '}{HANDOFF_ASSISTANTS.map((a, i) => <span key={a.id}>{i > 0 && ' or '}<a href={a.href(prompt)} target="_blank" rel="noopener nofollow" onClick={() => trackHandoff(host, a.id)} className={link}>{a.name} ↗</a></span>)}, prefilled with your question.</p>
      <p>Free now, no AI needed: {tools.map((tool, i) => <span key={tool.href}>{i > 0 && ' · '}<Link href={tool.href} onClick={() => trackHandoff(host, 'tool')} className={link}>{tool.label}</Link></span>)}</p>
      <p><Link href="/connect" onClick={() => trackHandoff(host, 'mcp')} className="underline underline-offset-4">Use Sauce inside Claude or ChatGPT every time</Link></p>
    </div>
  </section>;
}
