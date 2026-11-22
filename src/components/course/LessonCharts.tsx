import type { ChartId } from '@/lib/course-lessons';
import { benchFacts, lessonVisual, topHooks } from '@/lib/course-lessons-server';
import { paywallGalleryData } from '@/lib/seo/paywall-library';
import { ANATOMY, STAGE } from '@/lib/roast/app-store-showcase';
import onboardingRef from '../../../content/research/onboarding-reference-2026-11.json';
import retentionRef from '../../../content/research/retention-benchmarks.json';
import { FirstSessionFlow, IdeaReceipts, SearchPage } from './CourseVisuals';

// Every chart reads the same data the cited source note points to; captions say what the numbers are.

const money = (n: number) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));

function PriceMedians() {
  const rows = benchFacts().map(f => /median US (\w+) price \$([\d.]+) \(\$([\d.]+)–\$([\d.]+), 90th percentile \$([\d.]+)\)/.exec(f)).filter(m => m !== null)
    .map(m => ({ plan: m![1], median: +m![2], lo: +m![3], hi: +m![4], p90: +m![5] }));
  return <figure className="course-visual course-chart">
    <figcaption>What Health & Fitness apps charge in the US <span className="course-fig-key"><i className="is-dot" />median <i className="is-band" />middle half</span></figcaption>
    <div className="course-price-rows">{rows.map(r => {
      const pct = (v: number) => `${(v / r.p90) * 100}%`;
      return <div key={r.plan} className="course-price-row">
        <span className="course-price-plan">{r.plan[0].toUpperCase() + r.plan.slice(1)}</span>
        <span className="course-price-track" aria-label={`${r.plan}: median ${money(r.median)}, middle half ${money(r.lo)} to ${money(r.hi)}, 90th percentile ${money(r.p90)}`}>
          <span className="course-price-band" style={{ left: pct(r.lo), width: `calc(${pct(r.hi)} - ${pct(r.lo)})` }} />
          <span className="course-price-median" style={{ left: pct(r.median) }}><b>{money(r.median)}</b></span>
          <span className="course-price-end">{money(r.p90)}</span>
        </span>
      </div>;
    })}</div>
  </figure>;
}

function PaywallMix() {
  const facts = benchFacts();
  const plans = /show 1 plan length, ([\d.]+)% show 2, ([\d.]+)% show 3, ([\d.]+)% show 4/.exec(facts.join(' '));
  const one = /([\d.]+)% of paywalls show 1 plan length/.exec(facts.join(' '));
  const pre = /weekly on ([\d.]+)%, monthly on ([\d.]+)%, annual on ([\d.]+)%, lifetime on ([\d.]+)%, other on ([\d.]+)%/.exec(facts.join(' '));
  const bars = [
    { label: 'Plan lengths shown', parts: one && plans ? [['1 plan', +one[1]], ['2 plans', +plans[1]], ['3 plans', +plans[2]], ['4+', +plans[3]]] as [string, number][] : [] },
    { label: 'Plan preselected', parts: pre ? [['Annual', +pre[3]], ['Monthly', +pre[2]], ['Weekly', +pre[1]], ['Other', +(+pre[4] + +pre[5]).toFixed(1)]] as [string, number][] : [] },
  ];
  return <figure className="course-visual course-chart">
    <figcaption>How Health & Fitness paywalls are laid out</figcaption>
    <div className="course-stacks">{bars.map(b => <div key={b.label}>
      <p className="course-stack-label">{b.label}</p>
      <div className="course-stack" aria-hidden="true">{b.parts.map(([k, v], i) => <span key={k} className={`s${i}`} style={{ width: `${v}%` }}>{v >= 25 ? <><b>{k}</b> {v}%</> : null}</span>)}</div>
      <p className="course-stack-legend">{b.parts.map(([k, v], i) => <span key={k}><i className={`s${i}`} />{k} {v}%</span>)}</p>
    </div>)}</div>
  </figure>;
}

function PaywallGallery() {
  const cards = paywallGalleryData('health-fitness', 4);
  return <figure className="course-visual course-gallery">
    <figcaption>Paywalls of top-earning Health & Fitness apps</figcaption>
    <ul>{cards.map(c => <li key={c.id}>
      {/* eslint-disable-next-line @next/next/no-img-element -- library screenshot */}
      <img src={c.image} alt={`${c.app} paywall`} width={c.width} height={c.height} loading="lazy" decoding="async" />
      <strong>{c.app}</strong><small>{c.revenue.replace(/, Adapty estimate$/, '')}</small>
    </li>)}</ul>
  </figure>;
}

function OnboardingDropoff() {
  const d = onboardingRef.dropoff;
  const rows: [string, number][] = [['Screen 1', d.firstScreen], ['Screen 2', d.screen2], ['Screen 3', d.screen3]];
  const max = d.firstScreen;
  return <figure className="course-visual course-chart">
    <figcaption>Median share of onboarding sessions that end on each screen</figcaption>
    <div className="course-hbars">{rows.map(([k, v], i) => <div key={k} className="course-hbar-row">
      <span>{k}</span><span className="course-hbar"><span className={i === 0 ? 'is-key' : ''} style={{ width: `${(v / max) * 100}%` }} /></span><b>{v}%</b>
    </div>)}</div>
  </figure>;
}

function OnboardingLength() {
  const rows = onboardingRef.lengthBuckets;
  const maxRev = Math.max(...rows.map(r => r.revenuePerOpen));
  return <figure className="course-visual course-chart">
    <figcaption>Onboarding length: who finishes, and what it earns</figcaption>
    <table className="course-table">
      <thead><tr><th>Screens</th><th>Finish it</th><th>Revenue per open</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.screens}>
        <td>{r.screens}</td>
        <td><span className="course-cell-bar"><span style={{ width: `${r.completion}%` }} /></span>{r.completion}%</td>
        <td><span className="course-cell-bar is-alt"><span style={{ width: `${(r.revenuePerOpen / maxRev) * 100}%` }} /></span>${r.revenuePerOpen.toFixed(2)}</td>
      </tr>)}</tbody>
    </table>
  </figure>;
}

function DuolingoFilmstrip() {
  const f = onboardingRef.filmstrip;
  return <figure className="course-visual course-film">
    <figcaption>Duolingo’s web onboarding, from the first screen to the first lesson</figcaption>
    <ol>{f.frames.map(x => <li key={x.image}>
      {/* eslint-disable-next-line @next/next/no-img-element -- captured screen */}
      <img src={x.image} alt={`Duolingo screen ${x.screen}: ${x.caption}`} width={f.width} height={f.height} loading="lazy" decoding="async" />
      <span><b>{x.screen}</b>{x.caption}</span>
    </li>)}</ol>
  </figure>;
}

function StoreShowcase() {
  return <figure className="course-visual course-store">
    <figcaption>Cal AI’s first screenshot next to the top 3 grossing Health & Fitness apps</figcaption>
    <ol>{STAGE.map((s, i) => <li key={s.name} className={i === 0 ? 'is-you' : ''}>
      {/* eslint-disable-next-line @next/next/no-img-element -- App Store screenshot */}
      <img src={s.image} alt={`${s.name}, first App Store screenshot`} width={392} height={848} loading="lazy" decoding="async" />
      <strong>{s.name}</strong><small>{s.note}</small>
    </li>)}</ol>
    <dl>{ANATOMY.map(a => <div key={a.label}><dt>{a.label}</dt><dd><b>{a.you}</b><span>{a.peers}</span></dd></div>)}</dl>
  </figure>;
}

const views = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}K`;
function HookWall() {
  const hooks = topHooks(4);
  return <figure className="course-visual course-hooks">
    <figcaption>Opening lines of the most-viewed app videos</figcaption>
    <ul>{hooks.map(h => <li key={h.id}>
      {/* eslint-disable-next-line @next/next/no-img-element -- video cover */}
      <img src={h.cover} alt="" width={270} height={480} loading="lazy" decoding="async" />
      <span className="course-hook-views">{views(h.views)} views</span>
      <q>{h.hook}</q><small>{h.brand} · {h.platform}</small>
    </li>)}</ul>
  </figure>;
}

function RetentionCurve() {
  const rows = retentionRef.sources['adjust-2024'].rows;
  const days = [1, 7, 14, 30];
  const series = [{ key: 'all', label: 'All apps', cls: 'is-all' }, { key: 'ios', label: 'iOS', cls: 'is-ios' }] as const;
  const W = 520, H = 220, L = 44, R = 44, T = 22, B = 34, maxY = 30;
  const x = (d: number) => L + (Math.log(d) / Math.log(30)) * (W - L - R);
  const y = (v: number) => T + (1 - v / maxY) * (H - T - B);
  return <figure className="course-visual course-chart">
    <figcaption>Median share of users who come back on day N <span className="course-fig-key"><i className="is-all" />All apps <i className="is-ios" />iOS</span></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} className="course-curve" role="img" aria-label={series.map(s => `${s.label}: ${days.map(d => `day ${d} ${(rows[s.key] as unknown as Record<string, number>)['d' + d]}%`).join(', ')}`).join('; ')}>
      {[0, 10, 20, 30].map(v => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="course-grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}%</text></g>)}
      {days.map(d => <text key={d} x={x(d)} y={H - 10} textAnchor="middle">Day {d}</text>)}
      {series.map(s => {
        const r = rows[s.key] as unknown as Record<string, number>;
        return <g key={s.key} className={s.cls}>
          <polyline points={days.map(d => `${x(d)},${y(r['d' + d])}`).join(' ')} />
          {days.map(d => <g key={d}><circle cx={x(d)} cy={y(r['d' + d])} r={4} />{s.key === 'all' && <text x={x(d) + 7} y={y(r['d' + d]) - 8}>{r['d' + d]}%</text>}</g>)}
        </g>;
      })}
    </svg>
  </figure>;
}

// Ilias Ism's count of the sources Google's AI Overview cited for one buyer query, as listed in his
// November 2026 X post (library document ilias-ism/ee508a30974af5f4). One query on one day: an illustration.
const AI_CITATIONS: [string, number][] = [['“Best tools” lists', 6], ['YouTube videos', 3], ['Reddit thread', 1], ['LinkedIn post', 1], ['Product homepage', 1]];
function AiCitations() {
  const max = Math.max(...AI_CITATIONS.map(([, v]) => v));
  return <figure className="course-visual course-chart">
    <figcaption>What Google’s AI Overview cited for one buyer search, 12 sources</figcaption>
    <div className="course-hbars is-wide-label">{AI_CITATIONS.map(([k, v], i) => <div key={k} className="course-hbar-row">
      <span>{k}</span><span className="course-hbar"><span className={i === 0 ? 'is-key' : ''} style={{ width: `${(v / max) * 100}%` }} /></span><b>{v}</b>
    </div>)}</div>
  </figure>;
}

// David Attias’s scoring of the three attribution signals, from his November 22, 2026 deck
// (library document david-attias/deck-2026-11-22-attribution-signals).
const SIGNALS: { k: string; d: string; s: [number, number, number] }[] = [
  { k: 'A link per account', d: 'People who click', s: [3, 1, 3] },
  { k: 'A keyword or code per account', d: 'People who type it', s: [3, 2, 2] },
  { k: '“How did you hear about us?”', d: 'Everyone who installs', s: [1, 3, 3] },
];
const Dots = ({ n, label }: { n: number; label: string }) => <span className="course-dots" aria-label={`${label}: ${n} of 3`}>{[0, 1, 2].map(i => <i key={i} className={i < n ? 'is-on' : ''} />)}</span>;
function AttributionSignals() {
  return <figure className="course-visual course-chart">
    <figcaption>Three signals, each with a blind spot</figcaption>
    <table className="course-table course-signal-table">
      <thead><tr><th>Signal</th><th>Precise</th><th>Covers</th><th>Easy</th></tr></thead>
      <tbody>{SIGNALS.map(r => <tr key={r.k}>
        <td><strong>{r.k}</strong><small>{r.d}</small></td>
        <td><Dots n={r.s[0]} label="Precision" /></td><td><Dots n={r.s[1]} label="Coverage" /></td><td><Dots n={r.s[2]} label="Ease" /></td>
      </tr>)}</tbody>
    </table>
  </figure>;
}

// David’s made-up weekly table from the same deck: one row per account, every Monday.
const ACCOUNTS = [
  { k: 'Account A', views: '1.2M', installs: 310, subs: 9, revenue: 72 },
  { k: 'Account B', views: '240K', installs: 280, subs: 31, revenue: 248 },
  { k: 'Account C', views: '800K', installs: 120, subs: 4, revenue: 32 },
  { k: 'Account D', views: '90K', installs: 60, subs: 6, revenue: 48 },
];
function AccountTable() {
  const max = Math.max(...ACCOUNTS.map(a => a.revenue));
  return <figure className="course-visual course-chart">
    <figcaption>One row per account, every Monday <span className="course-fig-key">made-up example</span></figcaption>
    <table className="course-table course-account-table">
      <thead><tr><th>Account</th><th>Views</th><th>Installs</th><th>Subscribers</th><th>Revenue</th></tr></thead>
      <tbody>{ACCOUNTS.map(a => <tr key={a.k} className={a.revenue === max ? 'is-key' : ''}>
        <td>{a.k}</td><td>{a.views}</td><td>{a.installs}</td><td>{a.subs}</td><td>${a.revenue}</td>
      </tr>)}</tbody>
    </table>
  </figure>;
}

export function LessonFigure({ chart, visual }: { chart?: ChartId; visual?: string }) {
  if (visual) {
    const v = lessonVisual(visual);
    if (!v) return null;
    return <figure className="course-visual course-image">
      {/* eslint-disable-next-line @next/next/no-img-element -- attributed research visual */}
      <img src={v.url} alt={v.title} loading="lazy" decoding="async" />
    </figure>;
  }
  switch (chart) {
    case 'ideas-receipts': return <IdeaReceipts />;
    case 'first-session-flow': return <FirstSessionFlow />;
    case 'price-medians': return <PriceMedians />;
    case 'paywall-mix': return <PaywallMix />;
    case 'paywall-gallery': return <PaywallGallery />;
    case 'onboarding-dropoff': return <OnboardingDropoff />;
    case 'onboarding-length': return <OnboardingLength />;
    case 'duolingo-filmstrip': return <DuolingoFilmstrip />;
    case 'store-showcase': return <StoreShowcase />;
    case 'hook-wall': return <HookWall />;
    case 'retention-curve': return <RetentionCurve />;
    case 'ai-citations': return <AiCitations />;
    case 'search-page': return <SearchPage />;
    case 'attribution-signals': return <AttributionSignals />;
    case 'account-table': return <AccountTable />;
    default: return null;
  }
}
