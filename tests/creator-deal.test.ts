import test from 'node:test';
import assert from 'node:assert/strict';
import { CREATOR_DEFAULTS, creatorDeal } from '../src/lib/creator-deal';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('independent fixed and hybrid arithmetic; different profit and offer crossover thresholds',()=>{
  const r=creatorDeal(CREATOR_DEFAULTS);close(r.receipts,36.72);close(r.offers[1].contribution,23.376);assert.equal(r.offers[0].breakEven,33);assert.equal(r.offers[1].breakEven,26);close(r.offers[0].balance,536);close(r.offers[1].balance,568.8);
  for(const n of [54,55]){const x=creatorDeal({...CREATOR_DEFAULTS,payers:n});assert.equal(x.offers[0].balance>x.offers[1].balance,n===55);}
});
test('basis and multi-month retainer change actual economics',()=>{const r=creatorDeal({...CREATOR_DEFAULTS,netBasis:0,months:3});close(r.offers[1].contribution,22.08);assert.equal(r.offers[1].fixed,1800);assert.equal(r.offers[1].breakEven,82);});
test('zero, full refunds, impossible margin and unknown views never yield Infinity or fake recovery',()=>{
 const zero=creatorDeal({...CREATOR_DEFAULTS,payers:0,views:0});assert.equal(zero.offers[1].balance,-600);assert.equal(zero.offers[1].requiredViewRate,null);
 const bad=creatorDeal({...CREATOR_DEFAULTS,refund:100});assert.equal(bad.offers[1].breakEven,null);assert.ok(bad.offers[1].balance<0);
 assert.throws(()=>creatorDeal({...CREATOR_DEFAULTS,gross:NaN}));assert.throws(()=>creatorDeal({...CREATOR_DEFAULTS,months:1.5}));assert.throws(()=>creatorDeal({...CREATOR_DEFAULTS,hybridShare:101}));
});
