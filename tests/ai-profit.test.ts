import test from 'node:test';
import assert from 'node:assert/strict';
import {AI_DEFAULTS,aiProfit} from '../src/lib/ai-profit';
const close=(a:number|null,b:number)=>assert.ok(a!==null&&Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('invoice arithmetic, segment costs, blended margin and price/cap targets independently agree',()=>{const r=aiProfit(AI_DEFAULTS);close(r.unit,.025);close(r.aiCost,525);close(r.payment,130);close(r.margin,64.75);close(r.profit,1195);close(r.typicalContribution,15.2);close(r.heavyContribution,-7.3);close(r.minPrice,24.2);assert.equal(r.cap,148);});
test('more heavy users reduces contribution; free usage is included once',()=>{const r=aiProfit({...AI_DEFAULTS,heavyShare:50});close(r.contribution,395);close(aiProfit({...AI_DEFAULTS,free:0}).contribution,1345);});
test('zero prices, no payers, unaffordable margin and zero unit cost stay explicit',()=>{const z=aiProfit({...AI_DEFAULTS,paid:0});assert.equal(z.margin,null);assert.equal(z.cap,null);close(z.profit,-150);assert.equal(aiProfit({...AI_DEFAULTS,price:0}).margin,null);assert.equal(aiProfit({...AI_DEFAULTS,target:95}).minPrice,null);assert.equal(aiProfit({...AI_DEFAULTS,cost:0}).cap,Infinity);assert.throws(()=>aiProfit({...AI_DEFAULTS,cost:NaN}));});
