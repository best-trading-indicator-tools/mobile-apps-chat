'use client';
import { Fragment, useState } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { CREATIVE_DEFAULTS, CREATIVE_EVENTS, FORMATS, creativeTesting, type CreativeInput } from '@/lib/creative-testing';
import { NumberField, ScenarioActions, usd } from './shared';

const whole = (n: number) => Math.round(n).toLocaleString('en-US');
const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const oneDecimal = (n: number) => n >= 10 ? whole(n) : Number(n.toFixed(1)).toLocaleString('en-US');
const EXAMPLES = [
  { name: '$40 CPA', values: CREATIVE_DEFAULTS },
  { name: 'Same budget, $400 CPA', values: { ...CREATIVE_DEFAULTS, event: 3, cpa: 400 } },
  { name: 'Indie app, $10K a month', values: { ...CREATIVE_DEFAULTS, spend: 10000, testShare: 30, cpa: 12, conversions: 20, winners: 1 } },
  { name: 'Judge on installs', values: { ...CREATIVE_DEFAULTS, event: 0, cpa: 4, conversions: 50 } },
];

export function CreativeTestingCalculator({ roster }: { roster: string[] }) {
  const [s, setS] = useState({ ...CREATIVE_DEFAULTS }); const [example, setExample] = useState('$40 CPA');
  const update = (key: keyof CreativeInput, n: number) => { setS({ ...s, [key]: n }); setExample(''); };
  let r: ReturnType<typeof creativeTesting> | undefined; let error = '';
  try { r = creativeTesting(s); } catch (e) { error = (e as Error).message; }
  const field = (key: keyof CreativeInput, label: string, hint?: string, max?: number) => <NumberField label={label} value={s[key]} onChange={n => update(key, n)} hint={hint} max={max} />;
  const event = CREATIVE_EVENTS[s.event] ?? 'trial';
  const short = r && r.coverage !== null && r.coverage < 1;
  const report = r ? `Creative Testing Calculator\nHypothetical USD scenario. Win rate and conversions per test are your own assumptions.\nInputs: ${JSON.stringify(s, null, 2)}\nCost per test: ${usd(r.costPerTest)} (${usd(s.cpa)} CPA per ${event} × ${s.conversions} conversions).\nTesting budget: ${usd(r.budget)} a month (${s.testShare}% of ${usd(s.spend)}).\nTests you can afford: ${r.affordable} a month, about ${oneDecimal(r.perWeek)} a week. Expected winners at ${s.winRate}% win rate: ${oneDecimal(r.expectedWinners)}.\nTo find ${s.winners} winners a month you need ${r.needed} tests (${usd(r.neededBudget)}).${short ? ` Short by ${r.needed - r.affordable} tests. Options: testing share ${r.shareNeeded === null ? '—' : oneDecimal(r.shareNeeded) + '%'}, or a CPA of ${r.maxCpa === null ? '—' : usd(r.maxCpa)} on a cheaper event, or call tests at ${r.maxConversions} conversions.` : ''}\nhttps://gimmethesauce.com/tools/creative-testing` : '';
  return <>
    <div className="decision-examples" aria-label="Illustrative creative testing scenarios">{EXAMPLES.map(e => <button key={e.name} aria-pressed={example === e.name} onClick={() => { setS({ ...e.values }); setExample(e.name); }}>{e.name}</button>)}</div>
    <div className="decision-workbench"><div className="decision-inputs"><h2>Your ad budget</h2>
      <div className="decision-fields-two">{field('spend', 'Ad spend per month ($)', 'All networks.', 1e9)}{field('testShare', 'Share kept for testing (%)', 'The rest scales your winners.', 100)}</div>
      <h3>What one test costs</h3>
      <label className="decision-field"><span>You judge a creative on</span><select value={s.event} onChange={e => update('event', Number(e.target.value))}>{CREATIVE_EVENTS.map((name, i) => <option key={name} value={i}>{name[0].toUpperCase() + name.slice(1)}s</option>)}</select></label>
      <div className="decision-fields-two">{field('cpa', `Cost per ${event} ($)`, 'Your CPA on that event, not on installs.', 1e5)}{field('conversions', 'Conversions before you call a test', 'Fewer is cheaper but noisier.', 1e4)}</div>
      <h3>What you need from testing</h3>
      <div className="decision-fields-two">{field('winRate', 'Win rate (%)', 'Share of tested creatives that beat your control. Use your last 3 months.', 100)}{field('winners', 'New winners you need a month', 'To replace fatigued ads and fund growth.', 1000)}</div>
      <h3>Format mix</h3>
      <div className="decision-fields-two">{FORMATS.map(([key, label]) => <Fragment key={key}>{field(key, label + ' (%)', undefined, 100)}</Fragment>)}</div>
    </div><div className="decision-results">
      {error ? <p role="alert" className="decision-error">{error}</p> : r && <>
        <section className="decision-summary" aria-label="Creative testing result"><p className="decision-kicker">Tests your budget can pay for</p>
          <div className={'decision-number' + (short ? ' negative' : '')}>{oneDecimal(r.perWeek)} a week<small>{whole(r.affordable)} a month · each test costs {money(r.costPerTest)}</small></div>
          <p>{money(s.cpa)} per {event} × {s.conversions} conversions = <strong>{money(r.costPerTest)} per test</strong>. Your {money(r.budget)} monthly testing budget pays for {whole(r.affordable)} {r.affordable === 1 ? 'test' : 'tests'}, which should find about {oneDecimal(r.expectedWinners)} {Math.abs(r.expectedWinners - 1) < 0.05 ? 'winner' : 'winners'} at a {s.winRate}% win rate.</p>
          <div className="decision-result-grid">
            <div><span>Tests you need a month</span><strong>{whole(r.needed)}</strong><small>{s.winners} winners ÷ {s.winRate}% win rate</small></div>
            <div><span>Budget those tests need</span><strong className={short ? 'negative' : ''}>{money(r.neededBudget)}</strong><small>{r.coverage === null ? 'No winners requested' : `Your budget covers ${whole(Math.min(r.coverage, 9.99) * 100)}%${r.coverage >= 10 ? '+' : ''}`}</small></div>
            <div><span>Max CPA to run them all</span><strong className={short ? 'negative' : ''}>{r.maxCpa === null ? '—' : usd(r.maxCpa)}</strong><small>You entered {usd(s.cpa)}</small></div>
          </div>
        </section>
        {short && <div className="decision-summary" role="note"><p className="decision-kicker">You are {whole(r.needed - r.affordable)} tests short</p><p>{r.shareNeeded !== null && r.shareNeeded <= 100 ? <>Pick one lever: keep <strong>{oneDecimal(r.shareNeeded)}%</strong> of spend for testing, </> : <>Even all of your spend would not pay for them. Pick one lever: </>}judge creatives on a cheaper event that costs at most <strong>{r.maxCpa === null ? '—' : usd(r.maxCpa)}</strong>{s.event > 0 ? ` (e.g. ${CREATIVE_EVENTS[s.event - 1]}s instead of ${event}s, if they predict ${event}s for you)` : ''}, call tests after <strong>{r.maxConversions} conversions</strong>{r.maxConversions !== null && r.maxConversions < 10 ? ', too few to trust' : ''}, or lower how many winners you need.</p></div>}
        <h2>Week-by-week plan</h2><p>The {whole(r.run)} {r.run === 1 ? 'test' : 'tests'} you can run this month{r.needed > 0 && r.affordable > r.needed ? ` (you only need ${r.needed}; the rest of the budget can scale winners)` : ''}, spread over four weeks and split by your format mix.</p>
        <div className="decision-table" tabIndex={0} role="region" aria-label="Week-by-week testing plan"><table><thead><tr><th>Week</th>{FORMATS.map(([k, label]) => <th key={k}>{label}</th>)}<th>Tests</th><th>Budget</th></tr></thead><tbody>{r.weekly.map(w => <tr key={w.week}><td>Week {w.week}</td>{w.formats.map((n, i) => <td key={FORMATS[i][0]}>{n}</td>)}<td>{w.tests}</td><td>{money(w.cost)}</td></tr>)}</tbody></table></div>
        <h2>Same budget, different CPA</h2><p>Tests a week your {money(r.budget)} monthly testing budget pays for, by CPA and conversions per test. The outlined cell is your scenario.</p>
        <div className="decision-table" tabIndex={0} role="region" aria-label="Tests per week by CPA and conversions per test"><table className="decision-matrix"><thead><tr><th>CPA</th>{r.conversionSteps.map(c => <th key={c}>{c} conv.</th>)}</tr></thead><tbody>{r.matrix.map(row => { const peak = Math.max(1, ...r!.matrix.flatMap(m => m.cells.map(c => c.perWeek))); return <tr key={row.cpa}><td>{usd(row.cpa)}{row.cpa === s.cpa ? ' · yours' : ''}</td>{row.cells.map(c => <td key={c.conversions} data-tone={c.perWeek < 1 ? 'n2' : 'p' + Math.min(3, 1 + Math.floor(Math.sqrt(c.perWeek / peak) * 3))} aria-current={row.cpa === s.cpa && c.conversions === s.conversions ? 'true' : undefined}>{oneDecimal(c.perWeek)}</td>)}</tr>; })}</tbody></table></div>
        <p className="decision-note">One test = one new creative run until it reaches your conversion threshold. Iterations on a winner (new hook, new first frame) cost the same as a new concept. Weeks use 52 ÷ 12 per month. Win rate and the conversions you need are your own numbers; no public benchmark exists for either.</p>
        <ScenarioActions slug="creative-testing" state={s} restore={v => { setS(v); setExample(''); }} validate={creativeTesting} report={report} />
      </>}
    </div></div>
    {r && <section className="decision-mentor"><p className="decision-kicker">Before you brief the next batch</p><h2>Which creatives deserve your test budget?</h2><p>Take this plan to the Adapty Ads and Matt Gittleson AI mentors. Pressure-test the event you judge on, the conversions you need and which formats to cut. The button prepares an editable draft; nothing is sent yet.</p><BlogMentorLink mentors={['adapty-meta-ads', 'matt-gittleson']} roster={roster} title="My creative testing plan" prompt={() => `Help me plan creative testing. Challenge the event I judge creatives on, the conversions I need before calling a test, my win rate and my format mix, and tell me which tests to cut if I'm short.\n\n${report}`} label="Review my testing plan" source={{ kind: 'tool', slug: 'creative-testing', placement: 'tool' }} /></section>}
  </>;
}
