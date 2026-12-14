'use client';
import Link from '@/components/Link';
import { CPM_DEFAULTS, CPM_MODES, ROAS_DEFAULTS, cpmModel, roasModel, type CpmInput, type RoasInput } from '@/lib/ad-math';
import { positionOf, type Quartiles } from '@/lib/seo/benchmark-position';
import { Examples, Mentor, useScenario } from './GrowthCalculators';
import { NumberField, ScenarioActions, usd } from './shared';

const times = (n: number) => `${n.toFixed(2)}×`;
const whole = (n: number) => Math.round(n).toLocaleString('en-US');
const compact = (n: number) => n >= 1e6 ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n) : whole(n);
const share = (n: number) => `${+(n * 100).toFixed(1)}%`;
/** Keep a label inside its track: left-aligned near 0%, right-aligned near 100%. */
const anchor = (at: number) => ({ left: `${at}%`, transform: `translateX(${at < 14 ? '0' : at > 86 ? '-100%' : '-50%'})` });

export type RoasBenchmark = Quartiles & { period: string; name: string };

export function RoasCalculator({ roster, benchmark }: { roster: string[]; benchmark?: RoasBenchmark }) {
  const { s, setS, example, set, pick } = useScenario<RoasInput>(ROAS_DEFAULTS, 'App, 15% store fee');
  let r: ReturnType<typeof roasModel> | undefined; let error = '';
  try { r = roasModel(s); } catch (e) { error = (e as Error).message; }
  const loss = !!r && r.profit < -0.005;
  const report = `ROAS Calculator\nHypothetical USD scenario. Inputs: ${JSON.stringify(s, null, 2)}\n${r ? `ROAS ${times(r.roas)} (${whole(r.roas * 100)}%). Margin after fees and costs ${share(r.margin)}. Break-even ROAS ${r.breakEven === null ? 'none: fees and costs take all revenue' : times(r.breakEven)}. Profit after fees, costs and ad spend ${usd(r.profit)}.${r.breakEvenRevenue === null ? '' : ` Revenue needed to break even at this spend ${usd(r.breakEvenRevenue)}.`}` : 'Invalid inputs'}\nROAS = revenue ÷ ad spend. Break-even ROAS = 1 ÷ margin. Same window for revenue and spend; revenue before store fees.\nhttps://gimmethesauce.com/tools/roas-calculator`;
  // The scale always shows break-even with room on both sides of it.
  const scale = r ? Math.max(2, r.roas * 1.15, (r.breakEven ?? 0) * 1.6) : 2;
  const at = (v: number) => Math.min(100, v / scale * 100);
  const total = r ? Math.max(s.revenue, r.fees + r.otherCosts + s.spend) || 1 : 1;
  const covered = r ? Math.min(s.spend, r.kept) : 0;
  const parts = r ? [
    { key: 'fee', label: 'Store or payment fee', value: r.fees },
    { key: 'costs', label: 'Other costs', value: r.otherCosts },
    { key: 'ads', label: loss ? 'Ad spend paid by revenue' : 'Ad spend', value: covered },
    loss ? { key: 'gap', label: 'Ad spend not covered', value: s.spend - covered } : { key: 'profit', label: 'Profit', value: r.profit },
  ].filter(p => p.value > 0.005) : [];
  const rows = r ? [...r.table.filter(row => Math.abs(row.margin - r!.margin * 100) > 0.05), ...(r.margin > 0 ? [{ margin: +(r.margin * 100).toFixed(1), roas: 1 / r.margin, yours: true }] : [])].sort((a, b) => b.margin - a.margin) as { margin: number; roas: number; yours?: boolean }[] : [];
  return <><Examples<RoasInput> active={example} pick={pick} items={[{ name: 'App, 15% store fee', values: {} }, { name: '30% store fee', values: { fee: 30 } }, { name: 'ROAS of 1.0', values: { revenue: 3000 } }, { name: 'Shop keeping 40%', values: { spend: 1000, revenue: 3200, fee: 3, costs: 57 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>One campaign, one window</h2>
      <NumberField label="Ad spend ($)" value={s.spend} onChange={n => set('spend', n)} max={1e9} hint="Everything paid to the ad network in the window." />
      <NumberField label="Revenue from those ads ($)" value={s.revenue} onChange={n => set('revenue', n)} max={1e10} hint="Same window as the spend (day 7, day 30…), before store fees." />
      <h3>What you keep of that revenue</h3>
      <div className="decision-fields-two"><NumberField label="Store or payment fee (%)" value={s.fee} onChange={n => set('fee', n)} max={100} hint="15 or 30 for app stores, about 3 for cards." /><NumberField label="Other costs (%)" value={s.costs} onChange={n => set('costs', n)} max={100} hint="Product, shipping, refunds, AI usage." /></div>
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="ROAS result"><p className="decision-kicker">Return on ad spend</p>
        <div className={'decision-number' + (loss ? ' negative' : '')}>{times(r.roas)}<small>{whole(r.roas * 100)}% · {usd(r.roas)} of revenue for every $1 of ads</small></div>
        <p>{r.breakEven === null ? 'Fees and costs take all of the revenue, so no ROAS breaks even. Lower them before you buy more ads.'
          : loss ? <>You break even at <strong>{times(r.breakEven)}</strong> because you keep {share(r.margin)} of revenue. At {times(r.roas)} this campaign loses {usd(-r.profit)}: it needs {usd(r.breakEvenRevenue!)} of revenue, {usd(r.breakEvenRevenue! - s.revenue)} more.</>
          : <>You break even at <strong>{times(r.breakEven)}</strong> because you keep {share(r.margin)} of revenue. At {times(r.roas)} this campaign keeps {usd(r.profit)} after fees{s.costs > 0 ? ', costs' : ''} and ad spend.</>}</p>
        {r.breakEven !== null && <div className="decision-gauge" role="img" aria-label={`Your ROAS of ${times(r.roas)} against a break-even ROAS of ${times(r.breakEven)}.`}>
          <span className="decision-gauge-you" style={anchor(at(r.roas))}>You · {times(r.roas)}</span>
          <div className="decision-gauge-track"><i style={{ width: `${at(r.breakEven)}%` }} /><b style={{ left: `${at(r.breakEven)}%` }} /><em style={{ left: `${at(r.roas)}%` }} data-loss={loss} /></div>
          <span className="decision-gauge-even" style={anchor(at(r.breakEven))}>Break-even · {times(r.breakEven)}</span>
          <div className="decision-gauge-ends"><span>Loses money</span><span>Makes money</span></div>
        </div>}
        <div className="decision-result-grid">
          <div><span>Break-even ROAS</span><strong>{r.breakEven === null ? '—' : times(r.breakEven)}</strong><small>1 ÷ {share(r.margin)} margin</small></div>
          <div><span>Profit after ad spend</span><strong className={loss ? 'negative' : ''}>{usd(r.profit)}</strong><small>Revenue − fees − costs − ads</small></div>
          <div><span>Revenue to break even</span><strong>{r.breakEvenRevenue === null ? '—' : usd(r.breakEvenRevenue)}</strong><small>At {usd(s.spend)} of ad spend</small></div>
        </div></section>
      <h2>Where the revenue goes</h2>
      <div className="decision-split" role="img" aria-label={parts.map(p => `${p.label} ${usd(p.value)}`).join(', ')}>{parts.map(p => <i key={p.key} data-part={p.key} style={{ width: `${p.value / total * 100}%` }} />)}</div>
      <ul className="decision-split-key">{parts.map(p => <li key={p.key}><i data-part={p.key} aria-hidden="true" /><span>{p.label}</span><strong>{usd(p.value)}</strong></li>)}</ul>
      <h2>Break-even ROAS by margin</h2><p>The less of each sale you keep, the more revenue every ad dollar has to bring back.</p>
      <div className="decision-table" tabIndex={0} role="region" aria-label="Break-even ROAS by margin"><table><thead><tr><th>You keep of revenue</th><th>Break-even ROAS</th><th>As a percentage</th></tr></thead><tbody>{rows.map(row => <tr key={row.margin + (row.yours ? 'y' : '')} aria-current={row.yours ? 'true' : undefined}><td>{row.margin}%{row.yours ? ' · yours' : ''}</td><td>{times(row.roas)}</td><td>{whole(row.roas * 100)}%</td></tr>)}</tbody></table></div>
      {benchmark && <p className="decision-note">For scale: subscription apps on Meta had a median gross ROAS of {benchmark.median}% seven days after install, and three quarters of them were under {benchmark.p75}% ({benchmark.name}). Renewals arrive later, so a day-7 ROAS under break-even is usual: judge the window your cash can wait for. <Link href="/benchmarks/meta-ads-roas">See the ROAS benchmarks</Link>.</p>}
      <ScenarioActions slug="roas-calculator" state={s} restore={setS} validate={roasModel} report={report} /></>}</div></div>
    {r && <Mentor slug="roas-calculator" mentors={['adapty-meta-ads', 'ben-heath']} roster={roster} heading="Is this ROAS good enough to scale?" body="Bring your ROAS, margin and window to the Adapty Ads analyst and the Ben Heath AI mentor. Check whether to scale, fix the creative or wait for renewals. The button prepares an editable draft; nothing is sent yet." label="Review my ROAS" title="My ROAS and break-even" report={report} ask="Help me read this ROAS. Ask which window and attribution I used, compare it with my break-even ROAS, and tell me whether to scale, change the creative or wait for more revenue. Don’t assume later renewals." />}
  </>;
}

export type CpmBenchmark = Quartiles & { period: string; name: string; ctr: string; placements: { label: string; cpm: number }[] };
const MODE_LABELS = ['CPM', 'Total cost', 'Impressions'];
const tiny = (n: number) => '$' + (n >= 0.01 ? n.toFixed(3) : n.toFixed(4));

export function CpmCalculator({ roster, benchmark }: { roster: string[]; benchmark?: CpmBenchmark }) {
  const { s, setS, example, set, pick } = useScenario<CpmInput>(CPM_DEFAULTS, '$500 for 200,000 views');
  let r: ReturnType<typeof cpmModel> | undefined; let error = '';
  try { r = cpmModel(s); } catch (e) { error = (e as Error).message; }
  const field = (key: keyof CpmInput, label: string, hint?: string, max?: number) => <NumberField label={label} value={s[key]} onChange={n => set(key, n)} hint={hint} max={max} />;
  // Switching what to solve keeps the numbers on screen: the last result becomes an input.
  const solve = (mode: number) => { pick('', { ...s, ...(r ? { cost: +r.cost.toFixed(2), impressions: Math.round(r.impressions), cpm: +r.cpm.toFixed(2) } : {}), mode }); };
  const report = `CPM Calculator\nHypothetical USD scenario. Solving for ${CPM_MODES[s.mode] ?? 'CPM'}. Inputs: ${JSON.stringify(s, null, 2)}\n${r ? `CPM ${usd(r.cpm)}. Cost ${usd(r.cost)}. Impressions ${whole(r.impressions)}. At a ${s.ctr}% click-through rate: ${whole(r.clicks)} clicks${r.cpc === null ? '' : `, ${usd(r.cpc)} per click`}. At ${s.install}% of clicks installing: ${whole(r.installs)} installs${r.cpi === null ? '' : `, ${usd(r.cpi)} per install`}.` : 'Invalid inputs'}\nCPM = cost ÷ impressions × 1,000. Click-through and install rates are your own assumptions.\nhttps://gimmethesauce.com/tools/cpm-calculator`;
  const bars = r && benchmark ? [...benchmark.placements, { label: 'Your CPM', cpm: r.cpm, yours: true }].sort((a, b) => a.cpm - b.cpm) as { label: string; cpm: number; yours?: boolean }[] : [];
  const widest = benchmark ? Math.max(...benchmark.placements.map(p => p.cpm)) : 1;
  const barScale = r ? Math.max(widest, Math.min(r.cpm, widest * 2.5)) : widest;
  return <><Examples<CpmInput> active={example} pick={pick} items={[{ name: '$500 for 200,000 views', values: {} }, { name: '$1,000 budget at an $8 CPM', values: { mode: 2, cost: 1000, cpm: 8 } }, { name: '1M impressions at a $5 CPM', values: { mode: 1, cpm: 5, impressions: 1000000 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>Two numbers in, one out</h2>
      <p className="decision-field-label" id="cpm-solve">I want to find</p>
      <div className="decision-chips" role="group" aria-labelledby="cpm-solve">{MODE_LABELS.map((label, mode) => <button key={label} type="button" aria-pressed={s.mode === mode} onClick={() => solve(mode)}>{label}</button>)}</div>
      {s.mode !== 1 && field('cost', s.mode === 2 ? 'Budget ($)' : 'Total cost ($)', s.mode === 0 ? 'Ad spend, or the fee for a creator post.' : undefined, 1e10)}
      {s.mode !== 0 && field('cpm', 'CPM ($)', 'Cost per 1,000 impressions.', 1e5)}
      {s.mode !== 2 && field('impressions', 'Impressions or views', undefined, 1e13)}
      <h3>From impressions to installs</h3>
      <div className="decision-fields-two">{field('ctr', 'Click-through rate (%)', benchmark ? `Meta median for subscription apps: ${benchmark.ctr}.` : 'Clicks ÷ impressions.', 100)}{field('install', 'Clicks that install (%)', 'Your own number: installs ÷ clicks.', 100)}</div>
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="CPM result"><p className="decision-kicker">{s.mode === 0 ? 'Cost per 1,000 impressions' : s.mode === 1 ? 'What those impressions cost' : 'What your budget buys'}</p>
        <div className="decision-number">{s.mode === 0 ? usd(r.cpm) : s.mode === 1 ? usd(r.cost) : compact(r.impressions)}<small>{s.mode === 0 ? `CPM · ${usd(r.cost)} ÷ ${whole(r.impressions)} × 1,000` : s.mode === 1 ? `${whole(r.impressions)} impressions × ${usd(r.cpm)} ÷ 1,000` : `impressions · ${usd(r.cost)} ÷ ${usd(r.cpm)} × 1,000`}</small></div>
        <p>One impression costs {tiny(r.perImpression)}.{benchmark ? <> Next to Meta ads for subscription apps: {positionOf({ better: 'lower', unit: '$' }, benchmark, r.cpm).sentence}</> : null}</p>
      </section>
      <ol className="decision-funnel" aria-label="From cost to installs">
        <li><span>Cost</span><strong>{usd(r.cost)}</strong><small>{usd(r.cpm)} CPM</small></li>
        <li><span>Impressions</span><strong>{compact(r.impressions)}</strong><small>{tiny(r.perImpression)} each</small></li>
        <li><span>Clicks</span><strong>{compact(r.clicks)}</strong><small>{r.cpc === null ? 'Enter a click-through rate' : `${usd(r.cpc)} per click`}</small></li>
        <li><span>Installs</span><strong>{compact(r.installs)}</strong><small>{r.cpi === null ? 'Enter both rates' : `${usd(r.cpi)} per install`}</small></li>
      </ol>
      {benchmark && <><h2>Your CPM next to Meta placements</h2><p>Median CPM for subscription apps by placement, {benchmark.period}. All placements together: {usd(benchmark.median)}, middle half {usd(benchmark.p25)} to {usd(benchmark.p75)}.</p>
        <ul className="decision-bars" aria-label="CPM by Meta placement, with yours">{bars.map(b => <li key={b.label} data-yours={b.yours ? 'true' : undefined}><span>{b.label}</span><div><i style={{ width: `${Math.max(2, Math.min(100, b.cpm / barScale * 100))}%` }} /></div><strong>{usd(b.cpm)}</strong></li>)}</ul>
        <p className="decision-note">{benchmark.name}. Creator posts and other networks price differently, and a cheap impression is not a customer: check what each click and install costs above. <Link href="/benchmarks/meta-ads">See every Meta ads benchmark</Link>.</p></>}
      <h2>The same CPM at other volumes</h2>
      <div className="decision-table" tabIndex={0} role="region" aria-label="Cost at this CPM by impressions"><table><thead><tr><th>Impressions</th><th>Cost at {usd(r.cpm)} CPM</th></tr></thead><tbody>{r.volumes.map(v => <tr key={v.impressions}><td>{whole(v.impressions)}</td><td>{usd(v.cost)}</td></tr>)}</tbody></table></div>
      <ScenarioActions slug="cpm-calculator" state={s} restore={setS} validate={cpmModel} report={report} /></>}</div></div>
    {r && <Mentor slug="cpm-calculator" mentors={['adapty-meta-ads', 'matt-gittleson']} roster={roster} heading="Is this CPM buying the right people?" body="Bring your CPM, click-through rate and install rate to the Adapty Ads analyst and the Matt Gittleson AI mentor. Check whether the reach is cheap or just the wrong audience. The button prepares an editable draft; nothing is sent yet." label="Review my CPM" title="My CPM and cost per install" report={report} ask="Help me read this CPM. Ask where the impressions come from (ad network, placement, country or a creator post), compare the cost per click and per install with relevant benchmarks, and tell me what to test first. Don’t treat cheap impressions as customers." />}
  </>;
}
