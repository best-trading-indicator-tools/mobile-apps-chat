import 'server-only';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { supabaseConfig, supabase } from './supabase';
import type { SponsorAd } from '../sponsors/types';
import { publicHttpsUrl } from '../sponsors/types';
export type TrackingClaim = { campaign: string; url: string; source: 'website' | 'assistant'; nonce: string; expires: number };
export function signTracking(claim: TrackingClaim, secret: string) {
  const payload = Buffer.from(JSON.stringify(claim)).toString('base64url');
  return `${payload}.${createHmac('sha256', secret).update(payload).digest('base64url')}`;
}
export function verifyTracking(token: string, secret: string, now = Date.now()): TrackingClaim {
  if (token.length > 2500) throw new Error('Invalid tracking link');
  const [payload, signature, extra] = token.split('.');
  const expected = createHmac('sha256', secret).update(payload || '').digest('base64url');
  if (extra || !signature || signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new Error('Invalid tracking link');
  const c = JSON.parse(Buffer.from(payload, 'base64url').toString()) as TrackingClaim;
  if (!/^prod_[A-Za-z0-9_]+$/.test(c.campaign) || !/^[0-9a-f-]{36}$/.test(c.nonce) || !['website','assistant'].includes(c.source) || !Number.isSafeInteger(c.expires) || c.expires < now || c.expires > now + 31 * 86400_000) throw new Error('Expired tracking link');
  publicHttpsUrl(c.url);
  return c;
}
export function trackedAd(ad: SponsorAd, source: TrackingClaim['source']): SponsorAd {
  if (!ad.campaignId || !process.env.SUPABASE_SERVICE_ROLE_KEY) return ad;
  const claim: TrackingClaim = { campaign: ad.campaignId, url: ad.url, source, nonce: randomUUID(), expires: Date.now() + (source === 'website' ? 86400_000 : 30 * 86400_000) };
  return { ...ad, trackingToken: signTracking(claim, supabaseConfig().secret) };
}
export async function recordEvent(claim: TrackingClaim, kind: 'impression' | 'click' | 'delivery') {
  if (kind === 'impression' && claim.source !== 'website') throw new Error('Not a website placement');
  // The database primary key deduplicates refreshes, retries and repeated link opens.
  await supabase('/rest/v1/advertiser_events?on_conflict=nonce,kind', { service: true, method: 'POST', body: { nonce: claim.nonce, campaign_id: claim.campaign, source: claim.source, kind }, prefer: 'resolution=ignore-duplicates' });
}
