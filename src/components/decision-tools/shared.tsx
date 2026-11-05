'use client';
import { useState } from 'react';
import {trackToolAction} from '@/lib/datafast-browser';
export const usd = (n: number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
export function NumberField({ label,value,onChange,hint,min=0,max=1e7,step='any' }: {label:string;value:number;onChange:(n:number)=>void;hint?:string;min?:number;max?:number;step?:string}) {
  return <label className="decision-field"><span>{label}</span><input type="number" inputMode="decimal" min={min} max={max} step={step} value={Number.isFinite(value)?value:''} onChange={e=>onChange(e.target.value===''?NaN:Number(e.target.value))} />{hint&&<small>{hint}</small>}</label>;
}
export function ScenarioActions<T>({slug,state,restore,validate,report}:{slug:string;state:T;restore:(s:T)=>void;validate:(s:T)=>unknown;report:string}) {
  const [status,setStatus]=useState(''); const key='sauce-tool-'+slug+'-v1';
  return <><div className="decision-actions"><button onClick={()=>{try{validate(state);localStorage.setItem(key,JSON.stringify(state));setStatus('Saved on this browser.');trackToolAction('tool_saved',slug);}catch{setStatus('Check your inputs or browser storage settings.');}}}>Save on this device</button><button onClick={()=>{try{const raw=localStorage.getItem(key);if(!raw)throw Error();const s=JSON.parse(raw) as T;validate(s);restore(s);setStatus('Saved inputs restored.');}catch{setStatus('No valid saved scenario found.');}}}>Load saved</button><button onClick={()=>{const blob=new Blob([report],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=slug+'-scenario.txt';a.click();trackToolAction('tool_exported',slug);setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Exported the inputs and result. Share only what you intend.');}}>Export calculation</button><button onClick={()=>{try{localStorage.removeItem(key);setStatus('Saved scenario deleted. Current inputs are unchanged.');}catch{setStatus('Browser storage is unavailable.');}}}>Delete saved</button></div><p role="status" className="decision-status">{status}</p></>;
}
