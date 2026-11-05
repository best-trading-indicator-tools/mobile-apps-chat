'use client';

import { useId, useMemo, useState } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { PAYBACK_DEFAULTS, PAYBACK_LIMITS, PAYBACK_CSV_TEMPLATE, exportPaybackCsv, forecastPayback, normalizeForecast, observedPayback, parsePaybackCsv, validDate, type ForecastInput, type PaybackResult } from '@/lib/payback-model';
import './payback.css';

type NumericKey = keyof typeof PAYBACK_LIMITS;
const STORAGE = 'sauce:ads-payback:v1';
function Field({ label, value, onChange, min = 0, max = 1e7, step = 'any', suffix, hint }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: string; suffix?: string; hint?: string }) {
  const id = useId();
  return <div className="pb-field"><label htmlFor={id}>{label}</label><div className="pb-input"><input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={value} onChange={event => onChange(event.target.value === '' ? 0 : Number(event.target.value))} aria-describedby={hint ? id+'-hint' : undefined} />{suffix && <span>{suffix}</span>}</div>{hint && <p id={id+'-hint'}>{hint}</p>}</div>;
}
function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Curve({ result, money, observed }: { result: PaybackResult; money: (value: number) => string; observed: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const { points, spend } = result; const end = points.at(-1)!;
  const lo = Math.min(0, ...points.map(p => p.contribution));
  const hi = Math.max(spend*1.2, ...points.map(p => p.contribution), 1);
  const x = (d: number) => 64+d/Math.max(1,end.day)*588;
  const y = (v: number) => 260-(v-lo)/(hi-lo)*210;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.day).toFixed(2)},${y(p.contribution).toFixed(2)}`).join(' ');
  const point = points[Math.min(selected ?? points.length-1, points.length-1)];
  return <div className="pb-curve">
    <div className="pb-chart-legend"><span><i />Cash after service costs</span><span><i />Acquisition cost</span></div>
    <svg viewBox="0 0 700 312" role="img" aria-label={`${observed ? 'Entered' : 'Forecast'} cash after service costs against acquisition cost. Exact numbers are in the table below.`}>
      {[0,.5,1].map(t => <g key={t}><line x1="64" x2="652" y1={y(lo+(hi-lo)*t)} y2={y(lo+(hi-lo)*t)} stroke="#303039" /><text x="54" y={y(lo+(hi-lo)*t)+4} textAnchor="end" fill="#9d9da9" fontSize="13">{new Intl.NumberFormat('en', {notation:'compact',maximumFractionDigits:1}).format(lo+(hi-lo)*t)}</text></g>)}
      <path d={path+` L${x(end.day)},${y(lo)} L${x(points[0].day)},${y(lo)} Z`} fill="#162c28" />
      <line x1="64" x2="652" y1={y(spend)} y2={y(spend)} stroke="#ff9966" strokeWidth="2" strokeDasharray="6 6" />
      <path d={path} fill="none" stroke="#9be5ca" strokeWidth="3" strokeLinejoin="round" />
      {observed && points.map(p => <circle key={p.day} cx={x(p.day)} cy={y(p.contribution)} r="4" fill="#9be5ca" />)}
      <line x1={x(point.day)} x2={x(point.day)} y1="40" y2="260" stroke="#6b7774" strokeDasharray="3 5" />
      <circle cx={x(point.day)} cy={y(point.contribution)} r="6" fill="#9be5ca" stroke="#111417" strokeWidth="3" />
      {[0,.5,1].map(t => <text key={t} x={x(Math.round(end.day*t))} y="292" textAnchor="middle" fill="#a9a9b4" fontSize="13">Day {Math.round(end.day*t)}</text>)}
    </svg>
    <div className="pb-mobile-axis" aria-hidden="true"><span>Day 0</span><span>Day {end.day}</span></div>
    <div className="pb-scrub"><label htmlFor="payback-chart-day">Day {point.day} <strong>{money(point.contribution)}</strong></label><input id="payback-chart-day" type="range" min="0" max={points.length-1} value={Math.min(selected ?? points.length-1,points.length-1)} onChange={e => setSelected(Number(e.target.value))} /><p>{observed ? 'Lines join your checkpoints; values between them are unknown.' : 'Expected values for one acquired cohort. Use the slider to inspect a day.'}</p></div>
  </div>;
}

export function PaybackCalculator({ roster }: { roster: string[] }) {
  const [s, setS] = useState<ForecastInput>({ ...PAYBACK_DEFAULTS });
  const [mode, setMode] = useState<'forecast'|'observed'>('forecast');
  const [currency, setCurrency] = useState('USD');
  const [csv, setCsv] = useState('day,net_receipts,service_cost\n');
  const [basis, setBasis] = useState('Not specified');
  const [observedDays, setObservedDays] = useState(0);
  const [example, setExample] = useState(true);
  const [status, setStatus] = useState('');
  const [fileError, setFileError] = useState('');
  const [compare, setCompare] = useState(false);
  const money = (v: number) => new Intl.NumberFormat('en', {style:'currency',currency,maximumFractionDigits:0}).format(v);
  const decimalMoney = (v: number) => new Intl.NumberFormat('en', {style:'currency',currency,maximumFractionDigits:2}).format(v);
  const unit = s.audience === 'app' ? 'install' : 'signup';
  const inputError = !validDate(s.start) ? 'Choose a valid cohort start date.' : (Object.keys(PAYBACK_LIMITS) as NumericKey[]).find(key => !Number.isFinite(s[key]) || s[key] < PAYBACK_LIMITS[key][0] || s[key] > PAYBACK_LIMITS[key][1] || (['months','trialDays','payoutDays'].includes(key) && !Number.isInteger(s[key]))) ? 'One of your numbers is outside its allowed range. Days and months must be whole numbers.' : '';
  const forecast = useMemo(() => forecastPayback(s), [s]);
  let result: PaybackResult | null = mode === 'forecast' && !inputError ? forecast : null;
  let observedError = '';
  if (mode === 'observed') {
    try {
      const rows = parsePaybackCsv(csv);
      if (!Number.isInteger(observedDays) || observedDays < 0 || observedDays > 730) throw Error('Enter a whole cohort age from 0 to 730 days.');
      if (rows.some(row=>row.day>observedDays)) throw Error('A checkpoint is older than your cohort. Remove immature checkpoints or correct the measured cohort age.');
      result = observedPayback(rows,s.media,s.upfront,s.acquired);
    }
    catch (error) { observedError = error instanceof Error ? error.message : 'Check your measurements.'; }
  }
  if (inputError) result = null;
  const final = result?.points.at(-1);
  const update = (key: NumericKey, value: number) => { setS(prev => ({...prev,[key]:value})); setExample(false); setStatus(''); };
  const field = (key: NumericKey, label: string, suffix?: string, hint?: string) => <Field key={key} label={label} value={s[key]} onChange={v=>update(key,v)} min={PAYBACK_LIMITS[key][0]} max={PAYBACK_LIMITS[key][1]} suffix={suffix} hint={hint} step={['months','trialDays','payoutDays'].includes(key) ? '1' : 'any'} />;
  function save() {
    try { localStorage.setItem(STORAGE, JSON.stringify({version:1,s,currency,mode,csv,basis,example,observedDays})); setStatus('Saved in this browser.'); }
    catch { setStatus('Browser storage is unavailable. You can still export the table.'); }
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE); if (!raw) { setStatus('No saved scenario in this browser yet.'); return; }
      const data = JSON.parse(raw); if (data.version !== 1) throw Error('version');
      setS(normalizeForecast(data.s)); setCurrency(['USD','EUR','GBP'].includes(data.currency) ? data.currency : 'USD');
      setMode(data.mode === 'observed' ? 'observed' : 'forecast');
      setCsv(typeof data.csv === 'string' && data.csv.length <= 100000 ? data.csv : 'day,net_receipts,service_cost\n');
      setBasis(['Not specified','Deduplicated MMP attribution','Tracked campaign links / codes','Ad platform reported','Blended acquisition'].includes(data.basis) ? data.basis : 'Not specified');
      setExample(data.example === true); setStatus('Saved scenario loaded.');
      setObservedDays(typeof data.observedDays === 'number' && Number.isInteger(data.observedDays) && data.observedDays>=0 && data.observedDays<=730 ? data.observedDays : 0);
    } catch { setStatus('Could not read this saved scenario. Your current inputs are unchanged.'); }
  }
  function draft() {
    const checkpoints = result ? result.points.filter((_,i)=>i===0||i===result!.points.length-1||i%Math.max(1,Math.ceil(result!.points.length/10))===0).map(p=>`Day ${p.day}: cumulative net cash ${p.receipts.toFixed(2)}, cumulative service costs ${p.service.toFixed(2)}`).join('\n') : 'No valid measured checkpoints entered yet.';
    return `Help me evaluate paid acquisition for my ${s.audience === 'app' ? 'app' : 'SaaS'}. These are ${mode === 'forecast' ? 'hypothetical assumptions, not observed performance' : 'user-entered measurements, not independently verified'}. Currency: ${currency}. Acquisition date: ${s.start}. Ad spend: ${s.media}; other upfront costs: ${s.upfront}; acquired ${unit}s: ${s.acquired}. Attribution basis: ${basis}.\n${mode === 'forecast' ? `One cohort; ${s.conversion}% become paying customers after ${s.trialDays} days; ${s.price} per ${s.annual ? 'year' : 'month'}; ${s.churn}% lost per renewal; ${s.fee}% fees, ${s.refund}% refunds; ${s.service}/active paying user/month service costs; payout delay ${s.payoutDays} days. Horizon: ${s.months} calendar months.\n` : `Youngest customer age at measurement: ${observedDays} days. Selected checkpoints (not the full export):\n${checkpoints}\n`}${result ? `At day ${final!.day}: cash after acquisition ${result.endBalance.toFixed(2)}; largest recorded/modelled cash need ${result.cashNeeded.toFixed(2)}; recovery ${result.payback === null ? 'not reached within this horizon' : 'by day '+result.payback+' within this horizon'}.\n` : ''}Check the weakest assumptions, missing costs, attribution and cohort maturity. Help me design the next small test. Do not treat a forecast as proof of profitability or assume acquisition costs stay constant when scaling. Nothing has been sent yet; I can add product context here.`;
  }
  return <div className="payback-app">
    <header className="pb-hero"><div><p className="pb-eyebrow">Paid growth, with the receipts</p><h1>Ads <span>→</span> Payback</h1><p>Know what you can spend.<br />See when it comes back.</p></div><div className="pb-hero-aside"><span className="pb-orbit" aria-hidden="true">↗</span><p>One campaign. One customer group.<br />A clear view of the money.</p></div></header>
    <div className="pb-toolbar"><div className="pb-modes" role="group" aria-label="Calculation mode"><button type="button" aria-pressed={mode === 'forecast'} onClick={()=>setMode('forecast')}>Plan a campaign</button><button type="button" aria-pressed={mode === 'observed'} onClick={()=>setMode('observed')}>Check real results</button></div><div className="pb-actions"><button onClick={save}>Save</button><button onClick={load}>Load</button><label className="sr-only" htmlFor="payback-currency">Currency for all amounts</label><select id="payback-currency" value={currency} onChange={e=>setCurrency(e.target.value)}><option>USD</option><option>EUR</option><option>GBP</option></select></div></div>
    <p className="pb-status" role="status">{status || 'Private by default. Inputs stay here; no account connection required. Currency selection does not convert amounts.'}</p>
    <div className="pb-workspace">
      <aside className="pb-controls" aria-label="Campaign inputs">
        <div className="pb-controls-title"><h2>Your campaign</h2><span>{mode === 'forecast' ? 'Assumptions' : 'Measurements'}</span></div>
        <div className="pb-control-section"><div className="pb-product" role="group" aria-label="Product type"><button aria-pressed={s.audience === 'app'} onClick={()=>setS({...s,audience:'app'})}>Mobile app</button><button aria-pressed={s.audience === 'saas'} onClick={()=>setS({...s,audience:'saas'})}>SaaS</button></div>
          <div className="pb-field"><label htmlFor="payback-start">Cohort acquisition date</label><div className="pb-input"><input id="payback-start" type="date" min="2000-01-01" max="2099-12-31" value={s.start} onChange={e=>{setS({...s,start:e.target.value});setExample(false);}} /></div><p>Group customers acquired together; avoid mixing cohorts of different ages.</p></div>
          {field('media','Ad spend',currency)}{field('upfront','Other upfront costs',currency,'Creative, agency, trial usage or other campaign costs. Include each cost once.')}{field('acquired',s.audience === 'app' ? 'Attributed installs' : 'Attributed signups',undefined,'Use the same campaign, dates, currency and attribution basis throughout.')}
          <div className="pb-field"><label htmlFor="payback-attribution">Attribution basis</label><select id="payback-attribution" value={basis} onChange={e=>setBasis(e.target.value)}>{['Not specified','Deduplicated MMP attribution','Tracked campaign links / codes','Ad platform reported','Blended acquisition'].map(v=><option key={v}>{v}</option>)}</select></div>
        </div>
        {mode === 'forecast' && <>
          <div className="pb-control-section"><h3>What customers pay</h3>{field('conversion',`${s.audience === 'app' ? 'Install' : 'Signup'} → paying customer`,'%','Includes the full path through any free trial.')}
            <div className="pb-field"><label htmlFor="payback-billing">Billing interval</label><select id="payback-billing" value={s.annual ? 'annual' : 'monthly'} onChange={e=>{setS({...s,annual:e.target.value==='annual'});setExample(false);}}><option value="monthly">Monthly</option><option value="annual">Annual, paid upfront</option></select></div>
            {field('price',s.annual ? 'Full annual price, excluding sales tax' : 'Monthly price, excluding sales tax',currency)}{field('churn',s.annual ? 'Customers lost at each annual renewal' : 'Customers lost at each monthly renewal','%')}{field('trialDays','Days until first payment','days')}
          </div>
          <details className="pb-advanced" open><summary>Fees, costs & timing</summary><div>{field('fee','Store / payment fees','%')}{field('refund','Revenue refunded','%')}{field('service','Service cost / paying user / month',currency,'AI, hosting and variable support. Add free-user and trial costs to upfront costs.')}{field('payoutDays','Payment → cash received','days','A fixed delay scenario; actual payout schedules vary.')}{field('months','Forecast horizon','months')}</div></details>
        </>}
        {inputError && <p className="pb-error" role="alert">{inputError}</p>}
      </aside>
      <div className="pb-main">
        {mode === 'observed' && <section className="pb-import"><div className="pb-section-heading"><div><p className="pb-eyebrow">Bring your evidence</p><h2>Follow the money you received.</h2></div><span className="pb-badge">Local CSV</span></div><p>Enter cumulative cash received after refunds, taxes and payment/store fees, plus cumulative service costs, for this same customer group. Include unpaid users’ costs too. Do not use MRR or gross revenue.</p>
          <div className="mt-5 max-w-xs"><Field label="Youngest customer’s age at measurement" value={observedDays} onChange={setObservedDays} max={730} step="1" suffix="days" hint="Only include checkpoints every customer in this cohort has reached." /></div>
          <label htmlFor="payback-csv" className="pb-csv-label">Checkpoints · day,net_receipts,service_cost</label><textarea id="payback-csv" value={csv} spellCheck={false} onChange={e=>{setCsv(e.target.value);setFileError('');}} placeholder={'day,net_receipts,service_cost\n30, YOUR_NET_CASH, YOUR_COSTS'} />
          <div className="pb-import-actions"><label className="pb-upload">Import CSV<input type="file" accept=".csv,text/csv" onChange={async e=>{const file=e.target.files?.[0]; if(!file)return; try { if(file.size>100000)throw Error('Use a file smaller than 100 KB.'); const text=await file.text(); parsePaybackCsv(text); setCsv(text); setFileError(''); setStatus('CSV imported locally. Review the cohort, currency and net-cash definition.'); }catch(error){setFileError(error instanceof Error?error.message:'Could not read this CSV.');} e.target.value='';}} /></label><button onClick={()=>download(PAYBACK_CSV_TEMPLATE,'payback-input-template.csv')}>Download template</button><button onClick={()=>{setCsv('day,net_receipts,service_cost\n');setFileError('');}}>Clear</button></div>
          <p className="pb-small">Our three-column template, not a direct vendor export. Map your Adapty, RevenueCat, Stripe and campaign data into it. Blank cells are not zero. Net receipts may fall after refunds.</p>
          {(fileError || (csv.trim() !== 'day,net_receipts,service_cost' && observedError)) && <p className="pb-error" role="alert">{fileError || observedError}</p>}
        </section>}
        {result && final ? <>
          <section id="payback-result" className="pb-answer" data-positive={result.endBalance>=0} aria-label="Payback result">
            <div className="pb-answer-top"><span className="pb-badge">{mode === 'observed' ? 'Your entered data · not independently verified' : example ? 'Illustrative example · editable assumptions' : 'Forecast · your assumptions'}</span><span className="pb-period">Through day {final.day}</span></div>
            <p className="pb-answer-label">{mode === 'observed' ? 'Cash recovered at your checkpoints' : 'Estimated cash payback'}</p><h2>{result.payback === null ? <>Not recovered<span>within this horizon</span></> : <>{mode === 'observed' ? 'By day ' : 'Day '}{result.payback}<span>{mode === 'observed' ? 'at a recorded checkpoint' : 'under these assumptions'}</span></>}</h2>
            <p className="pb-answer-copy">{money(result.spend)} invested. {money(final.contribution)} {mode === 'observed' ? 'entered' : 'estimated'} cash after service costs by day {final.day}. {result.payback !== null ? 'Balance stays nonnegative at all subsequent points shown.' : 'Later payments may change this; they are not assumed here.'}</p>
            <div className="pb-metrics"><div><span>Cash after acquisition</span><strong>{money(result.endBalance)}</strong><small>Through day {final.day}</small></div><div><span>{mode === 'observed' ? 'Recorded cash need' : 'Cash to fund this cohort'}</span><strong>{money(result.cashNeeded)}</strong><small>{mode === 'observed' ? 'A lower bound between checkpoints' : 'Largest modeled cash deficit'}</small></div><div><span>Max media cost / {unit}</span><strong>{result.maxMediaCost < 0 ? 'None yet' : decimalMoney(result.maxMediaCost)}</strong><small>Current: {decimalMoney(result.mediaCost)} · day {final.day} limit</small></div></div>
            <Curve key={mode} result={result} money={money} observed={mode === 'observed'} />
          </section>
          {mode === 'forecast' && <section className="pb-sensitivity"><div><p className="pb-eyebrow">Stress-test the spend</p><h3>What if acquisition gets harder?</h3><p>Same customer group and behavior. Change only the cost per {unit}.</p></div><div className="pb-scenario-grid">{[{label:'Cost −20%',factor:.8},{label:'Your inputs',factor:1},{label:'Cost +25%',factor:1.25}].map(({label,factor})=>{const stress=forecastPayback({...s,media:s.media*factor}); return <div key={factor} data-base={factor===1}><span>{label}</span><strong>{stress.payback===null?'Not recovered':`Day ${stress.payback}`}</strong><small>{money(stress.endBalance)} after acquisition</small></div>;})}</div><p className="pb-small">Sensitivity scenarios, not probability ranges. Scaling spend can also change conversion and retention.</p></section>}
          {mode === 'observed' && <section className="pb-comparison"><label><input type="checkbox" checked={compare} onChange={e=>setCompare(e.target.checked)} /> Compare with the current forecast assumptions</label>{compare && <p>At day {final.day}, entered net cash after service costs: <strong>{money(final.contribution)}</strong>. {forecast.points[final.day] ? <>Forecast: <strong>{money(forecast.points[final.day].contribution)}</strong>. Difference: <strong>{money(final.contribution-forecast.points[final.day].contribution)}</strong>.</> : 'Extend the forecast horizon to cover this checkpoint.'} This comparison uses the current Plan a campaign inputs. It is not a validated prediction or an independent backtest.</p>}</section>}
          <details className="pb-ledger"><summary>Inspect the numbers <span>and export CSV</span></summary><div className="pb-ledger-body"><button className="pb-export" onClick={()=>download(exportPaybackCsv(result!),mode==='forecast'?'payback-forecast.csv':'payback-entered-results.csv')}>Export {mode === 'forecast' ? 'forecast' : 'entered results'} ↓</button><div className="pb-table-scroll" tabIndex={0} role="region" aria-label="Cash flow table"><table><thead><tr><th>Day</th><th>Net cash received</th><th>Service costs</th><th>Cash after acquisition</th></tr></thead><tbody>{result.points.filter((p,i)=>mode==='observed'||p.day%30===0||p.day===result!.payback||i===result!.points.length-1).map(p=><tr key={p.day}><td>{p.day}</td><td>{money(p.receipts)}</td><td>{money(p.service)}</td><td>{money(p.balance)}</td></tr>)}</tbody></table></div><p className="pb-small">All amounts are cumulative {currency}. Full daily forecast is in the export. Receipts already exclude fees and refunds; do not subtract them twice.</p></div></details>
        </> : !inputError && <section className="pb-empty"><span aria-hidden="true">↗</span><h2>Your actual results belong here.</h2><p>Add checkpoints above to see how much of the campaign spend has come back. Nothing is projected beyond your last observation.</p></section>}
      </div>
    </div>
    {result && <a href="#payback-result" className="pb-mobile-result"><span>{mode === 'forecast' ? 'Estimated payback' : 'Recorded recovery'}<strong>{result.payback === null ? 'Not reached' : `${mode === 'observed' ? 'By day' : 'Day'} ${result.payback}`}</strong></span><span>See results ↓</span></a>}
    <section className="pb-method"><div><p className="pb-eyebrow">Know what’s in the model</p><h2>Useful numbers.<br />Visible assumptions.</h2><p>A store category cannot tell us your acquisition cost. These results use your inputs; no industry average silently replaces them.</p></div><div className="pb-method-details">
      <details><summary>How cash payback is calculated</summary><p>Net cash receipts minus service costs must cover ad spend and other upfront costs. We report the first nonnegative point after the last deficit in the shown horizon. Later costs can reverse a recovery. The maximum media cost per acquired user subtracts upfront costs from the remaining cash, then divides by acquired users. Fixed company overhead, income tax and financing costs are excluded unless you include them in your entered costs.</p></details>
      <details><summary>Forecast timing, annual plans and limits</summary><p>One cohort is acquired on the start date; all first payments occur after the chosen delay. Renewals use calendar months from that first-payment date. Customers are lost at each renewal, not daily. Annual plans collect the full annual price and retain their service costs across the paid year. Prices exclude sales tax. Refunds reduce every charge proportionally; fees apply to retained revenue. Refunds do not separately change modeled subscriber counts. Service costs accrue daily; actual fee, refund and payout policies can differ. No additional cohorts, expansion revenue or automatic scaling are assumed. Fractional customers are expected values. The forecast has not been calibrated against your historical cohorts.</p></details>
      <details><summary>Use comparable data and honest attribution</summary><p>Match the acquisition cohort, country/platform mix, currency and attribution window. Only enter checkpoint ages your cohort has actually reached. Use deduplicated campaign data when available; do not add Meta and TikTok conversion claims together. Attribution is not proof an ad caused a purchase. In measured mode we use your reported net cash as entered, with no extra fee deductions or extrapolation.</p><p>Method references: <a href="https://adapty.io/docs/analytics-cohorts/">Adapty cohort analysis</a> · <a href="https://www.revenuecat.com/docs/dashboard-and-metrics/charts/realized-ltv-per-customer-chart">RevenueCat cohort maturity and revenue definitions</a> · <a href="https://ads.tiktok.com/resources/help/article/about-reporting-discrepancies-between-tiktok-ads-manager-and-mmps?lang=en">TikTok attribution differences</a>. These explain measurement; they do not validate this forecast.</p></details>
      <details><summary>Your data stays under your control</summary><p>Calculations and CSV parsing happen in this browser. Save stores the scenario on this device; no automatic account import or server sync is performed. The mentor button creates a local, editable draft. Your numbers are only sent to your chosen AI provider when you submit that chat.</p><button className="pb-text-button" onClick={()=>{try{localStorage.removeItem(STORAGE);setStatus('Saved scenario deleted from this browser.');}catch{setStatus('Browser storage is unavailable.');}}}>Delete saved scenario</button></details>
    </div></section>
    <section className="pb-mentor"><div><p className="pb-eyebrow">Work out your next test</p><h2>Which assumption needs a reality check?</h2><p>Bring this scenario to Alex Vech and Marc Louvion’s AI mentors. Your numbers become an editable draft. You choose what to send.</p></div><BlogMentorLink mentors={['alex-vech','marc-louvion']} roster={roster} title="My Ads → Payback scenario" prompt={draft} label="Discuss my campaign" source={{kind:'tool',slug:'ads-to-payback',placement:'tool'}} /></section>
  </div>;
}
