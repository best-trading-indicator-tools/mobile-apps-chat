'use client';
import { useState } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import {
  CHURN_DEFAULTS, FEE_DEFAULTS, LTV_DEFAULTS, TRIAL_DEFAULTS, FEE_RATES,
  churnLifetime, ltvModel, storeFees, trialForecast, trialsForMrr,
  type ChurnInput, type FeeInput, type LtvInput, type TrialInput,
} from '@/lib/growth-math';
import { NumberField, ScenarioActions, usd } from './shared';

const pct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`;
const num = (n: number, digits = 1) => n.toLocaleString('en-US', { maximumFractionDigits: digits });

export function useScenario<T extends Record<string, number>>(defaults: T, first: string) {
  const [s, setS] = useState<T>({ ...defaults });
  const [example, setExample] = useState(first);
  const set = (key: keyof T, n: number) => { setS({ ...s, [key]: n }); setExample(''); };
  const pick = (name: string, values: Partial<T>) => { setS({ ...defaults, ...values }); setExample(name); };
  return { s, setS, example, set, pick };
}

export function Examples<T>({ items, active, pick }: { items: { name: string; values: Partial<T> }[]; active: string; pick: (name: string, values: Partial<T>) => void }) {
  return <div className="decision-examples" aria-label="Illustrative scenarios">{items.map(e => <button key={e.name} aria-pressed={active === e.name} onClick={() => pick(e.name, e.values)}>{e.name}</button>)}</div>;
}

export function Mentor({ slug, mentors, roster, heading, body, label, title, report, ask }: { slug: string; mentors: string[]; roster: string[]; heading: string; body: string; label: string; title: string; report: string; ask: string }) {
  return <section className="decision-mentor"><p className="decision-kicker">A calculation, not a forecast</p><h2>{heading}</h2><p>{body}</p>
    <BlogMentorLink mentors={mentors} roster={roster} title={title} prompt={() => `${ask}\n\n${report}`} label={label} source={{ kind: 'tool', slug, placement: 'tool' }} /></section>;
}

export function LtvCalculator({ roster }: { roster: string[] }) {
  const { s, setS, example, set, pick } = useScenario<LtvInput>(LTV_DEFAULTS, '8% monthly churn');
  let r: ReturnType<typeof ltvModel> | undefined; let error = '';
  try { r = ltvModel(s); } catch (e) { error = (e as Error).message; }
  const field = (key: keyof LtvInput, label: string, hint?: string, max?: number) => <NumberField label={label} value={s[key]} onChange={n => set(key, n)} hint={hint} max={max} />;
  const report = `LTV Calculator\nHypothetical monthly USD scenario. Inputs: ${JSON.stringify(s, null, 2)}\n${r ? `Contribution per paying month ${usd(r.contribution)}. Simple LTV ${usd(r.simple)}. ${s.horizon}-month LTV ${usd(r.horizonLtv)}. Average lifetime ${num(r.lifetime)} months. ${r.ratio !== null ? `LTV:CAC ${r.ratio.toFixed(2)}.` : ''} Payback ${r.payback === null ? `not within ${s.horizon} months` : `month ${r.payback}`}.` : 'Invalid inputs'}\nConstant monthly churn applied at each renewal; first month always paid. Contribution after refunds, store/payment fee and variable cost.\nhttps://gimmethesauce.com/tools/ltv`;
  return <><Examples<LtvInput> active={example} pick={pick} items={[{ name: '8% monthly churn', values: {} }, { name: 'Sticky: 4% churn', values: { churn: 4 } }, { name: 'Leaky: 15% churn', values: { churn: 15 } }, { name: '30% store fee', values: { fee: 30 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>One paying customer</h2>
      <div className="decision-fields-two">{field('price', 'Price per month ($)')}{field('churn', 'Monthly churn (%)', 'Share of payers lost at each renewal.', 100)}</div>
      <div className="decision-fields-two">{field('fee', 'Store or payment fee (%)', undefined, 100)}{field('refund', 'Refunds (%)', undefined, 100)}</div>
      <div className="decision-fields-two">{field('variable', 'Variable cost per month ($)', 'Hosting, AI usage, support.')}{field('cac', 'Acquisition cost, CAC ($)')}</div>
      {field('horizon', 'Horizon (months)', 'For the capped LTV and payback.', 120)}
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="LTV result"><p className="decision-kicker">Lifetime value · per paying customer</p>
        <div className="decision-number">{usd(r.simple)}<small>contribution over an average {num(r.lifetime)}-month lifetime</small></div>
        <p>{usd(r.contribution)} contribution each paying month ÷ {s.churn}% churn. Over {s.horizon} months the same customer brings {usd(r.horizonLtv)}.</p>
        <div className="decision-result-grid">
          <div><span>LTV : CAC</span><strong>{r.ratio === null ? '—' : r.ratio.toFixed(2) + '×'}</strong><small>{r.ratio === null ? 'Enter a CAC' : r.ratio >= 3 ? 'Comfortable on this model' : r.ratio >= 1 ? 'Recovers CAC, thin margin' : 'Loses money per customer'}</small></div>
          <div><span>Payback</span><strong>{r.payback === null ? `> ${s.horizon} mo` : `Month ${r.payback}`}</strong><small>Cumulative contribution ≥ CAC</small></div>
          <div><span>{s.horizon}-month LTV</span><strong>{usd(r.horizonLtv)}</strong><small>Capped at your horizon</small></div>
        </div></section>
      <details><summary className="cursor-pointer text-sm">Inspect the monthly ledger</summary><div className="decision-table" tabIndex={0} role="region" aria-label="LTV ledger"><table><thead><tr><th>Month</th><th>Still paying</th><th>Cumulative contribution</th></tr></thead><tbody>{r.rows.map(row => <tr key={row.month}><td>{row.month}</td><td>{pct(row.active)}</td><td>{usd(row.cumulative)}</td></tr>)}</tbody></table></div></details>
      <ScenarioActions slug="ltv" state={s} restore={setS} validate={ltvModel} report={report} /></>}</div></div>
    {r && <Mentor slug="ltv" mentors={['adapty-subscriptions', 'marc-louvion']} roster={roster} heading="Is your LTV worth the acquisition cost?" body="Bring your LTV, CAC and churn to the Adapty Subscriptions analyst and Marc Louvion. Check which number to improve first and what evidence it needs." label="Review my LTV and CAC" title="My LTV and CAC" report={report} ask="Help me read this LTV calculation. Check the churn and margin assumptions, compare LTV with CAC, and tell me which lever to test first. Don’t assume churn stays constant." />}
  </>;
}

export function StoreFeeCalculator({ roster }: { roster: string[] }) {
  const { s, setS, example, set, pick } = useScenario<FeeInput>(FEE_DEFAULTS, '15% reduced rate');
  let r: ReturnType<typeof storeFees> | undefined; let error = '';
  try { r = storeFees(s); } catch (e) { error = (e as Error).message; }
  const report = `App Store & Google Play Fee Calculator\nHypothetical USD scenario. Inputs: ${JSON.stringify(s, null, 2)}\n${r ? `Per sale: ${usd(s.price)} price, ${usd(r.taxPerUnit)} tax, ${usd(r.commission)} commission, ${usd(r.proceeds)} proceeds. Per month: ${usd(r.monthlyProceeds)} proceeds from ${s.units} sales.` : 'Invalid inputs'}\nTax removed from a tax-inclusive price before commission. Check your actual program and regional terms.\nhttps://gimmethesauce.com/tools/app-store-fees`;
  return <><Examples<FeeInput> active={example} pick={pick} items={[{ name: '15% reduced rate', values: {} }, { name: '30% standard rate', values: { rate: 30 } }, { name: 'EU price incl. 20% VAT', values: { tax: 20 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>One price, one month</h2>
      <div className="decision-fields-two"><NumberField label="Customer price ($)" value={s.price} onChange={n => set('price', n)} hint="What the customer pays." /><NumberField label="Sales per month" value={s.units} onChange={n => set('units', n)} step="1" /></div>
      <label className="decision-field"><span>Commission rate</span><select value={FEE_RATES.some(x => x.rate === s.rate) ? String(s.rate) : 'custom'} onChange={e => e.target.value !== 'custom' && set('rate', Number(e.target.value))}>{FEE_RATES.map(x => <option key={x.rate} value={x.rate}>{x.label}</option>)}<option value="custom">Custom</option></select></label>
      <NumberField label="Commission (%)" value={s.rate} onChange={n => set('rate', n)} max={100} hint="Apple’s Small Business Program and subscriptions after a year of paid service are 15%; Google Play subscriptions are 15%. Check your own terms." />
      <NumberField label="Sales tax or VAT included in price (%)" value={s.tax} onChange={n => set('tax', n)} max={100} hint="0 for US-style prices that exclude tax." />
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="Store fee result"><p className="decision-kicker">Your proceeds · per sale</p>
        <div className="decision-number">{usd(r.proceeds)}<small>of every {usd(s.price)} sale{r.keepShare !== null && ` (${pct(r.keepShare)})`}</small></div>
        <p>{usd(r.taxPerUnit)} goes to tax and {usd(r.commission)} to the store. At {num(s.units, 0)} sales a month you keep {usd(r.monthlyProceeds)} of {usd(r.monthlyGross)}.</p>
        <div className="decision-result-grid">{r.compare.map(c => <div key={c.rate}><span>{c.label}</span><strong>{usd(c.proceeds)}</strong><small>Proceeds per month</small></div>)}<div><span>Store commission</span><strong>{usd(r.monthlyCommission)}</strong><small>Per month at {s.rate}%</small></div></div>
      </section>
      <ScenarioActions slug="app-store-fees" state={s} restore={setS} validate={storeFees} report={report} /></>}</div></div>
    {r && <Mentor slug="app-store-fees" mentors={['adapty-subscriptions', 'jake-mor']} roster={roster} heading="Does your price still work after fees?" body="Bring your proceeds to the Adapty Subscriptions analyst and Jake Mor. Check whether your price, plan mix or web checkout deserves a test." label="Review my pricing after fees" title="My proceeds after store fees" report={report} ask="Here are my proceeds after app store fees. Help me check whether my price leaves enough margin, and what pricing or packaging test is worth running. Don’t assume my fee rate or region." />}
  </>;
}

export function TrialCalculator({ roster }: { roster: string[] }) {
  const { s, setS, example, set, pick } = useScenario<TrialInput>(TRIAL_DEFAULTS, '30% trial conversion');
  const [target, setTarget] = useState(10000);
  let r: ReturnType<typeof trialForecast> | undefined; let error = '';
  try { r = trialForecast(s); } catch (e) { error = (e as Error).message; }
  const needed = r ? trialsForMrr(s, target) : null;
  const field = (key: keyof TrialInput, label: string, hint?: string, max?: number) => <NumberField label={label} value={s[key]} onChange={n => set(key, n)} hint={hint} max={max} />;
  const report = `Trial → Paid Forecast\nHypothetical monthly USD scenario. Inputs: ${JSON.stringify(s, null, 2)}\n${r ? `${num(r.newPayers)} new payers a month. After ${s.months} months: ${num(r.payers)} payers, ${usd(r.mrr)} MRR, ${usd(r.proceeds)} cumulative proceeds after fees. Steady state: ${r.steadyPayers === null ? 'no churn entered' : `${num(r.steadyPayers)} payers, ${usd(r.steadyMrr!)} MRR`}.` : 'Invalid inputs'}\nSame trial volume every month; monthly churn applied to existing payers before new conversions.\nhttps://gimmethesauce.com/tools/trial-to-paid`;
  return <><Examples<TrialInput> active={example} pick={pick} items={[{ name: '30% trial conversion', values: {} }, { name: '15% conversion', values: { conversion: 15 } }, { name: 'Double the trials', values: { trials: 1000 } }, { name: '5% churn', values: { churn: 5 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>Your monthly trial funnel</h2>
      <div className="decision-fields-two">{field('trials', 'Trial starts per month')}{field('conversion', 'Trial → paid (%)', undefined, 100)}</div>
      <div className="decision-fields-two">{field('price', 'Monthly price ($)')}{field('churn', 'Monthly churn (%)', 'Paying subscribers lost each month.', 100)}</div>
      <div className="decision-fields-two">{field('fee', 'Store or payment fee (%)', undefined, 100)}{field('months', 'Months to forecast', undefined, 60)}</div>
      <NumberField label="Target MRR ($)" value={target} onChange={setTarget} hint="We work out the trials a month you’d need at steady state." />
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="Trial forecast result"><p className="decision-kicker">MRR after {s.months} months</p>
        <div className="decision-number">{usd(r.mrr)}<small>from {num(r.payers)} paying subscribers</small></div>
        <p>{num(r.newPayers)} trials convert each month. Churn takes {s.churn}% of payers each month, so MRR levels off at {r.steadyMrr === null ? 'no ceiling (no churn entered)' : usd(r.steadyMrr)}.</p>
        <div className="decision-result-grid">
          <div><span>Steady-state payers</span><strong>{r.steadyPayers === null ? '—' : num(r.steadyPayers, 0)}</strong><small>New payers ÷ churn</small></div>
          <div><span>Cumulative proceeds</span><strong>{usd(r.proceeds)}</strong><small>After {s.fee}% fees</small></div>
          <div><span>Trials/month for {usd(target)} MRR</span><strong>{needed === null || !Number.isFinite(target) ? '—' : num(Math.ceil(needed), 0)}</strong><small>At steady state</small></div>
        </div></section>
      <details><summary className="cursor-pointer text-sm">Inspect the monthly ledger</summary><div className="decision-table" tabIndex={0} role="region" aria-label="Trial forecast ledger"><table><thead><tr><th>Month</th><th>Paying subscribers</th><th>MRR</th><th>Cumulative proceeds</th></tr></thead><tbody>{r.rows.map(row => <tr key={row.month}><td>{row.month}</td><td>{num(row.payers)}</td><td>{usd(row.mrr)}</td><td>{usd(row.proceeds)}</td></tr>)}</tbody></table></div></details>
      <ScenarioActions slug="trial-to-paid" state={s} restore={setS} validate={trialForecast} report={report} /></>}</div></div>
    {r && <Mentor slug="trial-to-paid" mentors={['adapty', 'adapty-subscriptions']} roster={roster} heading="Which part of the funnel moves MRR most?" body="Bring your trial volume, conversion and churn to Adapty’s paywall and subscription analysts. Compare them with published benchmarks and pick one test." label="Review my trial funnel" title="My trial-to-paid forecast" report={report} ask="Help me read this trial-to-paid forecast. Compare my conversion and churn with relevant benchmarks, and tell me whether to work on trial volume, conversion or retention first." />}
  </>;
}

export function ChurnCalculator({ roster }: { roster: string[] }) {
  const { s, setS, example, set, pick } = useScenario<ChurnInput>(CHURN_DEFAULTS, '8% monthly churn');
  let r: ReturnType<typeof churnLifetime> | undefined; let error = '';
  try { r = churnLifetime(s); } catch (e) { error = (e as Error).message; }
  const report = `Churn → Lifetime Calculator\nInputs: ${JSON.stringify(s, null, 2)}\n${r ? `Average lifetime ${num(r.lifetime)} months; half-life ${num(r.halfLife)} months; ${pct(r.annualRetention)} still paying after 12 months. Revenue per starting subscriber: ${usd(r.revenue12)} in 12 months, ${usd(r.revenue24)} in 24 months, ${usd(r.lifetimeRevenue)} lifetime.` : 'Invalid inputs'}\nConstant monthly churn; gross revenue before fees.\nhttps://gimmethesauce.com/tools/churn-to-lifetime`;
  return <><Examples<ChurnInput> active={example} pick={pick} items={[{ name: '8% monthly churn', values: {} }, { name: '3% (sticky SaaS)', values: { churn: 3 } }, { name: '15% (consumer app)', values: { churn: 15 } }]} />
    <div className="decision-workbench"><div className="decision-inputs"><h2>Your churn</h2>
      <NumberField label="Monthly churn (%)" value={s.churn} onChange={n => set('churn', n)} max={100} hint="Share of paying subscribers lost each month." />
      <div className="decision-fields-two"><NumberField label="Starting subscribers" value={s.subscribers} onChange={n => set('subscribers', n)} /><NumberField label="Monthly price ($)" value={s.price} onChange={n => set('price', n)} /></div>
    </div>
    <div className="decision-results">{error ? <p role="alert" className="decision-error">{error}</p> : r && <>
      <section className="decision-summary" aria-label="Churn result"><p className="decision-kicker">Average customer lifetime</p>
        <div className="decision-number">{num(r.lifetime)} months<small>at {s.churn}% monthly churn</small></div>
        <p>Half of a starting group is gone after {num(r.halfLife)} months, and {pct(r.annualRetention)} are still paying after a year. Each starting subscriber brings {usd(r.lifetimeRevenue)} over their lifetime, before fees.</p>
        <div className="decision-result-grid">
          <div><span>Revenue, first 12 months</span><strong>{usd(r.revenue12)}</strong><small>Per starting subscriber</small></div>
          <div><span>Revenue, first 24 months</span><strong>{usd(r.revenue24)}</strong><small>Per starting subscriber</small></div>
          <div><span>Kept after 12 months</span><strong>{num(r.checkpoints.find(c => c.month === 12)!.remaining, 0)}</strong><small>of {num(s.subscribers, 0)}</small></div>
        </div></section>
      <div className="decision-table" tabIndex={0} role="region" aria-label="Retention checkpoints"><table><thead><tr><th>After</th><th>Still paying</th><th>Subscribers</th></tr></thead><tbody>{r.checkpoints.map(c => <tr key={c.month}><td>{c.month} {c.month === 1 ? 'month' : 'months'}</td><td>{pct(c.share)}</td><td>{num(c.remaining, 0)}</td></tr>)}</tbody></table></div>
      <ScenarioActions slug="churn-to-lifetime" state={s} restore={setS} validate={churnLifetime} report={report} /></>}</div></div>
    {r && <Mentor slug="churn-to-lifetime" mentors={['adapty-subscriptions', 'jon-yongfook']} roster={roster} heading="Where is your churn coming from?" body="Bring your churn to the Adapty Subscriptions analyst and Jon Yongfook. Separate failed payments from cancellations and choose the first retention fix to test." label="Review my churn" title="My churn and customer lifetime" report={report} ask="Help me read my churn. Ask how I measure it, separate voluntary from involuntary churn, and suggest the first retention test. Don’t assume churn is constant over the customer lifetime." />}
  </>;
}
