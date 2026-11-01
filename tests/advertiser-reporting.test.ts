import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { signTracking, verifyTracking, type TrackingClaim } from '../src/lib/advertisers/tracking';
import { reportDates, reportTotals } from '../src/lib/advertisers/reporting';
const secret = 'test-only-secret-not-a-real-provider-key';
const claim: TrackingClaim = { campaign: 'prod_test_campaign', url: 'https://example.com/page?utm_campaign=launch&utm_content=ad1', source: 'website', nonce: randomUUID(), expires: 1800000000000 };
test('signed tracking preserves the full advertiser URL and rejects tampering',() => {
 const token = signTracking(claim,secret);
 assert.deepEqual(verifyTracking(token,secret,claim.expires-1000),claim);
 assert.throws(() => verifyTracking(token.replace(/.$/,'!'),secret,claim.expires-1000));
 assert.throws(() => verifyTracking(token,secret+'wrong',claim.expires-1000));
 assert.throws(() => verifyTracking(token+'.extra',secret,claim.expires-1000));
});
test('tracking rejects expired links, invalid campaigns, unsafe URLs and invalid sources',() => {
 assert.throws(() => verifyTracking(signTracking(claim,secret),secret,claim.expires+1));
 for (const change of [{ url: 'javascript:alert(1)' },{ url:'https://localhost/test' },{ campaign:'arbitrary' },{ source:'forged' },{ nonce:'bad' }]) {
  assert.throws(() => verifyTracking(signTracking({ ...claim,...change } as TrackingClaim,secret),secret,claim.expires-1000));
 }
});
test('reports validate real dates and limit query ranges',() => {
 assert.deepEqual(reportDates(new URL('https://example.com?start=2026-10-01&end=2026-10-31')),{ start:'2026-10-01',end:'2026-10-31' });
 for (const dates of ['start=2026-02-30&end=2026-03-01','start=2026-10-31&end=2026-10-01','start=2020-01-01&end=2026-01-01','start=bad']) assert.throws(() => reportDates(new URL('https://example.com?'+dates)));
});
test('CTR excludes assistant deliveries and CPC includes tracked clicks on both channels',() => {
 const totals = reportTotals([{ day:'2026-10-01', impressions:100, clicks:5, deliveries:1000, assistant_clicks:5, spend_cents:2000 }]);
 assert.equal(totals.ctr,5); assert.equal(totals.cpc,2); assert.equal(totals.spend,20);
 assert.equal(reportTotals([]).ctr,null); assert.equal(reportTotals([]).cpc,null);
});
