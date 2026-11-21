import Link from 'next/link';
import type { ChartId } from '@/lib/course-lessons';
import { benchFacts, lessonVisual, topHooks } from '@/lib/course-lessons-server';
import { paywallGalleryData } from '@/lib/seo/paywall-library';
import { ANATOMY, STAGE } from '@/lib/roast/app-store-showcase';
import onboardingRef from '../../../content/research/onboarding-reference-2026-11.json';
import retentionRef from '../../../content/research/retention-benchmarks.json';
import { FirstSessionFlow, IdeaReceipts } from './CourseVisuals';

// Every chart reads the same data the cited source note points to; captions say what the numbers are.

const money = (n: number) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));

function PriceMedians() {
  const rows = benchFacts().map(f => /median US (\w+) price \$([\d.]+) \(\$([\d.]+)–\$([\d.]+), 90th percentile \$([\d.]+)\)/.exec(f)).filter(m => m !== null)
    .map(m => ({ plan: m![1], median: +m![2], lo: +m![3], hi: +m![4], p90: +m![5] }));
  return <figure className="course-visual course-chart">
    <figcaption>What Health & Fitness apps charge in the US</figcaption>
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
    <p>Bar: middle half of iOS paywalls. Dot: median. Right edge: 90th percentile. Adapty 2026 iOS benchmark.</p>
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
    <p>Share of iOS paywalls, Adapty 2026 benchmark. “Other” on preselection includes lifetime plans.</p>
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
    <p>Revenue: Adapty estimates. <Link href="/paywalls/health-fitness">More paywalls in this category</Link>.</p>
  </figure>;
}

function OnboardingDropoff() {
  const d = onboardingRef.dropoff;
  const rows: [string, number][] = [['Screen 1', d.firstScreen], ['Screen 2', d.screen2], ['Screen 3', d.screen3]];
  const max = d.firstScreen;
  return <figure className="course-visual course-chart">
    <figcaption>Share of onboarding sessions that end on each screen</figcaption>
    <div className="course-hbars">{rows.map(([k, v], i) => <div key={k} className="course-hbar-row">
      <span>{k}</span><span className="course-hbar"><span className={i === 0 ? 'is-key' : ''} style={{ width: `${(v / max) * 100}%` }} /></span><b>{v}%</b>
    </div>)}</div>
    <p>Median across apps with onboardings built in Adapty. Later screens: {d.later}. Adapty, State of Onboarding 2026.</p>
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
    <p>Medians by length bucket across different apps; not proof that adding screens raises revenue. Adapty, State of Onboarding 2026.</p>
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
    <p>{f.screensToFirstLesson} screens to the first lesson, no account asked first. One web session captured {f.capturedAt}; the iOS app may differ.</p>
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
    <p>Measured by the <Link href="/tools/app-store-roast">App Store Roast</Link> from Apple’s public data, November 2026.</p>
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
    <p>Views measured {hookRef()}. Compare your own hook with them in the <Link href="/tools/hook-roast">Hook Roast</Link>.</p>
  </figure>;
}
const hookRef = () => topHooks(1)[0]?.measuredAt ?? '';

function RetentionCurve() {
  const rows = retentionRef.sources['adjust-2024'].rows;
  const days = [1, 7, 14, 30];
  const series = [{ key: 'all', label: 'All apps', cls: 'is-all' }, { key: 'ios', label: 'iOS', cls: 'is-ios' }] as const;
  const W = 520, H = 220, L = 44, R = 44, T = 22, B = 34, maxY = 30;
  const x = (d: number) => L + (Math.log(d) / Math.log(30)) * (W - L - R);
  const y = (v: number) => T + (1 - v / maxY) * (H - T - B);
  return <figure className="course-visual course-chart">
    <figcaption>Median share of users who come back on day N</figcaption>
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
    <p><span className="course-key is-all" /> All apps <span className="course-key is-ios" /> iOS. Day-N (classic) retention, Adjust, published April 2024, period not stated.</p>
  </figure>;
}

export function LessonFigure({ chart, visual }: { chart?: ChartId; visual?: string }) {
  if (visual) {
    const v = lessonVisual(visual);
    if (!v) return null;
    return <figure className="course-visual course-image">
      {/* eslint-disable-next-line @next/next/no-img-element -- attributed research visual */}
      <img src={v.url} alt={v.title} loading="lazy" decoding="async" />
      <figcaption><strong>{v.title}</strong>{v.caption}</figcaption>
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
    default: return null;
  }
}
