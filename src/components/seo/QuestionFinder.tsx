'use client';
import Link from '@/components/Link';
import { useDeferredValue, useId, useState } from 'react';

export type QuestionItem = { slug: string; href: string; question: string; mentor: string; answer: string };
export type QuestionGroup = { slug: string; name: string; questions: QuestionItem[] };

/** Filter every sourced question by words; groups stay in topic order. */
export function QuestionFinder({ groups }: { groups: QuestionGroup[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const words = deferred.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (q: QuestionItem) => words.every(w => (q.question + ' ' + q.mentor + ' ' + q.answer).toLowerCase().includes(w));
  const visible = groups.map(g => ({ ...g, questions: g.questions.filter(match) })).filter(g => g.questions.length);
  const total = visible.reduce((n, g) => n + g.questions.length, 0);
  return <div className="mt-8">
    <label htmlFor={id} className="text-sm font-medium">Search questions</label>
    <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line-strong bg-panel px-4 focus-within:border-text">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-muted"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      <input id={id} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="free trial, creator brief, Meta…"
        className="min-h-12 w-full bg-transparent text-base text-text outline-none placeholder:text-dim" />
    </div>
    <p className="mt-2 text-sm text-dim" aria-live="polite">{words.length ? `${total} matching ${total === 1 ? 'question' : 'questions'}` : `${total} questions`}</p>
    {!visible.length && <p className="mt-6 rounded-2xl border border-line p-5 text-muted">No question matches those words. Try a shorter term, or <Link href="/start" className="text-sauce underline underline-offset-4">ask the mentors directly</Link>.</p>}
    {!words.length && <nav aria-label="Topics" className="mt-5 flex flex-wrap gap-2">{visible.map(g => <a key={g.slug} href={'#' + g.slug} className="inline-flex min-h-9 items-center rounded-full border border-line px-3 text-sm text-muted hover:text-text">{g.name} <span className="ms-1.5 text-dim">{g.questions.length}</span></a>)}</nav>}
    {visible.map(g => <section key={g.slug} id={g.slug} aria-labelledby={g.slug + '-h'} className="scroll-mt-6">
      <h2 id={g.slug + '-h'} className="mt-12 text-2xl font-semibold tracking-tight">{g.name}</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">{g.questions.map(q => <li key={q.slug}>
        <Link href={q.href} className="group flex items-start justify-between gap-4 py-3.5">
          <span className="min-w-0"><span className="block font-medium leading-snug group-hover:text-sauce">{q.question}</span><span className="mt-0.5 block text-sm text-dim">{q.mentor}</span></span>
          <span aria-hidden="true" className="mt-0.5 text-muted group-hover:text-sauce">→</span>
        </Link>
      </li>)}</ul>
    </section>)}
  </div>;
}
