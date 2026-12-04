import test from 'node:test';
import assert from 'node:assert/strict';
import {isReleasedToolPath} from '../src/lib/tool-calendar';
import {publicGrowthTools} from '../src/lib/growth-tools-server';
test('scheduled pages, assets and registry release on their Paris date',()=>{
 for(const suffix of ['/tools/ai-app-profit','/tools/ai-app-profit?x=1','/tool-art/ai-app-profit.png','/tool-art/ai-app-profit.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-05'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-06'),true);}
 assert.equal(publicGrowthTools('2026-11-05').some(t=>t.slug==='ai-app-profit'),false);assert.equal(publicGrowthTools('2026-11-06').some(t=>t.slug==='ai-app-profit'),true);assert.equal(isReleasedToolPath('/tools/creator-deal','2026-11-05'),true);
 for(const suffix of ['/tools/subscription-pricing','/tools/subscription-pricing?x=1','/tool-art/subscription-pricing.png','/tool-art/subscription-pricing.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-06'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-07'),true);}
 assert.deepEqual(publicGrowthTools('2026-11-07').map(t=>t.slug),['app-store-roast','paywall-roast','hook-roast','onboarding-roast','retention-doctor','views-to-mrr','ads-to-payback','creator-deal','ai-app-profit','subscription-pricing']);
 assert.equal(publicGrowthTools('2026-11-06').some(t=>t.slug==='subscription-pricing'),false);
 for(const suffix of ['/tools/influencer-profit','/tool-art/influencer-profit.png','/tool-art/influencer-profit.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-09'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-10'),true);}
 assert.deepEqual(publicGrowthTools('2026-11-10').map(t=>t.slug),['app-store-roast','paywall-roast','hook-roast','onboarding-roast','retention-doctor','views-to-mrr','ads-to-payback','creator-deal','ai-app-profit','subscription-pricing','influencer-profit']);
 for(const [slug,date,before] of [['ltv','2026-11-17','2026-11-16'],['app-store-fees','2026-11-19','2026-11-18'],['trial-to-paid','2026-11-21','2026-11-20'],['churn-to-lifetime','2026-11-23','2026-11-22'],['creative-testing','2026-11-25','2026-11-24'],['roas-calculator','2026-12-04','2026-12-03'],['cpm-calculator','2026-12-04','2026-12-03']]){
  for(const suffix of ['/tools/'+slug,'/tool-art/'+slug+'.png','/tool-art/'+slug+'.svg']){assert.equal(isReleasedToolPath(suffix,before),false);assert.equal(isReleasedToolPath(suffix,date),true);}
  assert.equal(publicGrowthTools(before).some(t=>t.slug===slug),false);assert.equal(publicGrowthTools(date).some(t=>t.slug===slug),true);
 }
 assert.deepEqual(publicGrowthTools('2026-11-25').map(t=>t.slug).slice(11),['ltv','app-store-fees','trial-to-paid','churn-to-lifetime','creative-testing']);
 assert.deepEqual(publicGrowthTools('2026-12-04').map(t=>t.slug).slice(16),['cpm-calculator','roas-calculator']);
});
