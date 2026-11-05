'use client';

import { useState } from 'react';
import type { Founder } from '@/lib/founders';
import { DATA_SOURCES, type PromptCategory, type PromptExample } from '@/lib/integrations/prompt-examples';
import { Avatar } from './Avatar';
import { CopyConnection } from './CopyConnection';

export type Example = PromptExample & { people: Pick<Founder, 'slug' | 'name' | 'avatar' | 'accent'>[] };
const PAGE_SIZE = 8;
const DATA_PAGE_SIZE = 6;

function PromptText({ text, names }: { text: string; names: string[] }) {
  const words = [...names, 'Roast mode', 'Deep dive mode'].map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return <>{text.split(new RegExp(`(${words.join('|')})`)).map((part, index) => index % 2 ? <span key={index} className="font-medium text-text">{part}</span> : part)}</>;
}

function ShowMore({ count, onClick }: { count: number; onClick: () => void }) {
  return <div className="mt-7 text-center"><button type="button" onClick={onClick} className="min-h-11 rounded-full border border-line-strong bg-panel px-5 py-3 text-sm font-medium text-text transition-colors hover:border-sauce hover:text-sauce focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce">Show {count} more prompts <span aria-hidden="true">↓</span></button></div>;
}

// Data prompts open on a short first page so the connection cards below stay close.
export function DataPromptList({ examples }: { examples: Example[] }) {
  const [visible, setVisible] = useState(DATA_PAGE_SIZE);
  return <>
    <ul aria-label="Prompts that use your data" className="mt-6 grid gap-4 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">{examples.slice(0, visible).map(example => <PromptCard key={example.id} example={example} />)}</ul>
    {visible < examples.length && <ShowMore count={Math.min(DATA_PAGE_SIZE, examples.length - visible)} onClick={() => setVisible(visible + DATA_PAGE_SIZE)} />}
  </>;
}

export function ConnectionPromptLibrary({ examples, categories }: {
  examples: Example[];
  categories: readonly { id: PromptCategory; label: string }[];
}) {
  const [category, setCategory] = useState<PromptCategory | 'all'>('all');
  const [threeOnly, setThreeOnly] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const matches = examples.filter(example => (category === 'all' || example.category === category) && (!threeOnly || example.mentors.length === 3));
  const shown = matches.slice(0, visible);
  const trioCount = examples.filter(example => example.mentors.length === 3).length;

  return <div className="mt-7">
    <div role="group" aria-label="Prompt topics" className="flex flex-wrap gap-2">
      {[{ id: 'all' as const, label: 'All prompts' }, ...categories].map(option => <button key={option.id} type="button" aria-pressed={category === option.id} onClick={() => { setCategory(option.id); setVisible(PAGE_SIZE); }} className={`min-h-11 rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce ${category === option.id ? 'border-zinc-100 bg-zinc-100 text-zinc-950' : 'border-line-strong bg-bg text-muted hover:border-zinc-500 hover:text-text'}`}>{option.label}</button>)}
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-xs text-dim">Showing {shown.length} of {matches.length} prompts</p>
      <button type="button" aria-pressed={threeOnly} onClick={() => { setThreeOnly(!threeOnly); setVisible(PAGE_SIZE); }} className={`flex min-h-11 items-center gap-2 rounded-full border px-3 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce ${threeOnly ? 'border-[#9e6543] bg-sauce-soft text-sauce' : 'border-line-strong bg-panel text-muted hover:border-zinc-500 hover:text-text'}`}>
        <span aria-hidden="true" className={`grid h-4 w-4 place-items-center rounded border ${threeOnly ? 'border-sauce bg-sauce text-black' : 'border-zinc-600'}`}>{threeOnly ? '✓' : ''}</span>
        3 mentors <span className="tabular-nums">({trioCount})</span>
      </button>
    </div>
    <ul aria-label="Example prompts" className="mt-4 grid gap-4 sm:grid-cols-2">{shown.map(example => <PromptCard key={example.id} example={example} />)}</ul>
    {visible < matches.length && <ShowMore count={Math.min(PAGE_SIZE, matches.length - visible)} onClick={() => setVisible(visible + PAGE_SIZE)} />}
    <p className="mt-5 text-xs leading-relaxed text-dim">Replace [add context] with your own details. Attach media in your assistant if it supports it. Mentor replies are AI perspectives based on public research.</p>
  </div>;
}

export function PromptCard({ example }: { example: Example }) {
  return <li className="flex flex-col rounded-3xl border border-line-strong bg-panel p-5 transition-colors hover:border-[#684632] sm:p-6">
    <div className="flex min-h-10 items-center gap-3">
      {example.people.length ? <span className="flex shrink-0 -space-x-2">{example.people.map(person => <Avatar key={person.slug} src={person.avatar} name={person.name} size={30} accent={person.accent} ring />)}</span>
        : <span aria-hidden="true" className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full border border-[#684632] bg-sauce-soft text-sm text-sauce">{example.icon}</span>}
      <h3 className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.13em] text-dim sm:text-[11px]">{example.label}</h3>
    </div>
    {example.sources?.length ? <p className="mt-4 flex flex-wrap gap-2">{example.sources.map(id => <span key={id} className="rounded-full border border-[#684632] bg-sauce-soft px-2.5 py-1 text-[11px] text-[#ffb08a]">{DATA_SOURCES.find(source => source.id === id)?.label}</span>)}</p> : null}
    <p className="mt-5 flex-1 text-[15px] leading-relaxed text-muted"><span aria-hidden="true" className="mr-1 font-serif text-2xl leading-none text-sauce">“</span><PromptText text={example.text} names={example.people.map(person => person.name)} /></p>
    <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
      <span className="text-xs text-dim">{example.people.length ? `${example.people.length} ${example.people.length === 1 ? 'mentor' : 'mentors'}` : 'Choose your team'}</span>
      <CopyConnection text={example.text} label="Copy prompt" />
    </div>
  </li>;
}
