'use client';

import Link from '@/components/Link';
import type { CheckInLink } from '@/lib/chat-history';
import { originalReplyHref } from '@/lib/workspace/experiments';
import { useAppProfiles } from './app-profile-store';
import { useChatHistory } from './chat-history-store';
import roster from '../../content/roster.json';

const slugs = roster.map(person => person.slug);
const workspaceHref = (link: CheckInLink, review = false) =>
  '/workspace?' + new URLSearchParams({ product: link.productId, test: link.testId, ...(review ? { review: '1' } : {}) });

/** The test a mentor check-in is about, shown at the top of the chat and in the call transcript. */
export function CheckInCard({ link, compact }: { link: CheckInLink; compact?: boolean }) {
  const { profiles } = useAppProfiles(), history = useChatHistory(slugs);
  const product = profiles.find(p => p.id === link.productId);
  const record = product?.memories?.find(m => m.id === link.testId && m.kind === 'experiment');
  const reply = record && originalReplyHref(record, history.conversations);
  const linkClass = 'inline-flex min-h-9 items-center rounded-full border border-[#3f3f46] bg-[#18181b] px-3 text-xs font-medium text-[#f4f4f5] hover:border-sauce';
  return <section aria-label="Mentor check-in" className={`rounded-2xl border border-[#3a3a3f] bg-[#141416] ${compact ? 'p-3.5' : 'mb-6 p-4 sm:p-5'}`}>
    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-sauce">Check-in</p>
    {record ? <>
      <h2 className={`mt-1.5 font-semibold text-[#f4f4f5] ${compact ? 'text-sm' : 'text-base'}`}>{record.title}</h2>
      <dl className="mt-2 grid gap-1 text-xs text-[#b4b4bb]">
        {record.metric && <div><dt className="inline text-[#85858f]">Metric · </dt><dd className="inline">{record.metric}</dd></div>}
        {record.baseline && <div><dt className="inline text-[#85858f]">Baseline · </dt><dd className="inline">{record.baseline}</dd></div>}
        {record.reviewOn && <div><dt className="inline text-[#85858f]">Review date · </dt><dd className="inline">{record.reviewOn}</dd></div>}
        <div><dt className="inline text-[#85858f]">Status · </dt><dd className="inline">{record.status}{record.outcome ? ` — ${record.outcome}` : ''}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        {['planned', 'running'].includes(record.status) && <Link href={workspaceHref(link, true)} className={linkClass}>Record result ↗</Link>}
        {reply && <Link href={reply} className={linkClass}>Original reply ↗</Link>}
        <Link href={workspaceHref(link)} className={linkClass}>Open test ↗</Link>
      </div>
    </> : <p className="mt-1.5 text-xs leading-relaxed text-[#b4b4bb]">This test isn’t in this browser yet. <Link href={workspaceHref(link)} className="underline">Open it in Workspace</Link> after signing in.</p>}
  </section>;
}
