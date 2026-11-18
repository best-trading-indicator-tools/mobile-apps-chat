import { EVIDENCE_LABEL, type Evidence, type KnowledgeSource } from '@/lib/knowledge';

const LEVELS: { id: Evidence; color: string }[] = [
  { id: 'verified', color: 'bg-[#9fe0b4]' },
  { id: 'captured', color: 'bg-[#7cc4a0]' },
  { id: 'curated', color: 'bg-[#9fb8ff]' },
  { id: 'reference', color: 'bg-[#5d6170]' },
  { id: 'secondary', color: 'bg-[#3b3b46]' },
];
const FORMAT: Record<KnowledgeSource['type'], [string, string]> = { x: ['X post', 'X posts'], youtube: ['video', 'videos'], article: ['article or page', 'articles & pages'] };

/** Counts behind a mentor: how much material, how far it was checked, and how recent it is. */
export function EvidenceGlance({ sources, decisions, gaps, notes, checked }: { sources: KnowledgeSource[]; decisions: number; gaps: number; notes: number; checked?: string }) {
  if (!sources.length) return null;
  const by = (e: Evidence) => sources.filter(s => s.evidence === e).length;
  const levels = LEVELS.map(l => ({ ...l, n: by(l.id) })).filter(l => l.n > 0);
  const formats = (Object.keys(FORMAT) as KnowledgeSource['type'][]).map(t => ({ t, n: sources.filter(s => s.type === t).length })).filter(f => f.n > 0);
  const years = sources.map(s => (s.publishedAt || '').slice(0, 4)).filter(y => /^\d{4}$/.test(y));
  const yearCounts = [...new Set(years)].sort().map(y => ({ y, n: years.filter(x => x === y).length }));
  const peak = Math.max(1, ...yearCounts.map(y => y.n));
  const reference = Date.parse(checked || sources.map(s => s.publishedAt || '').sort().at(-1) || '');
  const recent = sources.filter(s => s.publishedAt && Date.parse(s.publishedAt) > reference - 365 * 86_400_000).length;
  return <section aria-labelledby="evidence-title" className="mt-10 rounded-2xl border border-line-strong bg-[#101013] p-5 sm:p-6">
    <h2 id="evidence-title" className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Evidence at a glance</h2>
    <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div><dt className="text-xs text-dim">Public sources</dt><dd className="text-3xl font-semibold tabular-nums">{sources.length}</dd></div>
      <div><dt className="text-xs text-dim">Original checked</dt><dd className="text-3xl font-semibold tabular-nums">{by('verified')}</dd></div>
      <div><dt className="text-xs text-dim">Sourced decisions</dt><dd className="text-3xl font-semibold tabular-nums">{decisions}</dd></div>
      <div><dt className="text-xs text-dim">From the last 12 months</dt><dd className="text-3xl font-semibold tabular-nums">{recent}</dd></div>
    </dl>
    <div className="mt-5">
      <div className="flex h-3 overflow-hidden rounded-full bg-[#1b1b20]" role="img" aria-label={levels.map(l => `${l.n} ${EVIDENCE_LABEL[l.id].toLowerCase()}`).join(', ')}>
        {levels.map(l => <span key={l.id} className={l.color} style={{ width: l.n / sources.length * 100 + '%' }} />)}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">{levels.map(l => <li key={l.id} className="flex items-center gap-1.5"><span aria-hidden="true" className={`size-2 rounded-full ${l.color}`} />{EVIDENCE_LABEL[l.id]} {l.n}</li>)}</ul>
    </div>
    {yearCounts.length > 1 && <div className="mt-5">
      <p className="text-xs text-dim">Sources by year published</p>
      <div className="mt-2 flex h-14 items-end gap-1.5" role="img" aria-label={yearCounts.map(y => `${y.y}: ${y.n}`).join(', ')}>
        {yearCounts.map(y => <span key={y.y} className="flex flex-1 flex-col items-center justify-end gap-1">
          <span className="w-full max-w-10 rounded-t bg-[#3b3b46]" style={{ height: Math.max(4, y.n / peak * 40) + 'px' }} />
          <span className="text-[0.65rem] tabular-nums text-dim">{y.y.slice(2)}</span>
        </span>)}
      </div>
    </div>}
    <p className="mt-4 text-xs leading-5 text-dim">{formats.map(f => `${f.n} ${FORMAT[f.t][f.n === 1 ? 0 : 1]}`).join(' · ')}{notes > 0 && ` · ${notes} field ${notes === 1 ? 'note' : 'notes'}`}{gaps > 0 && ` · ${gaps} known ${gaps === 1 ? 'gap' : 'gaps'} in the evidence`}. Counts describe the research behind the AI mentor, not whether the advice works.</p>
  </section>;
}
