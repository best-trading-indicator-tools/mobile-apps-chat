'use client';

import { useEffect, useRef, useState } from 'react';
import { DAY_NUMBER, pct, type PointResult } from '@/lib/retention/diagnose';

// You vs the benchmark, one line each, on a square-root day axis so D1 and D7 don't collapse into
// the corner. The band is the benchmark's middle half (p25–p75) when the source publishes it.
const L = 44, R = 92, T = 18, B = 36;

function niceMax(v: number) {
  const steps = [1, 2, 2.5, 5, 10, 20, 25, 40, 50, 60, 80, 100];
  return steps.find(s => s >= v) ?? 100;
}

export function RetentionChart({ points, benchLabel }: { points: PointResult[]; benchLabel: string }) {
  const [hover, setHover] = useState<number | null>(null);
  // The drawing follows the container width so labels keep a readable size on phones.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.min(760, Math.round(e.contentRect.width)))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = Math.round(Math.max(240, Math.min(320, W * 0.48)));
  const maxDay = Math.max(...points.map(p => DAY_NUMBER[p.day]), 30);
  const values = points.flatMap(p => [p.you, p.bench?.value ?? 0, p.bench?.band?.high ?? 0]);
  const yMax = niceMax(Math.max(...values) * 1.12);
  const x = (day: number) => L + (Math.sqrt(day) - 1) / (Math.sqrt(maxDay) - 1) * (W - L - R);
  const y = (v: number) => T + (1 - v / yMax) * (H - T - B);
  const you = points.map(p => [x(DAY_NUMBER[p.day]), y(p.you)] as const);
  const bench = points.filter(p => p.bench).map(p => [x(DAY_NUMBER[p.day]), y(p.bench!.value)] as const);
  const band = points.filter(p => p.bench?.band);
  const path = (pts: readonly (readonly [number, number])[]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('');
  const ticks = [0, yMax / 4, yMax / 2, (3 * yMax) / 4, yMax];
  const active = hover === null ? null : points[hover];
  const lastYou = you.at(-1), lastBench = bench.at(-1);
  // Keep the two end labels apart when the lines finish close together.
  let youLabelY = lastYou?.[1] ?? 0, benchLabelY = lastBench?.[1] ?? 0;
  if (lastYou && lastBench && Math.abs(youLabelY - benchLabelY) < 16) { const up = youLabelY <= benchLabelY ? -8 : 8; youLabelY += up; benchLabelY -= up; }

  return <figure className="rd-chart">
    <figcaption className="rd-chart-head">
      <span className="rd-key rd-key-you">You</span>
      {bench.length > 0 && <span className="rd-key rd-key-bench">{benchLabel}</span>}
      {band.length > 0 && <span className="rd-key rd-key-band">Middle half of games (p25–p75)</span>}
    </figcaption>
    <div className="rd-chart-box" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Retention curve. ${points.map(p => `Day ${DAY_NUMBER[p.day]}: you ${pct(p.you)}${p.bench ? `, benchmark ${p.bench.printed}` : ''}`).join('. ')}.`} onPointerLeave={() => setHover(null)}>
        {ticks.map(t => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="rd-grid" /><text x={L - 8} y={y(t) + 4} className="rd-axis" textAnchor="end">{Math.round(t * 10) / 10}%</text></g>)}
        {band.length > 1 && <path className="rd-band" d={`${path(band.map(p => [x(DAY_NUMBER[p.day]), y(p.bench!.band!.high)] as const))}${band.slice().reverse().map(p => `L${x(DAY_NUMBER[p.day]).toFixed(1)},${y(p.bench!.band!.low).toFixed(1)}`).join('')}Z`} />}
        {active && <line className="rd-cross" x1={x(DAY_NUMBER[active.day])} x2={x(DAY_NUMBER[active.day])} y1={T} y2={H - B} />}
        {bench.length > 1 && <path className="rd-line rd-line-bench" d={path(bench)} />}
        {you.length > 1 && <path className="rd-line rd-line-you" d={path(you)} />}
        {bench.map(([a, b], i) => <circle key={'b' + i} cx={a} cy={b} r={4.5} className="rd-dot rd-dot-bench" />)}
        {you.map(([a, b], i) => <circle key={'y' + i} cx={a} cy={b} r={5} className="rd-dot rd-dot-you" />)}
        {lastYou && <text x={lastYou[0] + 12} y={youLabelY + 4} className="rd-end rd-end-you">You {pct(points.at(-1)!.you)}</text>}
        {lastBench && <text x={lastBench[0] + 12} y={benchLabelY + 4} className="rd-end rd-end-bench">Benchmark</text>}
        {points.map((p, i) => <g key={p.day}>
          <text x={x(DAY_NUMBER[p.day])} y={H - 12} className="rd-axis" textAnchor="middle">D{DAY_NUMBER[p.day]}</text>
          <rect x={x(DAY_NUMBER[p.day]) - 22} y={T} width={44} height={H - T - B} className="rd-hit" tabIndex={0}
            aria-label={`Day ${DAY_NUMBER[p.day]}: you ${pct(p.you)}${p.bench ? `, benchmark ${p.bench.printed}` : ', no benchmark'}`}
            onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
        </g>)}
      </svg>
      {active && <div className="rd-tip" style={{ left: `${(x(DAY_NUMBER[active.day]) / W) * 100}%` }} role="status">
        <b>Day {DAY_NUMBER[active.day]}</b>
        <span><i className="rd-tip-you" /> <strong>{pct(active.you)}</strong> you</span>
        {active.bench ? <span><i className="rd-tip-bench" /> <strong>{active.bench.printed}</strong> {active.bench.label}</span> : <span>No published benchmark</span>}
        {active.bench?.band && <span className="rd-tip-band">Middle half {pct(active.bench.band.low)}–{pct(active.bench.band.high)}</span>}
      </div>}
    </div>
  </figure>;
}
