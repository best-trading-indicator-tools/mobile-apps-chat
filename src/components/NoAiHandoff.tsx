'use client';
import Link from '@/components/Link';
import { HANDOFF_ASSISTANTS, freeToolsFor, handoffPrompt } from '@/lib/no-ai-handoff';
import { trackHandoff } from '@/lib/datafast-browser';

type Mentor = { name: string; slug: string };

/**
 * Shown instead of a bare connection wall. Connecting here comes first: the site's chat
 * carries the sourced research, the mentor team and the product context. The visitor's
 * own ChatGPT or Claude and a free tool stay as quick fallbacks, so nobody leaves empty-handed.
 */
export function NoAiHandoff({ mentors, question, hasMedia, productType, onConnect, onClose }: { mentors: Mentor[]; question: string; hasMedia: boolean; productType?: 'mobile' | 'saas' | 'both'; onConnect: () => void; onClose: () => void }) {
  const prompt = handoffPrompt(mentors, question, hasMedia);
  const host = mentors[0]?.slug ?? '';
  const tool = freeToolsFor(question, productType)[0];
  const who = mentors.length > 1 ? 'the team’s' : (mentors[0]?.name ?? 'your mentor') + '’s';
  const link = 'text-text underline underline-offset-4';
  return <section aria-labelledby="no-ai-title" className="mb-2 rounded-xl bg-panel px-4 py-3 text-left text-sm hairline">
    <div className="flex items-start justify-between gap-3">
      <h2 id="no-ai-title" className="font-semibold text-text">Connect your AI to get {who} answer</h2>
      <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-text">×</button>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={() => { trackHandoff(host, 'connect'); onConnect(); }}
        className="inline-flex items-center rounded-full bg-sauce px-4 py-2 text-sm font-medium text-bg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2">Connect my AI</button>
      <span className="text-xs text-muted">Free with your Claude, ChatGPT or Grok plan</span>
    </div>
    <p className="mt-3 text-xs text-muted">Or ask {HANDOFF_ASSISTANTS.map((a, i) => <span key={a.id}>{i > 0 && ' · '}<a href={a.href(prompt)} target="_blank" rel="noopener nofollow" onClick={() => trackHandoff(host, a.id)} className={link}>{a.name} ↗</a></span>)}
      {tool && <> · <Link href={tool.href} onClick={() => trackHandoff(host, 'tool')} className={link}>{tool.label}</Link></>}</p>
  </section>;
}
