import test from 'node:test';
import assert from 'node:assert/strict';
import { INFLUENCER_DEFAULTS as D, influencerProfit, breakEvenMonthlyViews } from '../src/lib/influencer-profit';
const close=(a:number,b:number,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
test('default funnel and creator pay match the worked example on the page',()=>{
  const r=influencerProfit(D);
  close(r.totalViews,1.5e6);close(r.installs,3000);close(r.trials!,336);close(r.payers,93.408);
  close(r.net,93.408*49.99*.85);close(r.fixed,4500);close(r.bonus,600);close(r.revenueShare,r.net*.2);
  assert.equal(Math.round(r.result),-1925);assert.equal(Number(r.breakEvenViewToInstall!.toFixed(2)),0.32);
});
test('break-even install rate and monthly views really break even',()=>{
  const r=influencerProfit(D);
  close(influencerProfit({...D,viewToInstall:r.breakEvenViewToInstall!}).result,0,1e-6);
  const v=r.breakEvenViews!;assert.ok(influencerProfit({...D,views:v}).result>=0);assert.ok(influencerProfit({...D,views:v-1}).result<0);
  const easy={...D,viewToInstall:.4};const e=breakEvenMonthlyViews(easy)!;assert.ok(e<easy.threshold);assert.ok(influencerProfit({...easy,views:e}).result>=0&&influencerProfit({...easy,views:e-1}).result<0);
});
test('bonus is capped per month and starts above the threshold',()=>{
  assert.equal(influencerProfit({...D,views:300000}).bonus,0);
  assert.equal(influencerProfit({...D,views:5e6}).bonus,1500);
});
test('no trial uses install → paid directly; impossible deals return null, never Infinity',()=>{
  const r=influencerProfit({...D,trial:0,installToPaid:2});assert.equal(r.trials,null);close(r.payers,60);
  const none=influencerProfit({...D,viewToInstall:0});assert.equal(none.breakEvenViews,null);assert.equal(Number(none.breakEvenViewToInstall!.toFixed(2)),0.32);assert.equal(none.costPerPayer,null);
  assert.equal(influencerProfit({...D,share:100}).breakEvenViewToInstall,null);
  const free=influencerProfit({...D,fixed:0,perThousand:0,other:0});assert.equal(free.breakEvenViewToInstall,0);assert.equal(free.breakEvenViews,0);
});
test('grid holds the entered scenario and rejects bad inputs',()=>{
  const r=influencerProfit({...D,viewToInstall:.25});assert.ok(r.matrixRates.includes(.25));
  const row=r.matrix.find(m=>m.multiplier===1)!;close(row.cells.find(c=>c.rate===.25)!.result,r.result);
  assert.throws(()=>influencerProfit({...D,months:1.5}));assert.throws(()=>influencerProfit({...D,views:NaN}));assert.throws(()=>influencerProfit({...D,share:101}));assert.throws(()=>influencerProfit({...D,trial:2}));
});
