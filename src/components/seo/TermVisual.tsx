import type { CSSProperties, ReactNode } from 'react';
import s from './TermVisual.module.css';

// A worked-example visual for each glossary term. Every number comes from the term's own
// "Worked example" text in content/glossary.json (or, for phased release, Apple's published
// seven-day schedule), so the picture and the paragraph always say the same thing.

type Tile = { v: string; l: string; result?: boolean };
type Step = { t: string; d?: string; tone?: 'warn' | 'good' | 'bad' | 'sauce' };
type Visual =
  | { kind: 'equation'; rows: (Tile | string)[][]; note?: string }
  | { kind: 'split'; total: string; rows: { label: string; you: number; youLabel: string; feeLabel: string }[] }
  | { kind: 'bars'; unit: string; bars: { label: string; value: number; note?: string; tone?: 'muted' | 'pause' }[]; note?: string }
  | { kind: 'payback'; cac: number; contribution: number; churn: number; months: number }
  | { kind: 'steps'; steps: Step[]; fork?: Step[] }
  | { kind: 'routes'; from: string; split?: string; routes: { who: string; page: string; shots: string[] }[] };

const VISUALS: Record<string, Visual> = {
  mrr: { kind: 'equation', rows: [[{ v: '$2,000', l: '200 monthly × $10' }, '+', { v: '$300', l: '60 annual × $60 ÷ 12' }, '=', { v: '$2,300', l: 'MRR', result: true }]] },
  arr: { kind: 'equation', rows: [[{ v: '$2,300', l: 'MRR' }, '×', { v: '12', l: 'months' }, '=', { v: '$27,600', l: 'ARR', result: true }]] },
  'churn-rate': { kind: 'equation', rows: [[{ v: '80', l: 'lost access by 31 March' }, '÷', { v: '1,000', l: 'active on 1 March' }, '=', { v: '8%', l: 'monthly churn', result: true }]] },
  ltv: { kind: 'equation', rows: [[{ v: '$10', l: 'per month' }, '×', { v: '85%', l: 'margin after store fees' }, '÷', { v: '8%', l: 'monthly churn' }, '=', { v: '$106.25', l: 'LTV', result: true }]] },
  arpu: { kind: 'equation', rows: [
    [{ v: '$23,000', l: 'revenue' }, '÷', { v: '10,000', l: 'monthly active users' }, '=', { v: '$2.30', l: 'ARPU', result: true }],
    [{ v: '$23,000', l: 'revenue' }, '÷', { v: '2,300', l: 'paying users' }, '=', { v: '$10', l: 'ARPPU', result: true }],
  ] },
  cac: { kind: 'equation', rows: [[{ v: '$3,000', l: 'ads and creator fees' }, '÷', { v: '60', l: 'new paying customers' }, '=', { v: '$50', l: 'CAC', result: true }]] },
  'payback-period': { kind: 'payback', cac: 50, contribution: 8.5, churn: 0.08, months: 9 },
  roas: { kind: 'equation', rows: [[{ v: '$4,500', l: 'attributed revenue' }, '÷', { v: '$3,000', l: 'ad spend' }, '=', { v: '1.5', l: 'ROAS (150%)', result: true }]] },
  'cost-per-install': { kind: 'equation', rows: [[{ v: '$3,000', l: 'spend' }, '÷', { v: '1,500', l: 'installs' }, '=', { v: '$2', l: 'CPI', result: true }]] },
  cpm: { kind: 'equation', rows: [[{ v: '$500', l: 'creator post' }, '÷', { v: '200,000', l: 'views' }, '×', { v: '1,000', l: 'views per mille' }, '=', { v: '$2.50', l: 'CPM', result: true }]] },
  'trial-to-paid-conversion': { kind: 'equation', rows: [[{ v: '120', l: 'trials converted' }, '÷', { v: '400', l: 'trials that ended' }, '=', { v: '30%', l: 'trial-to-paid', result: true }]] },
  'annual-plan-discount': { kind: 'equation', rows: [[{ v: '1', l: 'full price' }, '−', { v: '$60', l: 'annual plan' }, '÷', { v: '$120', l: '12 × $10 monthly' }, '=', { v: '50%', l: 'discount', result: true }]] },
  'contribution-margin': { kind: 'equation', rows: [
    [{ v: '$20', l: 'plan price' }, '−', { v: '$3', l: 'store fee (15%)' }, '−', { v: '$2', l: 'AI usage' }, '=', { v: '$15', l: 'contribution', result: true }],
    [{ v: '$15', l: 'contribution' }, '÷', { v: '$20', l: 'revenue' }, '=', { v: '75%', l: 'margin', result: true }],
  ] },
  'app-store-conversion-rate': { kind: 'equation', rows: [[{ v: '300', l: 'downloads' }, '÷', { v: '10,000', l: 'unique-device impressions' }, '=', { v: '3%', l: 'conversion rate', result: true }]] },
  'activation-rate': { kind: 'equation', rows: [[{ v: '380', l: 'first export within 7 days' }, '÷', { v: '1,000', l: 'sign-ups that week' }, '=', { v: '38%', l: 'activation', result: true }]] },
  'virality-coefficient': { kind: 'equation', rows: [[{ v: '2', l: 'invites per user' }, '×', { v: '25%', l: 'invites that convert' }, '=', { v: '0.5', l: 'K', result: true }]], note: 'Every 100 users bring 50 more.' },
  'app-store-fees': { kind: 'split', total: '$9.99 monthly subscription', rows: [
    { label: '15% fee', you: 85, youLabel: 'about $8.49 to you', feeLabel: '$1.50' },
    { label: '30% fee', you: 70, youLabel: 'about $6.99 to you', feeLabel: '$3.00' },
  ] },
  'small-business-program': { kind: 'split', total: 'Each paid app or in-app purchase', rows: [
    { label: 'Enrolled', you: 85, youLabel: '85% to you', feeLabel: '15%' },
    { label: 'Not enrolled', you: 70, youLabel: '70% to you', feeLabel: '30%' },
  ] },
  'retention-curve': { kind: 'bars', unit: '%', bars: [{ label: 'Week 1', value: 40 }, { label: 'Week 4', value: 25 }, { label: 'Week 8', value: 22 }], note: 'March cohort of 1,000 users. The drop slows: the curve is flattening around 22%.' },
  'phased-release': { kind: 'bars', unit: '%', bars: [
    { label: 'Day 1', value: 1 }, { label: 'Day 2', value: 2, note: 'Paused', tone: 'pause' }, { label: 'Day 3', value: 5, tone: 'muted' }, { label: 'Day 4', value: 10, tone: 'muted' },
    { label: 'Day 5', value: 20, tone: 'muted' }, { label: 'Day 6', value: 50, tone: 'muted' }, { label: 'Day 7', value: 100, tone: 'muted' },
  ], note: 'Apple’s seven-day schedule for users with automatic updates. Crash reports rise on day two, so version 2.4 pauses while you fix the bug.' },
  'staged-rollout': { kind: 'steps', steps: [
    { t: '10% of users', d: 'Release', tone: 'sauce' }, { t: 'Watch crash and ANR rates', d: 'For a day' }, { t: '50%', d: 'Raise', tone: 'sauce' }, { t: '100%', d: 'Everyone', tone: 'good' },
  ] },
  'grace-period': { kind: 'steps', steps: [
    { t: 'Card fails at renewal', d: 'Renewal day', tone: 'warn' }, { t: 'Subscriber keeps using the app', d: 'Grace period, store retries' }, { t: 'Retry succeeds', d: 'Subscription continues, no gap', tone: 'good' },
  ] },
  'involuntary-churn': { kind: 'steps', steps: [
    { t: 'Card expired at renewal', d: 'Renewal day', tone: 'warn' }, { t: 'Retry or card update', d: 'The recovery window' },
  ], fork: [{ t: 'Subscription continues', d: 'Succeeds', tone: 'good' }, { t: 'Subscription ends: involuntary churn', d: 'Fails', tone: 'bad' }] },
  'custom-product-page': { kind: 'routes', from: 'App Store visitors', routes: [
    { who: 'From the study creator campaign', page: 'Custom product page', shots: ['Study', 'Notes', 'Exam'] },
    { who: 'Everyone else', page: 'Default product page', shots: ['Home', 'Features', 'Plans'] },
  ] },
  'product-page-optimization': { kind: 'routes', from: 'App Store visitors', split: 'Randomly split', routes: [
    { who: 'Version A', page: 'Current first screenshot', shots: ['Current', '2', '3'] },
    { who: 'Version B', page: 'New first screenshot', shots: ['New', '2', '3'] },
  ] },
  'generative-engine-optimization': { kind: 'steps', steps: [
    { t: 'Formula in the first sentence', d: 'Calculator page' }, { t: 'A worked example', d: 'Calculator page' }, { t: 'Linked sources', d: 'Calculator page' }, { t: 'Easy to quote and cite', d: 'AI answer', tone: 'good' },
  ] },
  indexnow: { kind: 'steps', steps: [
    { t: 'New article goes live', d: 'Midnight', tone: 'sauce' }, { t: 'Site sends its URL to IndexNow', d: 'Right away' }, { t: 'Bing schedules a crawl', d: 'No wait for the sitemap', tone: 'good' },
  ] },
};

const d = (i: number): CSSProperties => ({ '--d': `${i * 90}ms` } as CSSProperties);

function Equation({ rows, note }: { rows: (Tile | string)[][]; note?: string }) {
  return <>{rows.map((row, r) => <div key={r} className={s.eq}>{row.map((part, i) => typeof part === 'string'
    ? <span key={i} className={s.op} style={d(r * 4 + i)} aria-hidden="true">{part}</span>
    : <span key={i} className={part.result ? `${s.tile} ${s.result}` : s.tile} style={d(r * 4 + i)}><b>{part.v}</b><span>{part.l}</span></span>)}
  </div>)}{note && <p className={s.note}>{note}</p>}</>;
}

function Payback({ cac, contribution, churn, months }: { cac: number; contribution: number; churn: number; months: number }) {
  // Cumulative contribution with churn is a geometric series: c × (1 − r^n) ÷ (1 − r), r = 1 − churn.
  const rows = Array.from({ length: months }, (_, i) => ({
    m: i + 1, flat: contribution * (i + 1), churned: contribution * (1 - (1 - churn) ** (i + 1)) / churn,
  }));
  const max = Math.max(cac * 1.5, ...rows.map(r => r.flat));
  const firstFlat = rows.find(r => r.flat >= cac)?.m;
  const firstChurn = rows.find(r => r.churned >= cac)?.m;
  return <>
    <div className={s.payback} style={{ '--cac': cac / max } as CSSProperties}>
      <span className={s.cacLine}><span>${cac} CAC</span></span>
      {rows.map(r => <div key={r.m} className={s.pbMonth}>
        <div className={s.pbBars}>
          <i className={`${s.pbFlat} ${r.m === firstFlat ? s.hit : ''}`} style={{ height: `${(r.flat / max) * 100}%`, ...d(r.m) }} title={`Month ${r.m}, no churn: $${r.flat.toFixed(2)}`} />
          <i className={`${s.pbChurn} ${r.m === firstChurn ? s.hit : ''}`} style={{ height: `${(r.churned / max) * 100}%`, ...d(r.m) }} title={`Month ${r.m}, 8% churn: $${r.churned.toFixed(2)}`} />
        </div>
        <span className={s.pbLabel}>{r.m}</span>
      </div>)}
    </div>
    <ul className={s.key}>
      <li><i className={s.pbFlat} />No churn: passes ${cac} in month {firstFlat}</li>
      <li><i className={s.pbChurn} />{Math.round(churn * 100)}% monthly churn: month {firstChurn}</li>
    </ul>
    <p className={s.note}>Cumulative contribution per customer at ${contribution.toFixed(2)} a month. Months along the bottom.</p>
  </>;
}

function Steps({ steps, fork }: { steps: Step[]; fork?: Step[] }) {
  const all = [...steps, ...(fork ? [null] : [])];
  return <ol className={s.steps}>
    {all.map((step, i) => step ? <li key={step.t} className={`${s.step} ${step.tone ? s[step.tone] : ''}`} style={d(i)}>
      {step.d && <span className={s.stepD}>{step.d}</span>}<span className={s.stepT}>{step.t}</span>
    </li> : <li key="fork" className={s.fork} style={d(i)}>{fork!.map(f => <div key={f.t} className={`${s.step} ${f.tone ? s[f.tone] : ''}`}>
      {f.d && <span className={s.stepD}>{f.d}</span>}<span className={s.stepT}>{f.t}</span>
    </div>)}</li>)}
  </ol>;
}

function Routes({ from, split, routes }: { from: string; split?: string; routes: { who: string; page: string; shots: string[] }[] }) {
  return <div className={s.routes}>
    <div className={s.routeFrom} style={d(0)}>{from}{split && <span>{split}</span>}</div>
    <div className={s.routeList}>{routes.map((r, i) => <div key={r.page} className={s.route} style={d(i + 2)}>
      <span className={s.routeWho}>{r.who}</span>
      <div className={s.storePage}>
        <span className={s.storeHead}><i aria-hidden="true" />{r.page}</span>
        <span className={s.shots}>{r.shots.map((x, j) => <span key={x + j} className={j === 0 ? s.shotLead : s.shot}>{x}</span>)}</span>
      </div>
    </div>)}</div>
  </div>;
}

export function hasTermVisual(slug: string) {
  return slug in VISUALS;
}

export function TermVisual({ slug, label }: { slug: string; label: string }) {
  const v = VISUALS[slug];
  if (!v) return null;
  let body: ReactNode;
  if (v.kind === 'equation') body = <Equation rows={v.rows} note={v.note} />;
  else if (v.kind === 'payback') body = <Payback {...v} />;
  else if (v.kind === 'steps') body = <Steps steps={v.steps} fork={v.fork} />;
  else if (v.kind === 'routes') body = <Routes {...v} />;
  else if (v.kind === 'split') body = <>
    <p className={s.splitTotal}>{v.total}</p>
    {v.rows.map((r, i) => <div key={r.label} className={s.splitRow}>
      <span className={s.splitLabel}>{r.label}</span>
      <div className={s.splitBar}><i className={s.splitYou} style={{ width: r.you + '%', ...d(i * 2) }}>{r.youLabel}</i><i className={s.splitFee} style={d(i * 2 + 1)}>{r.feeLabel}</i></div>
    </div>)}
  </>;
  else {
    const top = Math.max(...v.bars.map(b => b.value));
    body = <>
    <div className={s.bars}>{v.bars.map((b, i) => <div key={b.label} className={`${s.bar} ${b.tone ? s[b.tone] : ''}`}>
      <span className={s.barTrack}>
        <span className={s.barValue}>{b.value}{v.unit}{b.note && <em>{b.note}</em>}</span>
        <i style={{ height: `${Math.max((b.value / top) * 78, 1.5)}%`, ...d(i) }} />
      </span>
      <span className={s.barLabel}>{b.label}</span>
    </div>)}</div>
    {v.note && <p className={s.note}>{v.note}</p>}
  </>;
  }
  return <figure className={s.figure} aria-label={`Worked example: ${label}`}>{body}</figure>;
}
