import test from 'node:test';
import assert from 'node:assert/strict';
import { PAYBACK_DEFAULTS, forecastPayback, observedPayback, parsePaybackCsv, normalizeForecast, addMonths, exportPaybackCsv } from '../src/lib/payback-model';

const base = {...PAYBACK_DEFAULTS,start:'2026-01-01',media:100,upfront:0,acquired:100,conversion:10,price:10,annual:false,churn:0,fee:0,refund:0,service:0,trialDays:0,payoutDays:0,months:3};
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`);
test('monthly cash reconciles to independent charges and excludes the next horizon',()=>{
  const r=forecastPayback(base);
  near(r.points.at(-1)!.receipts,300); near(r.endBalance,200); assert.equal(r.payback,0);
  assert.equal(r.points.length,90); near(r.maxMediaCost,3); near(r.mediaCost,1);
  near(r.cashNeeded,100); assert.equal(exportPaybackCsv(r).split('\n').length,91);
});
test('trial and payout delays defer cash without losing the service obligation',()=>{
  const r=forecastPayback({...base,trialDays:7,payoutDays:30,service:3,media:50,months:1});
  near(r.points.at(-1)!.receipts,0); near(r.points.at(-1)!.service,10*3*24/31);
  assert.equal(r.payback,null); near(r.cashNeeded,50+10*3*24/31);
  const paid=forecastPayback({...base,trialDays:7,payoutDays:30,media:50,months:2});
  assert.equal(paid.payback,37); near(paid.points[36].receipts,0); near(paid.points[37].receipts,100);
});
test('fees, refunds and renewal losses are applied exactly once',()=>{
  const r=forecastPayback({...base,fee:15,refund:10,churn:50,upfront:20});
  near(r.points.at(-1)!.receipts,(100+50+25)*.9*.85);
  near(r.endBalance,(100+50+25)*.9*.85-120);
  near(r.maxMediaCost,((100+50+25)*.9*.85-20)/100);
});
test('calendar renewals clamp month ends without drifting and handle leap years',()=>{
  const jan=Date.parse('2028-01-31');
  assert.equal(new Date(addMonths(jan,1)).toISOString().slice(0,10),'2028-02-29');
  assert.equal(new Date(addMonths(jan,2)).toISOString().slice(0,10),'2028-03-31');
});
test('annual cash is collected upfront but remaining service can reverse payback',()=>{
  const r=forecastPayback({...base,annual:true,price:120,media:500,service:10,months:12});
  near(r.points[0].receipts,1200); near(r.points.at(-1)!.receipts,1200);
  near(r.points.at(-1)!.service,1200); near(r.endBalance,-500);
  assert.ok(r.points[0].balance>0); assert.equal(r.payback,null);
  const renew=forecastPayback({...base,annual:true,price:120,churn:50,months:24});
  near(renew.points.at(-1)!.receipts,1800);
});
test('zero conversions, full churn and payouts beyond the horizon remain finite',()=>{
  assert.equal(forecastPayback({...base,conversion:0}).payback,null);
  near(forecastPayback({...base,churn:100}).points.at(-1)!.receipts,100);
  near(forecastPayback({...base,payoutDays:180}).points.at(-1)!.receipts,0);
  for(const fee of [0,100])for(const refund of [0,100])for(const churn of [0,100]){
    const r=forecastPayback({...base,fee,refund,churn}); assert.ok(r.points.every(p=>Number.isFinite(p.balance)));
  }
});
test('observed checkpoints do not invent a precise crossing or deduct fees again',()=>{
  const rows=parsePaybackCsv('day,net_receipts,service_cost\n0,0,0\n30,120,10\n90,250,30');
  const r=observedPayback(rows,100,20,50);
  assert.equal(r.payback,90); near(r.endBalance,100); near(r.maxMediaCost,4); near(r.cashNeeded,120);
  assert.equal(r.points.length,3);
});
test('late refunds can reverse observed recovery, negative receipts are valid',()=>{
  const r=observedPayback([{day:7,receipts:200,service:0},{day:30,receipts:-10,service:20}],100,0,20);
  assert.equal(r.payback,null); near(r.cashNeeded,130);
});
test('CSV fails closed on duplicate days, missing amounts, invalid cost totals and formula cells',()=>{
  for(const body of ['30,100,0\n30,200,0','30,100,10\n60,200,5','30,,0','30,=SUM(3),0','731,100,0','1.5,100,0','-1,0,0']) assert.throws(()=>parsePaybackCsv('day,net_receipts,service_cost\n'+body));
  assert.throws(()=>parsePaybackCsv('day,gross_revenue,service_cost\n30,100,0'));
  assert.throws(()=>parsePaybackCsv('day,net_receipts,service_cost'));
  assert.equal(parsePaybackCsv('\uFEFF"day","net_receipts","service_cost"\r\n30,100,0')[0].receipts,100);
});
test('saved forecast inputs are allowlisted, bounded and reject invalid dates',()=>{
  const n=normalizeForecast({media:Infinity,acquired:0,start:'2026-02-30',months:300,price:-5,private:'secret'});
  assert.equal(n.media,PAYBACK_DEFAULTS.media); assert.equal(n.acquired,1); assert.equal(n.months,24); assert.equal(n.price,0); assert.equal(n.start,PAYBACK_DEFAULTS.start); assert.equal('private' in n,false);
});
