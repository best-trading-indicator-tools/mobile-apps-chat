'use client';
import { useState } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { INFLUENCER_DEFAULTS, influencerProfit, type InfluencerInput } from '@/lib/influencer-profit';
import { NumberField, ScenarioActions, usd } from './shared';

const whole = (n: number) => Math.round(n).toLocaleString('en-US');
const compact = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const shortMoney = (n: number) => (n < 0 ? '−$' : '$') + new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: Math.abs(n) < 1000 ? 0 : 1 }).format(Math.abs(n));
const rate = (n: number) => `${Number(n.toFixed(n < 0.1 ? 3 : 2))}%`;
const EXAMPLES = [
  { name: 'Base case', values: INFLUENCER_DEFAULTS },
  { name: 'Weak sponsored month', values: { ...INFLUENCER_DEFAULTS, views: 150000 } },
  { name: 'One video goes viral', values: { ...INFLUENCER_DEFAULTS, views: 3000000 } },
  { name: 'Double the install rate', values: { ...INFLUENCER_DEFAULTS, viewToInstall: 0.4 } },
];

function Chips({ options, value, onPick }: { options: [string, number][]; value: number; onPick: (n: number) => void }) {
  return <div className="decision-chips">{options.map(([label, n]) => <button type="button" key={label} aria-pressed={value === n} onClick={() => onPick(n)}>{label}</button>)}</div>;
}

export function InfluencerCalculator({ roster }: { roster: string[] }) {
  const [s, setS] = useState({ ...INFLUENCER_DEFAULTS }); const [example, setExample] = useState('Base case');
  const update = (key: keyof InfluencerInput, n: number) => { setS({ ...s, [key]: n }); setExample(''); };
  let r: ReturnType<typeof influencerProfit> | undefined; let error = '';
  try { r = influencerProfit(s); } catch (e) { error = (e as Error).message; }
  const field = (key: keyof InfluencerInput, label: string, hint?: string, max?: number) => <NumberField label={label} value={s[key]} onChange={n => update(key, n)} hint={hint} max={max} />;
  const funnel = s.trial ? `${s.trialStart}% install → trial, ${s.trialToPaid}% trial → paid` : `${s.installToPaid}% install → paid, no trial`;
  const report = r ? `Influencer → Profit\nHypothetical USD scenario, not a forecast. Every rate is an assumption until measured.\nInputs: ${JSON.stringify(s, null, 2)}\nOver ${s.months} months: ${whole(r.totalViews)} views, ${whole(r.installs)} installs, ${whole(r.payers)} paying subscribers (${s.viewToInstall}% views → install; ${funnel}).\nNet revenue after store fees: ${usd(r.net)}. Creator earns ${usd(r.creator)} (fixed ${usd(r.fixed)}, view bonus ${usd(r.bonus)}, revenue share ${usd(r.revenueShare)}). Other campaign costs: ${usd(s.other)}.\nYour result: ${usd(r.result)}. Break-even views → install: ${r.breakEvenViewToInstall === null ? 'none' : rate(r.breakEvenViewToInstall)}. Break-even views per month: ${r.breakEvenViews === null ? 'none' : whole(r.breakEvenViews)}.\nRevenue counts what each new subscriber pays within the entered amount; renewals beyond it, refunds, organic halo and incrementality are excluded.\nhttps://gimmethesauce.com/tools/influencer-profit` : '';
  return <>
    <div className="decision-examples" aria-label="Illustrative creator campaign scenarios">{EXAMPLES.map(e => <button key={e.name} aria-pressed={example === e.name} onClick={() => { setS({ ...e.values }); setExample(e.name); }}>{e.name}</button>)}</div>
    <div className="decision-workbench"><div className="decision-inputs"><h2>The creator’s campaign</h2>
      <div className="decision-fields-two">{field('views', 'Views per month', 'All platforms. Use their sponsored-post median, not their best video.', 1e10)}{field('months', 'Deal length (months)', undefined, 24)}</div>
      <h3>Your funnel</h3>
      {field('viewToInstall', 'Views → installs (%)', 'No public benchmark exists. Your biggest unknown: measure it with the creator’s link or code.', 100)}
      <label className="decision-field"><span>Free trial</span><select value={s.trial} onChange={e => update('trial', Number(e.target.value))}><option value={1}>Trial, then paid</option><option value={0}>No trial: install → paid</option></select></label>
      {s.trial ? <>
        <div className="decision-fields-two">{field('trialStart', 'Install → trial (%)', undefined, 100)}{field('trialToPaid', 'Trial → paid (%)', undefined, 100)}</div>
        <Chips options={[['Adapty global 11.2% / 27.8%', 11.2], ['North America 14.5% / 27.8%', 14.5]]} value={s.trialToPaid === 27.8 ? s.trialStart : -1} onPick={n => { setS({ ...s, trialStart: n, trialToPaid: 27.8 }); setExample(''); }} />
      </> : field('installToPaid', 'Install → paid (%)', 'Adapty’s global trial funnel multiplies to about 3.1%.', 100)}
      <h3>What a subscriber pays you</h3>
      <div className="decision-fields-two">{field('revenue', 'Revenue per subscriber ($)', 'e.g. a first annual payment. No renewals.')}{field('fee', 'Store / payment fee (%)', undefined, 100)}</div>
      <h3>The deal</h3>
      <div className="decision-fields-two">{field('fixed', 'Monthly fee ($)')}{field('share', 'Revenue share (% of net)', undefined, 100)}</div>
      <div className="decision-fields-two">{field('perThousand', 'View bonus ($ per 1K views)', undefined, 1e4)}{field('cap', 'Bonus cap per month ($)')}</div>
      {field('threshold', 'Bonus starts above (views / month)', 'Set the bonus or cap to 0 if the deal has none.', 1e10)}
      {field('other', 'Other campaign costs ($)', 'Production, product seeding, agency or tracking. Total for the deal.', 1e8)}
    </div><div className="decision-results">
      {error ? <p role="alert" className="decision-error">{error}</p> : r && <>
        <section className="decision-summary" aria-label="Influencer campaign result"><p className="decision-kicker">Your result after creator pay · {s.months} {s.months === 1 ? 'month' : 'months'}</p>
          <div className={'decision-number' + (r.result < 0 ? ' negative' : '')}>{r.result < 0 ? '−' : '+'}{money(Math.abs(r.result))}<small>{r.result < 0 ? 'The creator costs more than the subscribers bring in' : 'Subscribers bring in more than the creator costs'}</small></div>
          <p>{compact(r.totalViews)} views bring <strong>{whole(r.payers)} paying subscribers</strong> and {money(r.net)} after store fees. {r.breakEvenViews === null ? 'No view count breaks even at these rates.' : r.breakEvenViews <= s.views ? `You break even from about ${compact(r.breakEvenViews)} views a month.` : `You need about ${compact(r.breakEvenViews)} views a month to break even.`}</p>
          <div className="decision-result-grid"><div><span>Creator earns</span><strong>{money(r.creator)}</strong><small>{money(r.fixed)} fee · {money(r.bonus)} bonus · {money(r.revenueShare)} share</small></div><div><span>Cost per paying subscriber</span><strong>{r.costPerPayer === null ? '—' : usd(r.costPerPayer)}</strong><small>Creator pay + other costs ÷ subscribers</small></div><div><span>Views → install to break even</span><strong className={r.breakEvenViewToInstall !== null && r.breakEvenViewToInstall > s.viewToInstall ? 'negative' : ''}>{r.breakEvenViewToInstall === null ? 'None' : rate(r.breakEvenViewToInstall)}</strong><small>You entered {rate(s.viewToInstall)}</small></div></div>
        </section>
        <ol className="decision-funnel" aria-label="Campaign funnel">{[
          ['Views', compact(r.totalViews), `${compact(s.views)} × ${s.months} mo`],
          ['Installs', whole(r.installs), `${rate(s.viewToInstall)} of views`],
          ...(r.trials === null ? [] : [['Trials', whole(r.trials), `${rate(s.trialStart)} of installs`]]),
          ['Subscribers', whole(r.payers), r.trials === null ? `${rate(s.installToPaid)} of installs` : `${rate(s.trialToPaid)} of trials`],
          ['Net revenue', money(r.net), `after ${s.fee}% fee`],
        ].map(([label, value, note]) => <li key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></li>)}</ol>
        <h2>Which rate makes this deal work?</h2><p>Your result for {s.months} {s.months === 1 ? 'month' : 'months'} at other view counts and install rates. The outlined cell is your scenario. Everything else is held constant.</p>
        <div className="decision-table" tabIndex={0} role="region" aria-label="Result by monthly views and views-to-install rate"><table className="decision-matrix"><thead><tr><th>Views / month</th>{r.matrixRates.map(x => <th key={x}>{rate(x)}</th>)}</tr></thead><tbody>{r.matrix.map(row => { const peak = Math.max(1, ...r!.matrix.flatMap(m => m.cells.map(c => Math.abs(c.result)))); return <tr key={row.multiplier}><td>{compact(row.views)}{row.multiplier === 1 ? ' · yours' : ''}</td>{row.cells.map(c => <td key={c.rate} data-tone={(c.result >= 0 ? 'p' : 'n') + Math.min(3, 1 + Math.floor(Math.sqrt(Math.abs(c.result) / peak) * 3))} aria-current={row.multiplier === 1 && c.rate === s.viewToInstall ? 'true' : undefined}>{shortMoney(c.result)}</td>)}</tr>; })}</tbody></table></div>
        <div className="decision-table" tabIndex={0} role="region" aria-label="Where the revenue goes"><table><thead><tr><th>Where the money goes</th><th>USD</th></tr></thead><tbody>{([['Gross subscriber revenue', r.gross], ['Store / payment fees', -r.storeFee], ['Creator monthly fees', -r.fixed], ['Creator view bonus', -r.bonus], ['Creator revenue share', -r.revenueShare], ['Other campaign costs', -s.other], ['Your result', r.result]] as const).map(([name, value]) => <tr key={name}><td>{name}</td><td>{usd(value || 0)}</td></tr>)}</tbody></table></div>
        <p className="decision-note">Counts only the entered revenue per new subscriber. Renewals after it, refunds, organic lift from the content and subscribers who would have come anyway are excluded. Attribution is not incrementality.</p>
        <ScenarioActions slug="influencer-profit" state={s} restore={v => { setS(v); setExample(''); }} validate={influencerProfit} report={report} />
      </>}
    </div></div>
    {r && <section className="decision-mentor"><p className="decision-kicker">Before you sign</p><h2>Is this creator worth the retainer?</h2><p>Take the funnel to Blake Anderson and Alex (Content Rewards)’s AI mentors. Pressure-test the view estimate, the install rate and a smaller first test. The button prepares an editable draft; nothing is sent yet.</p><BlogMentorLink mentors={['blake-anderson', 'alexxgrowth']} roster={roster} title="My influencer deal decision" prompt={() => `Help me decide whether this influencer deal is worth it. Challenge my views estimate (sponsored posts often get far fewer views than organic ones), the views-to-install rate and the deal structure, and suggest a smaller measurable first test.\n\n${report}`} label="Review my influencer deal" source={{ kind: 'tool', slug: 'influencer-profit', placement: 'tool' }} /></section>}
  </>;
}
