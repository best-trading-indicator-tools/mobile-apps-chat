'use client';

import { useEffect, useMemo, useState } from 'react';
import { ALL_FEATURE_IDEAS, FEATURE_ANGLES, FEATURE_NICHES, angleOf, ideaPrompt, nicheLabel, type FeatureIdea } from '@/lib/seo/viral-features';
import { CopyPrompt } from './CopyPrompt';
import { Face, LOOK } from './FeatureFace';

// With no angle picked, deal the cards one angle at a time so the grid mixes angles instead of opening on nine roasts.
const MIXED: FeatureIdea[] = Array.from({ length: Math.max(...FEATURE_ANGLES.map(a => a.ideas.length)) }, (_, round) => FEATURE_ANGLES.map(a => a.ideas[round]).filter(Boolean)).flat();

function Card({ idea, onOpen }: { idea: FeatureIdea; onOpen: (idea: FeatureIdea) => void }) {
  return <li id={idea.slug} className="scroll-mt-24">
    <button type="button" onClick={() => onOpen(idea)} aria-label={`${idea.name}, ${angleOf(idea.angle).title}, ${nicheLabel(idea.niche)}: open`}
      className="block w-full rounded-2xl transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Face idea={idea} />
    </button>
  </li>;
}

function Detail({ idea, onClose, onAngle }: { idea: FeatureIdea; onClose: () => void; onAngle: (id: string) => void }) {
  const a = angleOf(idea.angle);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [onClose]);
  const row = (label: string, body: React.ReactNode) => <div><dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">{label}</dt><dd className="mt-1">{body}</dd></div>;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#08080a] p-3 sm:p-6" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby="feature-title" onClick={e => e.stopPropagation()}
      className="grid max-h-[94dvh] w-full max-w-3xl gap-6 overflow-y-auto rounded-3xl border border-line-strong bg-panel p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:grid-cols-[16rem_minmax(0,1fr)] sm:p-7">
      <div className="mx-auto w-56 sm:w-full"><Face idea={idea} phone /></div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4">
          <button type="button" onClick={() => onAngle(a.id)} className="rounded-full border border-line bg-bg px-3 py-1 text-[13px] font-semibold text-[#d8d7d5] hover:border-line-strong hover:text-text">{LOOK[a.id].mark} {a.title}</button>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid size-10 place-items-center rounded-full border border-line bg-bg text-xl text-muted hover:border-line-strong hover:text-text">×</button>
        </div>
        <h2 id="feature-title" className="mt-3 text-2xl font-semibold tracking-tight">{idea.name}</h2>
        <p className="mt-1 text-sm text-muted">{nicheLabel(idea.niche)}</p>
        <CopyPrompt prompt={ideaPrompt(idea)} hook={idea.hook} />
        <dl className="mt-5 space-y-4 text-[0.95rem] leading-7">
          {row('The 3-second moment', <span className="text-text">{idea.moment}</span>)}
          {row('Hook to post over it', <span className="font-semibold text-sauce">“{idea.hook}”</span>)}
          {row('Why this angle works', <span className="text-[#d8d7d5]">{a.why[0]}</span>)}
          {row('The pattern, for any app', <span className="text-[#d8d7d5]">{a.formula}</span>)}
          {idea.care && <div className="rounded-xl border border-[#a16207] bg-[#1f1705] p-3"><dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#fbbf24]">⚠︎ Ship it with care</dt><dd className="mt-1 text-text">{idea.care}</dd></div>}
          {a.proof.length > 0 && row('Apps that shipped this angle', <span className="block space-y-1 text-sm text-muted">{a.proof.map(p => <span key={p} className="block">{p}</span>)}</span>)}
        </dl>
        <button type="button" onClick={() => onAngle(a.id)} className="mt-5 text-sm font-semibold text-text underline decoration-line-strong underline-offset-4 hover:decoration-text">See all {a.ideas.length} “{a.short}” ideas</button>
      </div>
    </div>
  </div>;
}

export function FeatureLibrary() {
  const [angle, setAngle] = useState<string | null>(null);
  const [niche, setNiche] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<FeatureIdea | null>(null);

  // A link to /viral-features#roast opens that angle; #<idea-slug> opens that idea (the hero cards use this).
  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (FEATURE_ANGLES.some(a => a.id === id)) setAngle(id);
      const idea = ALL_FEATURE_IDEAS.find(i => i.slug === id);
      if (idea) setOpen(idea);
    };
    const frame = requestAnimationFrame(apply);
    window.addEventListener('hashchange', apply);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', apply); };
  }, []);

  const q = query.toLowerCase().trim();
  const matchesQuery = (i: FeatureIdea) => !q || [i.name, i.moment, i.hook, nicheLabel(i.niche), angleOf(i.angle).title].join(' ').toLowerCase().includes(q);
  const shown = (angle ? angleOf(angle).ideas : MIXED).filter(i => (!niche || i.niche === niche) && matchesQuery(i));
  const angleCounts = useMemo(() => new Map(FEATURE_ANGLES.map(a => [a.id, a.ideas.filter(i => (!niche || i.niche === niche) && matchesQuery(i)).length])), [niche, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const nicheCounts = useMemo(() => new Map(FEATURE_NICHES.map(n => [n.id, ALL_FEATURE_IDEAS.filter(i => i.niche === n.id && (!angle || i.angle === angle) && matchesQuery(i)).length])), [angle, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const allCount = [...angleCounts.values()].reduce((a, b) => a + b, 0);
  const current = angle ? angleOf(angle) : null;

  const pickAngle = (id: string | null) => {
    setAngle(id); setOpen(null);
    history.replaceState(null, '', id ? '#' + id : location.pathname);
    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const openIdea = (idea: FeatureIdea | null) => {
    setOpen(idea);
    history.replaceState(null, '', idea ? '#' + idea.slug : angle ? '#' + angle : location.pathname);
  };

  const chip = (active: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-[13px] transition-colors ${active ? 'border-text bg-text text-bg' : 'border-line bg-panel text-[#bdbcba] hover:border-line-strong hover:text-text'}`;
  const angleButton = (id: string | null, label: string, mark: string, count: number, row = false) => {
    const active = angle === id;
    return <button key={id ?? 'all'} type="button" onClick={() => pickAngle(id)} aria-pressed={active}
      className={row ? chip(active) + ' inline-flex items-center gap-1.5' : `flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-sm transition-colors ${active ? 'border-line-strong bg-panel-strong text-text' : 'border-transparent text-[#bdbcba] hover:bg-panel hover:text-text'}`}>
      <span aria-hidden="true" className="w-5 text-center">{mark}</span><span className={row ? '' : 'min-w-0 flex-1 truncate'}>{label}</span><span className={`font-mono text-xs ${row && active ? 'text-bg' : 'text-dim'}`}>{count}</span>
    </button>;
  };

  return <div id="library" className="mt-6 scroll-mt-20 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
    <aside className="hidden lg:block">
      <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-1">
        <p className="px-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">{FEATURE_ANGLES.length} angles</p>
        <nav aria-label="Angles" className="mt-2 space-y-0.5">
          {angleButton(null, 'All angles', '◎', allCount)}
          {FEATURE_ANGLES.map(a => angleButton(a.id, a.title, LOOK[a.id].mark, angleCounts.get(a.id) ?? 0))}
        </nav>
      </div>
    </aside>

    <div className="min-w-0">
      <nav aria-label="Angles" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 lg:hidden">
        {angleButton(null, 'All', '◎', allCount, true)}
        {FEATURE_ANGLES.filter(a => (angleCounts.get(a.id) ?? 0) > 0 || angle === a.id).map(a => angleButton(a.id, a.short, LOOK[a.id].mark, angleCounts.get(a.id) ?? 0, true))}
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[14rem] flex-1">
          <span className="sr-only">Search ideas</span>
          <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dim">⌕</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search: alarm, prayer, recipe, voice…" className="h-11 w-full rounded-full border border-line bg-panel pl-9 pr-4 text-sm text-text placeholder:text-dim focus:border-line-strong focus:outline-none" />
        </label>
        <p className="font-mono text-sm text-muted" aria-live="polite">{shown.length} idea{shown.length === 1 ? '' : 's'}</p>
      </div>

      <nav aria-label="Niches" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        <button type="button" onClick={() => setNiche(null)} aria-pressed={!niche} className={chip(!niche)}>All niches</button>
        {FEATURE_NICHES.filter(n => (nicheCounts.get(n.id) ?? 0) > 0 || niche === n.id).map(n => <button key={n.id} type="button" onClick={() => setNiche(niche === n.id ? null : n.id)} aria-pressed={niche === n.id} className={chip(niche === n.id)}>
          {n.label}<span className={`ml-1.5 font-mono text-[12px] ${niche === n.id ? 'text-[#52525b]' : 'text-dim'}`}>{nicheCounts.get(n.id)}</span>
        </button>)}
      </nav>

      {current && <section id={current.id} aria-labelledby="angle-title" className="mt-5 rounded-2xl border border-line bg-panel" style={{ borderLeft: `4px solid ${LOOK[current.id].color}` }}>
        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-dim">Angle · {current.ideas.length} ideas</p>
            <h2 id="angle-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"><span aria-hidden="true">{LOOK[current.id].mark} </span>{current.title}</h2>
            <p className="mt-2 text-lg leading-7 text-text">{current.promise}</p>
            {current.why.map(t => <p key={t} className="mt-2 text-[0.95rem] leading-7 text-muted">{t}</p>)}
          </div>
          <div className="space-y-4 self-start rounded-xl border border-line bg-bg p-4">
            <div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">The pattern</p><p className="mt-1 text-[0.95rem] leading-7 text-text">{current.formula}</p></div>
            {current.proof.length > 0 && <div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">Apps that shipped it</p>{current.proof.map(p => <p key={p} className="mt-1 text-sm leading-6 text-muted">{p}</p>)}</div>}
          </div>
        </div>
      </section>}

      {shown.length > 0
        ? <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5">{shown.map(idea => <Card key={idea.slug} idea={idea} onOpen={openIdea} />)}</ul>
        : <div className="mt-8 rounded-2xl border border-dashed border-line p-8 text-center text-muted">
            No idea matches yet. Take the closest niche: the same daily habit or the same pain usually transfers.
            <button type="button" onClick={() => { setNiche(null); setQuery(''); pickAngle(null); }} className="mt-3 block w-full text-sauce underline underline-offset-4">Show every idea</button>
          </div>}
    </div>

    {open && <Detail idea={open} onClose={() => openIdea(null)} onAngle={id => pickAngle(id)} />}
  </div>;
}
