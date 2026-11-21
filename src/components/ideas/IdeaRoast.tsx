'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { stashTeamRoast, teamRoastUrl } from '@/lib/roast-entry';
import { buildIdeaPrompt } from '@/lib/ideas/prompt';

type Mentor = { slug: string; name: string; avatar: string; accent: string };

/** Opens the mentor team chat with the idea, its receipts and the visitor's angle. */
export function IdeaRoast({ idea, mentors, compact = false }: { idea: { title: string; angle: string; facts: string[] }; mentors: Mentor[]; compact?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [angle, setAngle] = useState('');
  const [error, setError] = useState('');
  function go(event: React.FormEvent) {
    event.preventDefault();
    const prompt = buildIdeaPrompt(idea, angle);
    if (!stashTeamRoast(prompt, mentors.map(m => m.slug))) { setError('Couldn’t open the chat. Try again.'); return; }
    router.push(teamRoastUrl(mentors[0]?.slug));
  }
  return <form onSubmit={go} className="rounded-2xl border border-line-strong bg-panel p-4 sm:p-5">
    <label htmlFor={id} className="text-sm font-semibold">Your angle <span className="font-normal text-dim">(optional)</span></label>
    <textarea id={id} value={angle} onChange={e => setAngle(e.target.value)} maxLength={280} rows={compact ? 2 : 3}
      placeholder={idea.angle}
      className="mt-2 w-full resize-none rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-[15px] leading-6 text-text placeholder:text-dim focus:border-sauce focus:outline-none" />
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="submit" className="chat-primary-action inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold">Roast my angle on this idea</button>
      <span className="flex items-center gap-2 text-sm text-muted">
        <span className="flex -space-x-2">{mentors.map(m => <Avatar key={m.slug} src={m.avatar} name={m.name} size={28} accent={m.accent} ring />)}</span>
        {mentors.map(m => m.name.split(' ')[0]).join(', ')}
      </span>
    </div>
    <p className="mt-2 text-xs text-dim">Opens a team chat with this idea and its receipts. AI versions of the founders, not the people themselves.</p>
    {error && <p role="alert" className="mt-2 text-sm text-[#ff9b7a]">{error}</p>}
  </form>;
}
