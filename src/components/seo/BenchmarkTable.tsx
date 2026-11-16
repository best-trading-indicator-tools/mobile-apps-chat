import type { ParsedTable } from '@/lib/seo/benchmarks';

/** A cell like "2.75 (1.03–6.00; p90 10.36)" shows the median large and the spread small. */
function Value({ raw }: { raw: string }) {
  const m = raw.match(/^(.*?)\s*\((.*)\)$/);
  if (!m) return <span className="tabular-nums">{raw}</span>;
  return <><span className="block font-medium tabular-nums text-text">{m[1]}</span><span className="block text-xs tabular-nums text-dim">{m[2].replace(';', ' ·')}</span></>;
}

export function BenchmarkTable({ table, caption }: { table: ParsedTable; caption: string }) {
  const spread = table.rows.some(r => r.some(c => /\(.*\)/.test(c)));
  return <figure className="mt-6">
    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="font-semibold">{caption}</span>
      <a href={table.source} target="_blank" rel="noopener" className="text-sm text-muted underline underline-offset-4 hover:text-text">{table.page ? 'Report page ↗' : 'Source ↗'}</a>
    </figcaption>
    {spread && <p className="mt-1 text-sm text-dim">Median, then the middle half of apps (25th–75th percentile) and the 90th percentile.</p>}
    <div className="mt-3 overflow-x-auto rounded-2xl border border-line" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead className="bg-panel text-xs uppercase tracking-wider text-dim">
          <tr>{table.header.map((h, i) => <th key={h + i} scope="col" className={`px-3 py-3 font-medium ${i === 0 ? 'sticky left-0 z-10 bg-panel' : ''}`}>{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {table.rows.map(row => { const total = /^(All|Overall)/.test(row[0]); return <tr key={row.join('|')} className={total ? 'bg-[#17171b]' : ''}>
            {row.map((c, i) => i === 0
              ? <th key={i} scope="row" className={`sticky left-0 z-10 px-3 py-3 font-medium text-[#d8d7d5] ${total ? 'bg-[#17171b]' : 'bg-bg'}`}>{c}</th>
              : <td key={i} className="px-3 py-3 align-top text-[#d8d7d5]"><Value raw={c} /></td>)}
          </tr>; })}
        </tbody>
      </table>
    </div>
    {table.note && <p className="mt-2 text-sm leading-6 text-dim">{table.note}</p>}
  </figure>;
}
