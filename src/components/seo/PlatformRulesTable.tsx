'use client';
import { useMemo, useState } from 'react';
import type { Platform, ReleasedRule } from '@/lib/seo/platform-rules';

const LABEL: Record<Platform, string> = { apple: 'App Store', 'google-play': 'Google Play', stripe: 'Stripe' };
const DOT: Record<Platform, string> = { apple: 'bg-[#9fb8ff]', 'google-play': 'bg-[#9fe0b4]', stripe: 'bg-[#c7a6ff]' };

const day = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Filterable list of platform rules. Every row is in the server HTML; filters only hide rows. */
export function PlatformRulesTable({ rules }: { rules: ReleasedRule[] }) {
  const [platform, setPlatform] = useState<Platform | 'all'>('all');
  const [area, setArea] = useState('all');
  const [query, setQuery] = useState('');
  const areas = useMemo(() => [...new Set(rules.filter(r => platform === 'all' || r.platform === platform).map(r => r.area))].sort(), [rules, platform]);
  const q = query.trim().toLowerCase();
  const shown = rules.filter(r => (platform === 'all' || r.platform === platform) && (area === 'all' || r.area === area)
    && (!q || `${r.rule} ${r.value} ${r.detail} ${r.area}`.toLowerCase().includes(q)));
  const chip = 'min-h-10 rounded-full border px-4 text-sm font-medium transition-colors aria-pressed:border-sauce aria-pressed:bg-[#2a1a12] aria-pressed:text-text';
  return <div className="mt-8">
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Platform">
        {(['all', 'apple', 'google-play', 'stripe'] as const).map(p => <button key={p} type="button" aria-pressed={platform === p}
          onClick={() => { setPlatform(p); setArea('all'); }} className={`${chip} border-line-strong bg-panel text-muted hover:text-text`}>
          {p !== 'all' && <span aria-hidden="true" className={`mr-2 inline-block size-2 rounded-full ${DOT[p]}`} />}{p === 'all' ? 'All platforms' : LABEL[p]} <span className="tabular-nums text-dim">{p === 'all' ? rules.length : rules.filter(r => r.platform === p).length}</span>
        </button>)}
      </div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="rule-area">Area</label>
        <select id="rule-area" value={area} onChange={e => setArea(e.target.value)} className="min-h-10 rounded-xl border border-line-strong bg-panel px-3 text-sm text-text">
          <option value="all">All areas</option>{areas.map(a => <option key={a}>{a}</option>)}
        </select>
        <label className="sr-only" htmlFor="rule-search">Search rules</label>
        <input id="rule-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search rules"
          className="min-h-10 w-full rounded-xl border border-line-strong bg-panel px-3 text-sm text-text placeholder:text-dim lg:w-56" />
      </div>
    </div>
    <p className="mt-4 text-sm text-dim" aria-live="polite">{shown.length} of {rules.length} rules</p>
    <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line-strong bg-[#101013]">
      {shown.map(r => <li key={r.id} id={r.id} className="grid gap-3 p-5 md:grid-cols-[9rem_1fr_13rem] md:gap-6">
        <div className="text-sm">
          <span className="inline-flex items-center gap-2 font-semibold"><span aria-hidden="true" className={`size-2 rounded-full ${DOT[r.platform]}`} />{LABEL[r.platform]}</span>
          <span className="mt-1 block text-xs uppercase tracking-[0.12em] text-dim">{r.area}</span>
        </div>
        <div>
          <h3 className="font-semibold leading-snug">{r.rule}</h3>
          <p className="mt-1 text-[0.95rem] leading-7 text-[#d8d7d5]">{r.detail}</p>
          <p className="mt-2 text-sm"><a href={r.source.url} target="_blank" rel="noopener" className="text-sauce underline underline-offset-4">{r.source.title} ↗</a>
            <span className="text-dim"> · </span><a href={'/blog/' + r.article} className="text-muted underline underline-offset-4 hover:text-text">How to apply it</a></p>
        </div>
        <div className="md:text-right">
          <span className="inline-block rounded-xl border border-line-strong bg-panel px-3 py-2 text-sm font-semibold tabular-nums">{r.value}</span>
          <span className="mt-2 block text-xs text-dim">Checked {day(r.checked)}</span>
        </div>
      </li>)}
      {shown.length === 0 && <li className="p-5 text-sm text-muted">No rule matches. <button type="button" className="text-sauce underline" onClick={() => { setPlatform('all'); setArea('all'); setQuery(''); }}>Clear filters</button></li>}
    </ul>
  </div>;
}
