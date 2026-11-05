'use client';
import { useState } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { creatorDeal, CREATOR_DEFAULTS, type CreatorInput } from '@/lib/creator-deal';
import { NumberField, ScenarioActions, usd } from './shared';

export function CreatorCalculator({roster}:{roster:string[]}) {
  const [s,setS]=useState({...CREATOR_DEFAULTS}); const [example,setExample]=useState('Base case');
  const update=(key:keyof CreatorInput,n:number)=>{setS({...s,[key]:n});setExample('');};
  let r:ReturnType<typeof creatorDeal>|undefined;let error='';try{r=creatorDeal(s);}catch(e){error=(e as Error).message;}
  const hybrid=r?.offers[1];
  const report=`Creator Deal → Break-even\nScenario assumptions, not independently verified results. All amounts USD; sales tax excluded.\nInputs: ${JSON.stringify(s,null,2)}\n${r?.offers.map(o=>`${o.name}: ${usd(o.balance)} contribution after deal costs through day ${s.days}; ${o.breakEven??'no finite'} payers to break even.`).join('\n')}\nRevenue-share basis: ${s.netBasis?'after refunds and platform fees':'after refunds, before platform fees'}. Service costs entered per payer include the chosen observation horizon. Revenue share beyond that horizon is excluded. Attribution is not incrementality.\nhttps://gimmethesauce.com/tools/creator-deal`;
  const field=(key:keyof CreatorInput,label:string,hint?:string,max?:number)=><NumberField label={label} value={s[key]} onChange={n=>update(key,n)} hint={hint} max={max} />;
  return <>
    <div className="decision-examples" aria-label="Illustrative creator scenarios">{[{name:'Base case',payers:50},{name:'Only 20 payers',payers:20},{name:'100 payers',payers:100}].map(e=><button key={e.name} aria-pressed={example===e.name} onClick={()=>{setS({...CREATOR_DEFAULTS,payers:e.payers});setExample(e.name);}}>{e.name}</button>)}</div>
    <div className="decision-workbench"><div className="decision-inputs"><h2>Your campaign, one shared horizon</h2>
      <div className="decision-fields-two">{field('days','Revenue horizon (days)','Every payer gets this much follow-up.',1095)}{field('payers','Attributed paying customers','Deduplicated people, not purchases.')}</div>
      {field('gross','Gross receipts per payer ($)','Cumulative receipts within the horizon, before refunds and fees. Include renewals actually expected; not MRR.')}
      <div className="decision-fields-two">{field('refund','Refunds (%)',undefined,100)}{field('fee','Platform / payment fee (%)',undefined,100)}</div>
      {field('service','Service cost per payer ($)','Total variable cost over the same horizon, including reserved annual obligations if relevant.')}
      {field('other','Other campaign costs ($)','Production, free-user costs and other fixed costs. No double counting.')}
      <h3>Compare three proposed deals</h3>{field('flat','Fixed-fee offer: total fee ($)')}
      <div className="decision-fields-two">{field('retainer','Hybrid: monthly retainer ($)')}{field('months','Retainer months',undefined,36)}</div>
      <div className="decision-fields-two">{field('hybridShare','Hybrid share (%)',undefined,100)}{field('shareOnly','Share-only offer (%)',undefined,100)}</div>
      <label className="decision-field"><span>Revenue share is calculated on</span><select value={s.netBasis} onChange={e=>update('netBasis',Number(e.target.value))}><option value={1}>Receipts after refunds and platform fees</option><option value={0}>Receipts after refunds, before platform fees</option></select><small>Choose the contract’s basis. Service costs are deducted separately. This does not draft contract terms.</small></label>
      {field('views','Expected total content views','Optional denominator for the required view-to-paid rate. Set 0 if unknown.',1e10)}
    </div><div className="decision-results">
      {error?<p role="alert" className="decision-error">{error}</p>:r&&hybrid&&<><section className="decision-summary" aria-label="Creator deal result"><p className="decision-kicker">Retainer + share · through day {s.days}</p><div className="decision-number">{hybrid.breakEven===null?'No break-even':hybrid.breakEven.toLocaleString()}<small>{hybrid.breakEven===null?'Each additional payer cannot cover these costs':'paying customers to cover the deal'}</small></div><p>At {s.payers.toLocaleString()} payers, this scenario leaves <strong>{usd(hybrid.balance)}</strong> after creator, service and other campaign costs. Company overhead and income tax are excluded.</p>
      <div className="decision-result-grid"><div><span>Left per payer</span><strong>{usd(hybrid.contribution)}</strong><small>Before fixed campaign costs</small></div><div><span>Total creator payment</span><strong>{usd(hybrid.creatorCost)}</strong><small>Retainer + revenue share</small></div><div><span>Required views → paid</span><strong>{hybrid.requiredViewRate===null?'—':hybrid.requiredViewRate.toFixed(3)+'%'}</strong><small>{hybrid.requiredViewRate!==null&&hybrid.requiredViewRate>100?'Not feasible at this view count':'Threshold, not a predicted rate'}</small></div></div>
      </section><h2>Same customers. Different terms.</h2><p>Comparison holds customer behavior fixed. A creator may not accept every offer, and incentives can change performance.</p>
      {r.offers.map(o=><div key={o.name} className="decision-offer" data-positive={o.balance>=0}><div><h3>{o.name}</h3><p>{usd(o.fixed)} fixed + {o.share}% share<br />{o.breakEven===null?'No finite break-even':`${o.breakEven} payers to break even`}</p></div><div><strong>{usd(o.balance)}</strong><p>after campaign costs</p></div><div className="decision-bar" aria-hidden="true"><div style={{width:`${Math.min(100,Math.abs(o.balance)/Math.max(1,...r!.offers.map(a=>Math.abs(a.balance)))*100)}%`}} /></div></div>)}
      <p className="decision-note">The hybrid can afford at most {usd(hybrid.maxFixed)} in total fixed creator fees at this payer count, after your other campaign costs. A negative amount means even a zero retainer would lose money.</p>
      <ScenarioActions slug="creator-deal" state={s} restore={v=>{setS(v);setExample('');}} validate={creatorDeal} report={report} />
      </>}
    </div></div>
    {r&&<section className="decision-mentor"><p className="decision-kicker">Turn the threshold into a test</p><h2>Would this deal survive a weak month?</h2><p>Bring the economics and attribution rules to Julia Pintar and Alex Vech’s AI mentors. The button prepares an editable draft; nothing is sent yet.</p><BlogMentorLink mentors={['julia-pintar','alex-vech']} roster={roster} title="My creator deal decision" prompt={()=>`Help me review this proposed creator deal and choose a small measurable test. Challenge the revenue horizon, attribution and downside, rather than treating the forecast as a promise.\n\n${report}`} label="Review my creator deal" source={{kind:'tool',slug:'creator-deal',placement:'tool'}} /></section>}
  </>;
}
