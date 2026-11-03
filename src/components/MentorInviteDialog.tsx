'use client';

import { useEffect, useRef } from 'react';
import { personaExpertise, type Founder } from '@/lib/founders';
import { MAX_GUEST_MENTORS } from '@/lib/mentor-mentions';
import { trapDialogFocus } from './dialog-focus';
import { Avatar } from './Avatar';

export function MentorInviteDialog({ mentor, alreadyJoined, full, onInvite, onClose }: {
  mentor: Founder; alreadyJoined: boolean; full: boolean; onInvite: () => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  const canInvite = !alreadyJoined && !full;
  return <dialog ref={dialog} aria-labelledby="invite-mentor-title" aria-describedby="invite-mentor-description"
    onKeyDown={trapDialogFocus} onCancel={event => { event.preventDefault(); onClose(); }}
    className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line-strong bg-panel p-6 text-text shadow-xl backdrop:bg-[#101012]">
    <div className="flex items-center gap-3">
      <Avatar name={mentor.name} src={mentor.avatar} size={44} accent={mentor.accent} />
      <div><p className="text-xs text-dim">AI mentor</p><p className="text-sm text-muted">{personaExpertise(mentor)}</p></div>
    </div>
    <h2 id="invite-mentor-title" className="mt-4 text-xl font-semibold">{alreadyJoined ? `${mentor.name} is already in this chat` : `Invite ${mentor.name} to this chat?`}</h2>
    <p id="invite-mentor-description" className="mt-2 text-sm leading-relaxed text-muted">{alreadyJoined
      ? 'Your next message will go to the current team.'
      : full ? `This chat already has the maximum of ${MAX_GUEST_MENTORS + 1} mentors. Remove a guest in Chat options to make room.`
      : 'This AI mentor will use the conversation so far and reply alongside your current team when you send your next message.'}</p>
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-line px-4 text-sm text-muted hover:text-text">{canInvite ? 'Not now' : 'Close'}</button>
      {canInvite && <button type="button" onClick={onInvite} className="min-h-11 rounded-xl bg-sauce px-4 text-sm font-semibold text-black hover:brightness-110">Invite to chat</button>}
    </div>
  </dialog>;
}
