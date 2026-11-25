"use client";

import { Avatar } from './Avatar';
import { personaExpertise, type Founder } from '@/lib/founders';
import { MAX_GUEST_MENTORS } from '@/lib/mentor-mentions';

export function MentorPicker({ options, reasons = {}, active, limitReached, canExpand, onExpand, onPick, onClose }: {
  options: Founder[]; reasons?: Record<string, string>; active: number; limitReached: boolean; canExpand: boolean; onExpand: () => void; onPick: (persona: Founder) => void; onClose: () => void;
}) {
  return <div className="absolute inset-x-0 bottom-full z-30 mb-2 overflow-hidden rounded-2xl border border-line-strong bg-bg-2 shadow-2xl">
    <div className="flex items-center justify-between border-b border-line px-4 py-3">
      <div><p className="text-sm font-medium">Invite a mentor</p><p className="mt-0.5 text-xs text-dim">Search by name, @handle, app or expertise</p></div>
      <button type="button" aria-label="Close mentor picker" onClick={onClose} className="rounded-lg px-2 py-1 text-muted hover:text-text">×</button>
    </div>
    <div role="listbox" id="mentor-options" aria-label="Mentors" className="max-h-[min(38dvh,320px)] overflow-y-auto p-1.5">
      {limitReached ? <div className="px-3 py-4 text-sm text-muted">{canExpand ? <><p>Three is a good starting team. Want a broader perspective?</p><p className="mt-2 text-xs">Each extra mentor adds an AI reply, API usage and response time. You can invite up to {MAX_GUEST_MENTORS + 1} mentors including your host.</p><button type="button" onClick={onExpand} className="mt-3 min-h-11 rounded-xl bg-panel-strong px-4 py-2 text-text hover:text-sauce">Add more mentors</button></> : <p>Up to {MAX_GUEST_MENTORS + 1} mentors including your host. Remove one to invite someone else.</p>}</div>
        : options.length ? options.map((persona, index) => <button key={persona.slug} id={`mentor-option-${persona.slug}`} type="button" role="option" aria-selected={index === active} tabIndex={-1}
          onMouseDown={event => event.preventDefault()} onClick={() => onPick(persona)}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${index === active ? 'bg-panel-strong' : 'hover:bg-panel-strong'}`}>
          <Avatar src={persona.avatar} name={persona.name} size={30} />
          <span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-sm text-text"><span className="truncate">{persona.name}</span>{reasons[persona.slug] && <span className="shrink-0 rounded-full bg-panel-strong px-1.5 py-0.5 text-[10px] text-sauce">Fits your question</span>}</span><span className="block truncate text-xs text-dim">{reasons[persona.slug] || personaExpertise(persona)}</span></span>
          <span className="text-xs text-muted">+</span>
        </button>) : <p className="px-3 py-4 text-sm text-muted">No matching mentors. Try a name or expertise.</p>}
    </div>
    <p className="border-t border-line px-4 py-2 text-[11px] text-dim">Guests answer this message in the same chat. Each uses your selected mode.</p>
  </div>;
}
