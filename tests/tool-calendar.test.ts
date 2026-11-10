import test from 'node:test';
import assert from 'node:assert/strict';
import {isReleasedToolPath} from '../src/lib/tool-calendar';
import {publicGrowthTools} from '../src/lib/growth-tools-server';
test('scheduled pages, assets and registry release on their Paris date',()=>{
 for(const suffix of ['/tools/ai-app-profit','/tools/ai-app-profit?x=1','/tool-art/ai-app-profit.png','/tool-art/ai-app-profit.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-05'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-06'),true);}
 assert.equal(publicGrowthTools('2026-11-05').some(t=>t.slug==='ai-app-profit'),false);assert.equal(publicGrowthTools('2026-11-06').some(t=>t.slug==='ai-app-profit'),true);assert.equal(isReleasedToolPath('/tools/creator-deal','2026-11-05'),true);
 for(const suffix of ['/tools/subscription-pricing','/tools/subscription-pricing?x=1','/tool-art/subscription-pricing.png','/tool-art/subscription-pricing.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-06'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-07'),true);}
 assert.deepEqual(publicGrowthTools('2026-11-07').map(t=>t.slug),['views-to-mrr','ads-to-payback','creator-deal','ai-app-profit','subscription-pricing']);
 assert.equal(publicGrowthTools('2026-11-06').some(t=>t.slug==='subscription-pricing'),false);
 for(const suffix of ['/tools/influencer-profit','/tool-art/influencer-profit.png','/tool-art/influencer-profit.svg']){assert.equal(isReleasedToolPath(suffix,'2026-11-09'),false);assert.equal(isReleasedToolPath(suffix,'2026-11-10'),true);}
 assert.deepEqual(publicGrowthTools('2026-11-10').map(t=>t.slug),['views-to-mrr','ads-to-payback','creator-deal','ai-app-profit','subscription-pricing','influencer-profit']);
});
