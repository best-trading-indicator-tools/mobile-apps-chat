'use client';

import { useState } from 'react';
import styles from './RevenueOverview.module.css';

function RateInput({ value, set }: { value:number; set:(rate:number)=>void }) {
  const [editing,setEditing] = useState<string | null>(null);
  return <input type="number" aria-label="Short-form view-to-download rate (%)" min={0} max={100} step="any" inputMode="decimal" value={editing ?? value}
    onFocus={e=>setEditing(e.target.value)} onChange={e=>{setEditing(e.target.value);const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=0&&n<=100)set(n);}} onBlur={()=>setEditing(null)}/>;
}

export function RevenueOverview({ values, views, rate, update }: { values:number[]; views:number; rate:number; update:(key:string,value:number)=>void }) {
  const cash = (value:number)=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const max = Math.max(1,...values);
  const points=values.map((v,i)=>[8+i*284/11,76-66*v/max]);
  return <section className={styles.overview} aria-labelledby="mrr-title">
    <header><h1 id="mrr-title">Views <span>→</span> MRR</h1><p>Subscription revenue simulator</p></header>
    <div className={styles.layout}>
      <div className={styles.forecast}><h2>Projected monthly revenue</h2>
        <div className={styles.figures}><div><small>Month 1</small><strong>{cash(values[0])}</strong></div><div><small>Month 12</small><strong>{cash(values[11])}</strong></div></div>
        <svg role="img" aria-label={'Projected monthly revenue, from '+cash(values[0])+' to '+cash(values[11])+' over 12 months'} viewBox="0 0 300 100">
          {[15,44,76].map(y=><line key={y} x1="8" x2="292" y1={y} y2={y} stroke="#353638" />)}
          <polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke="#ff8956" strokeWidth="2"/>
          {[0,2,5,11].map(i=><g key={i}><circle cx={points[i][0]} cy={points[i][1]} r="2.5" fill="#ff8956"/><text x={points[i][0]} y="97" textAnchor={i===0?'start':i===11?'end':'middle'} fill="#bebdb9" fontSize="9">M{i+1}</text></g>)}
        </svg>
      </div>
      <div className={styles.inputs}><div className={styles.inputHead}><h2>Your inputs</h2><a href="#revenue-simulator">All assumptions ↓</a></div>
        <label htmlFor="mrr-short-views">Short-form video views / month</label>
        <strong>{views.toLocaleString('en-US')}</strong>
        <input id="mrr-short-views" type="range" min="0" max={Math.max(2_000_000,views)} step="1" value={views} onChange={e=>update('v_short',e.target.valueAsNumber)} />
        <label className={styles.rate}>View-to-download rate <span><RateInput value={rate} set={n=>update('r_short',n)}/> %</span></label>
      </div>
    </div>
  </section>;
}
