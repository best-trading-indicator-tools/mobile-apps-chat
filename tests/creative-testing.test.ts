import test from 'node:test';
import assert from 'node:assert/strict';
import { CREATIVE_DEFAULTS as D, creativeTesting, splitWhole, WEEKS_PER_MONTH } from '../src/lib/creative-testing';
const close=(a:number,b:number,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
test('worked example on the page: same budget, 10× apart',()=>{
  const a=creativeTesting(D);
  assert.equal(a.costPerTest,1000);assert.equal(a.budget,30000);assert.equal(a.affordable,30);close(a.perWeek,30/WEEKS_PER_MONTH);
  // $5K a day, 20% for testing, 7 days: $7,000 a week → 7 tests at $1,000, 0.7 at $10,000.
  const weekly=5000*.2*7;assert.equal(Math.floor(weekly/a.costPerTest),7);
  const b=creativeTesting({...D,cpa:400});assert.equal(b.costPerTest,10000);assert.equal(b.affordable,3);assert.ok(b.perWeek<1);close(a.perWeek/b.perWeek,10);
});
test('needed tests, coverage and the levers really cover the gap',()=>{
  const r=creativeTesting({...D,cpa:400});
  assert.equal(r.needed,30);assert.equal(r.neededBudget,300000);close(r.coverage!,.1);
  close(r.shareNeeded!,200);const mid=creativeTesting({...D,cpa:100});close(mid.shareNeeded!,50);assert.equal(creativeTesting({...D,cpa:100,testShare:mid.shareNeeded!}).affordable,30);
  assert.equal(creativeTesting({...D,cpa:r.maxCpa!}).affordable,30);
  const c=creativeTesting({...D,cpa:400,conversions:r.maxConversions!});assert.ok(c.affordable>=30);
  assert.ok(creativeTesting({...D,cpa:400,conversions:r.maxConversions!+1}).affordable<30);
  close(creativeTesting(D).expectedWinners,3);
});
test('weekly plan sums to the tests run and splits by format',()=>{
  const r=creativeTesting({...D,winners:2});assert.equal(r.needed,20);assert.equal(r.run,20);
  assert.equal(r.weekly.reduce((a,w)=>a+w.tests,0),20);for(const w of r.weekly)assert.equal(w.formats.reduce((a,b)=>a+b,0),w.tests);
  assert.deepEqual(splitWhole(7,[50,30,20]),[4,2,1]);assert.deepEqual(splitWhole(3,[1,1,1,1]),[1,1,1,0]);assert.deepEqual(splitWhole(5,[0,0,0]),[0,0,0]);
  const none=creativeTesting({...D,winners:0});assert.equal(none.needed,0);assert.equal(none.coverage,null);assert.equal(none.run,30);
});
test('grid holds the entered scenario and inputs are validated',()=>{
  const r=creativeTesting({...D,cpa:55,conversions:30});assert.ok(r.cpaSteps.includes(55)&&r.conversionSteps.includes(30));
  close(r.matrix.find(m=>m.cpa===55)!.cells.find(c=>c.conversions===30)!.perWeek,r.perWeek);
  for(const bad of [{cpa:0},{conversions:2.5},{event:1.5},{winRate:0},{spend:NaN},{video:0,statics:0,other:0}])assert.throws(()=>creativeTesting({...D,...bad}));
});
