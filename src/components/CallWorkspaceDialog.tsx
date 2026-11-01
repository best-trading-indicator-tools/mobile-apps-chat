'use client';

import { useEffect, useRef, useState } from 'react';
import { personaExpertise, type Founder } from '@/lib/founders';
import type { AppProfile } from '@/lib/app-profile';
import { mentorMatches, MAX_GUEST_MENTORS } from '@/lib/mentor-mentions';
import { mentorVoiceFor } from '@/lib/prepared-voices';
import { Avatar } from './Avatar';
import { CallIcon } from './CallIcon';
import { getAppProfiles, openAppProfiles, useAppProfiles } from './app-profile-store';
import { useSettings } from './settings-store';
import { trapDialogFocus } from './dialog-focus';

export type CallWorkspaceTab = 'app' | 'mentors';
const button = 'min-h-10 rounded-xl border border-[#35353c] bg-[#202023] px-3 py-2 text-xs text-zinc-200 hover:bg-[#303035] disabled:opacity-40';

export function CallWorkspaceDialog({ initialTab, founder, people, roster, appProfile, connected, fast, onAppChange, onPeopleChange, onClose }: {
  initialTab: CallWorkspaceTab; founder: Founder; people: Founder[]; roster: Founder[]; appProfile?: AppProfile;
  connected: boolean; fast: boolean; onAppChange: (id: string | null) => void; onPeopleChange: (people: Founder[]) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(initialTab), [query, setQuery] = useState(''), [error, setError] = useState('');
  const apps = useAppProfiles(), settings = useSettings();
  const options = mentorMatches(roster, query.trim(), people.map(person => person.slug));
  const full = people.length >= MAX_GUEST_MENTORS + 1;
  useEffect(() => { const element = dialog.current; element?.showModal(); return () => element?.close(); }, []);
  function selectApp(id: string | null) {
    try { getAppProfiles().select(id); onAppChange(id); setError(''); } catch (e) { setError((e as Error).message); }
  }
  return <dialog ref={dialog} aria-labelledby="call-workspace-title"
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}
    onKeyDown={event => { trapDialogFocus(event); event.stopPropagation(); }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#35353c] bg-[#111113] p-5 text-zinc-100 backdrop:bg-[#0c0c0e] sm:p-7">
    <div className="flex items-start justify-between gap-4">
      <div><h2 id="call-workspace-title" className="text-xl font-medium">{tab === 'app' ? 'Product context' : 'Invite mentors'}</h2><p className="mt-2 text-xs leading-relaxed text-zinc-400">{connected ? 'Microphone paused while you make changes. The current reply keeps playing.' : 'Choose the product and mentors for this call.'}</p></div>
      <button type="button" aria-label="Close call controls" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-[#222225]"><CallIcon name="close" size={18} /></button>
    </div>
    <div className="mt-5 flex gap-2" role="group" aria-label="Call controls">
      <button type="button" aria-pressed={tab === 'app'} onClick={() => setTab('app')} className={`${button} ${tab === 'app' ? 'border-zinc-500 !bg-[#303035]' : ''}`}>Product context</button>
      <button type="button" aria-pressed={tab === 'mentors'} onClick={() => setTab('mentors')} className={`${button} ${tab === 'mentors' ? 'border-zinc-500 !bg-[#303035]' : ''}`}>Mentors · {people.length}</button>
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
    {tab === 'app' ? <div className="mt-6 space-y-4">
      <label className="block text-sm" htmlFor="call-app-context">Product for your next question</label>
      <select id="call-app-context" value={appProfile?.id || ''} onChange={event => selectApp(event.target.value || null)} className="w-full rounded-xl border border-[#35353c] bg-[#19191c] px-3 py-3 text-sm">
        <option value="">No saved product context</option>
        {apps.profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
      </select>
      <div className="flex flex-wrap gap-2">
        {appProfile && <button type="button" className={button} onClick={() => openAppProfiles({ id: appProfile.id, onSelect: onAppChange })}>Edit product details</button>}
        <button type="button" className={button} onClick={() => openAppProfiles({ quickSelect: true, onSelect: onAppChange })}>+ Add another product</button>
      </div>
      {appProfile && <div className="space-y-3 rounded-xl border border-[#29292e] bg-[#19191c] p-4 text-sm">
        <p className="font-medium">{appProfile.name}</p>
        {appProfile.goals && <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-400">{appProfile.goals}</p>}
        {appProfile.notes && <p className="line-clamp-4 whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-400">{appProfile.notes}</p>}
        {!appProfile.goals && !appProfile.notes && <p className="text-xs text-zinc-400">Add your goals, constraints and notes in Edit product details.</p>}
      </div>}
      <p className="text-xs leading-relaxed text-zinc-400">Saved changes apply to your next question and all mentors. Earlier messages keep their original product context and remain in the transcript.</p>
    </div> : <div className="mt-6">
      <p className="text-xs leading-relaxed text-zinc-400">One mentor answers by default. Say one or more invited mentors’ names to hear only them, in that order, even with Whole team selected. Choose a portrait to switch, or Whole team to hear everyone on questions without names.</p>
      <ul aria-label="Mentors in this call" className="mt-4 space-y-2">{people.map(person => <li key={person.slug} className="flex items-center gap-3 rounded-xl border border-[#29292e] bg-[#19191c] px-3 py-2.5">
        <Avatar src={person.avatar} name={person.name} size={34} eager />
        <div className="min-w-0 flex-1"><p className="truncate text-sm">{person.name}</p><p className="mt-0.5 text-[11px] text-zinc-500">{mentorVoiceFor(person.slug, settings.mentorVoices)?.kind === 'generic' ? 'Generic AI voice' : 'Voice ready'}</p></div>
        {person.slug === founder.slug ? <span className="text-xs text-zinc-500">Host</span> : <button type="button" aria-label={`Remove ${person.name} from call`} className="grid h-9 w-9 place-items-center rounded-lg text-zinc-400 hover:bg-[#303035] hover:text-white" onClick={() => onPeopleChange(people.filter(p => p.slug !== person.slug))}><CallIcon name="close" size={15} /></button>}
      </li>)}</ul>
      <label htmlFor="call-mentor-search" className="mb-2 mt-5 block text-xs text-zinc-400">Find a mentor</label>
      <input id="call-mentor-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, product or expertise…" className="w-full rounded-xl border border-[#35353c] bg-[#19191c] px-3 py-3 text-sm outline-none focus:border-zinc-400" />
      {full ? <p role="status" className="mt-4 text-xs text-zinc-400">Up to {MAX_GUEST_MENTORS + 1} mentors per call. Remove someone to invite another.</p> : <ul aria-label="Available mentors" className="mt-2 max-h-64 space-y-1 overflow-y-auto">{options.map(person => <li key={person.slug}>
        <button type="button" aria-label={`Invite ${person.name} to call`} className="flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#222225]" onClick={() => onPeopleChange([...people, person])}>
          <Avatar src={person.avatar} name={person.name} size={32} /><span className="min-w-0 flex-1"><span className="block truncate text-sm">{person.name}</span><span className="mt-0.5 block truncate text-[11px] text-zinc-500">{personaExpertise(person)}</span></span><span className="text-xs text-zinc-300">+ Invite</span>
        </button>
      </li>)}</ul>}
      {!full && !options.length && <p className="mt-4 text-xs text-zinc-400">No matching mentors. Try another name or expertise.</p>}
      <p className="mt-4 text-xs leading-relaxed text-zinc-500">Your team stays in this chat. Inviting someone does not request a reply. Each mentor who answers adds AI and any paid speech usage.</p>
    </div>}
    <div className="mt-6 border-t border-[#29292e] pt-5">
      <button type="button" onClick={onClose} className="min-h-11 w-full rounded-full bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-900 hover:bg-white">{connected ? 'Return to call' : 'Done'}</button>
      {connected && fast && <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-500">Fish transcription bills connected time, including this pause.</p>}
    </div>
  </dialog>;
}
