'use client';

import { useEffect, useMemo, useState } from 'react';
import { ALL_FEATURE_IDEAS, FEATURE_ANGLES, FEATURE_NICHES, angleOf, nicheLabel, type FeatureIdea } from '@/lib/seo/viral-features';

// How each angle looks on its cards: an emoji, a two-colour background and the kind of mock phone screen
// that shows the idea's three-second moment (a notification, an incoming call, a score, a scan...).
type Kind = 'verdict' | 'stat' | 'badge' | 'split' | 'scan' | 'voice' | 'call' | 'notification' | 'tarot' | 'doc' | 'live' | 'soft' | 'burst';
const LOOK: Record<string, { emoji: string; from: string; to: string; kind: Kind }> = {
  roast: { emoji: '🔥', from: '#ff5a1f', to: '#4a0d00', kind: 'verdict' },
  score: { emoji: '💯', from: '#f43f5e', to: '#3b0716', kind: 'stat' },
  identity: { emoji: '🪪', from: '#a855f7', to: '#2a0b45', kind: 'badge' },
  future: { emoji: '⏳', from: '#6366f1', to: '#0f1240', kind: 'split' },
  'real-cost': { emoji: '💸', from: '#22c55e', to: '#052e16', kind: 'stat' },
  reveal: { emoji: '🔍', from: '#06b6d4', to: '#042f3a', kind: 'scan' },
  voice: { emoji: '🎙️', from: '#f59e0b', to: '#3d2100', kind: 'voice' },
  alive: { emoji: '🪴', from: '#84cc16', to: '#1a2e05', kind: 'notification' },
  'main-character': { emoji: '🎬', from: '#eab308', to: '#1c1400', kind: 'voice' },
  stakes: { emoji: '💀', from: '#ef4444', to: '#2b0606', kind: 'notification' },
  'prove-it': { emoji: '📸', from: '#14b8a6', to: '#032b27', kind: 'scan' },
  overkill: { emoji: '⚖️', from: '#94a3b8', to: '#111827', kind: 'doc' },
  compete: { emoji: '🏆', from: '#fbbf24', to: '#3a2a00', kind: 'stat' },
  friends: { emoji: '👯', from: '#ec4899', to: '#3d0a26', kind: 'notification' },
  recap: { emoji: '🎁', from: '#1db954', to: '#04210f', kind: 'stat' },
  fate: { emoji: '🔮', from: '#8b5cf6', to: '#1a0b3b', kind: 'tarot' },
  transform: { emoji: '✨', from: '#38bdf8', to: '#082f49', kind: 'split' },
  together: { emoji: '🌍', from: '#3b82f6', to: '#0a1a3d', kind: 'live' },
  'money-back': { emoji: '💰', from: '#10b981', to: '#022c22', kind: 'stat' },
  tears: { emoji: '🥹', from: '#fb7185', to: '#3b0a1a', kind: 'soft' },
  prank: { emoji: '🃏', from: '#f97316', to: '#2e1200', kind: 'notification' },
  satisfying: { emoji: '🫧', from: '#2dd4bf', to: '#0b3b3a', kind: 'burst' },
};

const look = (idea: FeatureIdea) => {
  const base = LOOK[idea.angle];
  const isCall = /\bcall/i.test(idea.name) || /incoming call/i.test(idea.moment);
  return { ...base, kind: isCall && ['voice', 'notification', 'soft'].includes(base.kind) ? 'call' as Kind : base.kind };
};

const quoteOf = (text: string) => text.match(/“([^”]+)”/)?.[1];
const statOf = (text: string) => text.match(/\$\d[\d,]*(?:K)?|\d+(?:[.,]\d+)?\s?\/\s?\d+|\d+(?:[.,]\d+)?%|\d[\d,]*\s?(?:years?|hours?|days?|kg|kilos?|K)\b|\d{2,}[\d,]*/i)?.[0];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function Screen({ idea, big = false }: { idea: FeatureIdea; big?: boolean }) {
  const { kind, emoji } = look(idea);
  const quote = quoteOf(idea.moment);
  const text = big ? 'text-[13px]' : 'text-[11px]';
  const clamp = big ? '' : 'line-clamp-3';
  switch (kind) {
    case 'verdict':
      return <div className="rounded-2xl rounded-bl-sm bg-white/95 p-2.5 text-black shadow-lg">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#c2410c]">{emoji} Roast mode</p>
        <p className={`mt-1 font-semibold leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'stat': {
      const stat = statOf(idea.moment);
      return <div className="rounded-2xl bg-black/45 p-3 text-center ring-1 ring-white/15 backdrop-blur-sm">
        {stat && <p className={`font-black leading-none tracking-tight text-white ${big ? 'text-5xl' : 'text-3xl'}`}>{stat}</p>}
        <p className={`mt-1.5 leading-snug text-white/85 ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    }
    case 'badge':
      return <div className="rounded-2xl bg-white/95 p-3 text-black shadow-lg">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-full bg-[#ede9fe] text-base">{emoji}</span><span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7e22ce]">Your type</span></div>
        <p className={`mt-2 font-bold leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'split': {
      const [a, b] = idea.angle === 'future' ? ['Now', 'Later'] : ['Before', 'After'];
      return <div>
        <div className="grid grid-cols-2 overflow-hidden rounded-xl ring-1 ring-white/20">
          <div className="grid h-16 place-items-center bg-black/50 text-[10px] font-bold uppercase tracking-widest text-white/70">{a}</div>
          <div className="grid h-16 place-items-center bg-white/25 text-[10px] font-bold uppercase tracking-widest text-white">{b} {emoji}</div>
        </div>
        <p className={`mt-2 leading-snug text-white/90 ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    }
    case 'scan':
      return <div className="relative rounded-xl p-3">
        {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map(c => <span key={c} className={`absolute size-4 rounded-sm border-white ${c}`} />)}
        <span className="absolute inset-x-2 top-1/2 h-px bg-white/80 shadow-[0_0_10px_2px_rgba(255,255,255,0.6)]" />
        <p className={`relative leading-snug text-white ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    case 'voice': {
      const h = hash(idea.slug);
      return <div className="rounded-2xl bg-black/45 p-3 ring-1 ring-white/15">
        <div className="flex h-7 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => <span key={i} className="w-[3px] rounded-full bg-white/85" style={{ height: `${25 + ((h >> (i % 24)) % 75)}%` }} />)}
        </div>
        <p className={`mt-2 italic leading-snug text-white ${text} ${clamp}`}>{quote ? `“${quote}”` : idea.moment}</p>
      </div>;
    }
    case 'call':
      return <div className="rounded-3xl bg-black/55 p-3 text-center ring-1 ring-white/15 backdrop-blur-sm">
        <div className="mx-auto grid size-11 place-items-center rounded-full bg-white/20 text-xl">{emoji}</div>
        <p className="mt-1.5 text-[10px] uppercase tracking-widest text-white/60">Incoming call</p>
        <p className={`mt-0.5 font-semibold leading-snug text-white ${text} ${big ? '' : 'line-clamp-2'}`}>{idea.name}</p>
        <div className="mt-2 flex justify-center gap-6"><span className="size-7 rounded-full bg-[#ef4444]" /><span className="size-7 rounded-full bg-[#22c55e]" /></div>
      </div>;
    case 'notification':
      return <div className="rounded-2xl bg-white/90 p-2.5 text-black shadow-lg backdrop-blur">
        <div className="flex items-center gap-1.5 text-[10px] text-black/55"><span className="grid size-4 place-items-center rounded-[5px] bg-black text-[9px]">{emoji}</span><span className="font-semibold uppercase tracking-wide">{angleOf(idea.angle).short}</span><span className="ml-auto">now</span></div>
        <p className={`mt-1 leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'tarot':
      return <div className="mx-auto w-[78%] rounded-xl border-2 border-[#fde68a]/80 bg-[#1e1036]/80 p-3 text-center shadow-[0_0_24px_rgba(253,230,138,0.25)]">
        <p className="text-lg text-[#fde68a]">✦</p>
        <p className={`leading-snug text-[#fef3c7] ${text} ${clamp}`}>{quote ?? idea.moment}</p>
        <p className="text-lg text-[#fde68a]">✦</p>
      </div>;
    case 'doc':
      return <div className="rounded-md bg-[#fbfaf6] p-3 text-black shadow-lg">
        <p className="border-b border-black/20 pb-1 text-center font-serif text-[11px] font-bold uppercase tracking-[0.18em]">Official notice</p>
        <p className={`mt-1.5 font-serif leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'live': {
      const stat = statOf(idea.moment + ' ' + idea.hook);
      return <div className="rounded-2xl bg-black/50 p-3 ring-1 ring-white/15">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ef4444] px-2 py-0.5 text-[10px] font-bold text-white"><span className="size-1.5 animate-pulse rounded-full bg-white" />LIVE</span>
        {stat && <p className={`mt-1.5 font-black tabular-nums leading-none text-white ${big ? 'text-4xl' : 'text-2xl'}`}>{stat}</p>}
        <p className={`mt-1 leading-snug text-white/85 ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    }
    case 'soft':
      return <div className="rounded-2xl bg-[#fff7ed]/95 p-3 text-[#431407] shadow-lg">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#be123c]">♥ A moment to keep</p>
        <p className={`mt-1 font-serif leading-snug ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    case 'burst':
      return <div className="relative rounded-2xl bg-black/35 p-3 ring-1 ring-white/20">
        {['-left-2 -top-2', '-right-1 -top-3', '-bottom-2 right-3', '-bottom-3 left-5'].map((p, i) => <span key={p} aria-hidden="true" className={`absolute ${p} text-sm`}>{['🎉', '✨', '💥', '🫧'][i]}</span>)}
        <p className={`leading-snug text-white ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
  }
}

const MIXED: FeatureIdea[] = Array.from({ length: Math.max(...FEATURE_ANGLES.map(a => a.ideas.length)) }, (_, round) => FEATURE_ANGLES.map(a => a.ideas[round]).filter(Boolean)).flat();

function Card({ idea, onOpen }: { idea: FeatureIdea; onOpen: (idea: FeatureIdea) => void }) {
  const l = look(idea);
  const a = angleOf(idea.angle);
  return <li id={idea.slug} className="scroll-mt-24">
    <button type="button" onClick={() => onOpen(idea)} aria-label={`${idea.name}, ${a.title}, ${nicheLabel(idea.niche)}: open`}
      className="group relative block aspect-[9/16] w-full overflow-hidden rounded-2xl text-left ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:ring-white/40 focus-visible:outline-2 focus-visible:outline-sauce"
      style={{ background: `radial-gradient(120% 70% at 30% 0%, ${l.from} 0%, ${l.to} 72%)` }}>
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 top-[30%] select-none text-[7rem] opacity-15 blur-[1px] transition group-hover:scale-110">{l.emoji}</span>
      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">{l.emoji} {a.short}</span>
      {idea.risk === 'orange' && <span className="absolute right-2.5 top-2.5 rounded-full bg-[#f59e0b] px-1.5 py-0.5 text-[10px] font-bold text-black" title="Ship with care: open for the rule">⚠︎</span>}
      <p className="absolute inset-x-3 top-[13%] text-center text-[14px] font-extrabold leading-[1.35] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]">
        <span className="rounded bg-black/55 box-decoration-clone px-1.5 py-0.5">{idea.hook}</span>
      </p>
      <div className="absolute inset-x-3 bottom-[21%]"><Screen idea={idea} /></div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pb-2.5 pt-6">
        <p className="truncate text-[13px] font-semibold text-white">{idea.name}</p>
        <p className="truncate text-[11px] text-white/65">{nicheLabel(idea.niche)}</p>
      </div>
    </button>
  </li>;
}

function Detail({ idea, onClose, onAngle }: { idea: FeatureIdea; onClose: () => void; onAngle: (id: string) => void }) {
  const l = look(idea);
  const a = angleOf(idea.angle);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [onClose]);
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-3 backdrop-blur-sm sm:p-6" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby="feature-title" onClick={e => e.stopPropagation()}
      className="grid max-h-[92dvh] w-full max-w-3xl gap-6 overflow-y-auto rounded-3xl border border-line-strong bg-panel p-5 sm:grid-cols-[15rem_minmax(0,1fr)] sm:p-7">
      <div className="relative mx-auto aspect-[9/16] w-52 overflow-hidden rounded-[1.75rem] ring-4 ring-black sm:w-full" style={{ background: `radial-gradient(120% 70% at 30% 0%, ${l.from} 0%, ${l.to} 72%)` }}>
        <span aria-hidden="true" className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
        <p className="absolute inset-x-3 top-[12%] text-center text-[14px] font-extrabold leading-[1.35] text-white"><span className="rounded bg-black/55 box-decoration-clone px-1.5 py-0.5">{idea.hook}</span></p>
        <div className="absolute inset-x-3 bottom-[12%]"><Screen idea={idea} big /></div>
      </div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4">
          <button type="button" onClick={() => onAngle(a.id)} className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-[#d8d7d5] hover:border-line-strong hover:text-text">{l.emoji} {a.title}</button>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid size-9 place-items-center rounded-full text-xl text-muted hover:bg-white/10 hover:text-text">×</button>
        </div>
        <h2 id="feature-title" className="mt-3 text-2xl font-semibold tracking-tight">{idea.name}</h2>
        <p className="mt-1 text-sm text-muted">{nicheLabel(idea.niche)}</p>
        <dl className="mt-5 space-y-4 text-[0.95rem] leading-7">
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">The 3-second moment</dt><dd className="mt-1 text-text">{idea.moment}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Hook to post over it</dt><dd className="mt-1 font-semibold text-sauce">“{idea.hook}”</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Why this angle works</dt><dd className="mt-1 text-[#d8d7d5]">{a.why[0]}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">The pattern, for any app</dt><dd className="mt-1 text-[#d8d7d5]">{a.formula}</dd></div>
          {idea.care && <div className="rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10 p-3"><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#fbbf24]">⚠︎ Ship it with care</dt><dd className="mt-1 text-text">{idea.care}</dd></div>}
          {a.proof.length > 0 && <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Apps that shipped this angle</dt><dd className="mt-1 space-y-1 text-sm text-muted">{a.proof.map(p => <p key={p}>{p}</p>)}</dd></div>}
        </dl>
        <button type="button" onClick={() => onAngle(a.id)} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">See all {a.ideas.length} “{a.short}” ideas</button>
      </div>
    </div>
  </div>;
}

export function FeatureLibrary() {
  const [angle, setAngle] = useState<string | null>(null);
  const [niche, setNiche] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<FeatureIdea | null>(null);

  // A link to /viral-features#roast opens that angle; #<idea-slug> opens that idea.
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
  // With no angle picked, deal the cards one angle at a time so the grid mixes angles instead of opening on nine roasts.
  const shown = (angle ? angleOf(angle).ideas : MIXED).filter(i => (!niche || i.niche === niche) && matchesQuery(i));
  const angleCounts = useMemo(() => new Map(FEATURE_ANGLES.map(a => [a.id, a.ideas.filter(i => (!niche || i.niche === niche) && matchesQuery(i)).length])), [niche, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const nicheCounts = useMemo(() => new Map(FEATURE_NICHES.map(n => [n.id, ALL_FEATURE_IDEAS.filter(i => i.niche === n.id && (!angle || i.angle === angle) && matchesQuery(i)).length])), [angle, q]); // eslint-disable-line react-hooks/exhaustive-deps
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

  const angleButton = (id: string | null, label: string, emoji: string, count: number, row = false) => {
    const active = angle === id;
    return <button key={id ?? 'all'} type="button" onClick={() => pickAngle(id)} aria-pressed={active}
      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition ${row ? 'shrink-0 border border-line' : 'w-full'} ${active ? 'bg-white/10 text-text' : 'text-[#bdbcba] hover:bg-white/5 hover:text-text'}`}>
      <span aria-hidden="true" className="w-5 text-center">{emoji}</span><span className="min-w-0 flex-1 truncate">{label}</span><span className="font-mono text-xs text-dim">{count}</span>
    </button>;
  };

  return <div id="library" className="mt-10 scroll-mt-20 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-8">
    <aside className="hidden lg:block">
      <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-1">
        <p className="px-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-dim">Angles</p>
        <nav aria-label="Angles" className="mt-2 space-y-0.5">
          {angleButton(null, 'All angles', '◎', [...angleCounts.values()].reduce((a, b) => a + b, 0))}
          {FEATURE_ANGLES.map(a => angleButton(a.id, a.title, LOOK[a.id].emoji, angleCounts.get(a.id) ?? 0))}
        </nav>
      </div>
    </aside>

    <div className="min-w-0">
      <nav aria-label="Angles" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 lg:hidden">
        {angleButton(null, 'All', '◎', [...angleCounts.values()].reduce((a, b) => a + b, 0), true)}
        {FEATURE_ANGLES.filter(a => (angleCounts.get(a.id) ?? 0) > 0 || angle === a.id).map(a => angleButton(a.id, a.short, LOOK[a.id].emoji, angleCounts.get(a.id) ?? 0, true))}
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[14rem] flex-1">
          <span className="sr-only">Search ideas</span>
          <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-dim">⌕</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search: alarm, prayer, recipe, voice…" className="h-10 w-full rounded-full border border-line bg-panel pl-8 pr-4 text-sm text-text placeholder:text-dim focus:border-line-strong focus:outline-none" />
        </label>
        <p className="font-mono text-sm text-muted" aria-live="polite">{shown.length} idea{shown.length === 1 ? '' : 's'}</p>
      </div>

      <nav aria-label="Niches" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] sm:mx-0 sm:px-0 sm:[mask-image:linear-gradient(to_right,black_92%,transparent)]">
        <button type="button" onClick={() => setNiche(null)} aria-pressed={!niche} className={`shrink-0 rounded-full border px-3 py-1.5 text-[13px] ${!niche ? 'border-text bg-text text-bg' : 'border-line text-[#bdbcba] hover:border-line-strong'}`}>All niches</button>
        {FEATURE_NICHES.filter(n => (nicheCounts.get(n.id) ?? 0) > 0 || niche === n.id).map(n => <button key={n.id} type="button" onClick={() => setNiche(niche === n.id ? null : n.id)} aria-pressed={niche === n.id}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-[13px] ${niche === n.id ? 'border-text bg-text text-bg' : 'border-line text-[#bdbcba] hover:border-line-strong'}`}>
          {n.label}<span className={`ml-1.5 font-mono text-[11px] ${niche === n.id ? 'text-bg/60' : 'text-dim'}`}>{nicheCounts.get(n.id)}</span>
        </button>)}
      </nav>

      {current && <section id={current.id} aria-labelledby="angle-title" className="mt-5 overflow-hidden rounded-2xl border border-line" style={{ background: `linear-gradient(110deg, ${LOOK[current.id].from}33 0%, transparent 60%)` }}>
        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <p className="text-3xl" aria-hidden="true">{LOOK[current.id].emoji}</p>
            <h2 id="angle-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{current.title}</h2>
            <p className="mt-2 text-lg leading-7 text-text">{current.promise}</p>
            {current.why.map(t => <p key={t} className="mt-2 text-[0.95rem] leading-7 text-muted">{t}</p>)}
          </div>
          <div className="space-y-4 self-start rounded-xl bg-black/25 p-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">The pattern</p><p className="mt-1 text-[0.95rem] leading-7 text-text">{current.formula}</p></div>
            {current.proof.length > 0 && <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Apps that shipped it</p>{current.proof.map(p => <p key={p} className="mt-1 text-sm leading-6 text-muted">{p}</p>)}</div>}
          </div>
        </div>
      </section>}

      {shown.length > 0
        ? <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5">{shown.map(idea => <Card key={idea.slug} idea={idea} onOpen={openIdea} />)}</ul>
        : <div className="mt-8 rounded-2xl border border-dashed border-line p-8 text-center text-muted">
            No idea matches yet. Try another niche, or take the closest one: the same daily habit or the same pain usually transfers.
            <button type="button" onClick={() => { setNiche(null); setQuery(''); pickAngle(null); }} className="mt-3 block w-full text-sauce underline underline-offset-4">Show everything</button>
          </div>}
    </div>

    {open && <Detail idea={open} onClose={() => openIdea(null)} onAngle={id => pickAngle(id)} />}
  </div>;
}
