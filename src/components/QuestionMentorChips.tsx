"use client";

import { Avatar } from './Avatar';
import type { Founder } from '@/lib/founders';
import type { QuestionMentor } from '@/lib/question-mentors';

// Suggested guests for the question being typed. One tap adds the mentor to this message.
export function QuestionMentorChips({ suggestions, disabled, onInvite, onDismiss }: {
  suggestions: QuestionMentor[]; disabled?: boolean; onInvite: (persona: Founder) => void; onDismiss: () => void;
}) {
  if (!suggestions.length) return null;
  return <div className="mb-2 flex items-center gap-2" role="group" aria-label="Mentors suggested for this question">
    <p className="shrink-0 text-[11px] text-dim">Good fit for this question</p>
    <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-0.5">
      {suggestions.map(({ persona, reason }) => <button key={persona.slug} type="button" disabled={disabled} title={reason}
        onMouseDown={event => event.preventDefault()} onClick={() => onInvite(persona)} aria-label={`Invite ${persona.name}: ${reason}`}
        className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-panel py-1 pl-1 pr-2.5 text-xs text-text hover:border-line-strong hover:bg-panel-strong disabled:opacity-40">
        <Avatar src={persona.avatar} name={persona.name} size={22} />{persona.name}<span aria-hidden="true" className="text-sauce">+</span>
      </button>)}
    </div>
    <button type="button" onClick={onDismiss} aria-label="Hide mentor suggestions" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-panel-strong hover:text-text">×</button>
  </div>;
}
