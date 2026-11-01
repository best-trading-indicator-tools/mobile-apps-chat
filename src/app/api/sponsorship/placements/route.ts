import { trackedAd } from '@/lib/advertisers/tracking';
import { registerAd } from '@/lib/advertisers/reporting';
import { connection } from 'next/server';
import { activeSponsorAds } from '@/lib/sponsors/service';
import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';

export const maxDuration = 60;
export async function GET() {
  await connection();
  try {
    const config = billingConfig();
    // Sandbox ads must never leak into public conversations.
    if (!config?.live) return Response.json({ ads: [] }, { headers: { 'Cache-Control': 'no-store' } });
    const ads = await activeSponsorAds(stripeRequest(config), config);
    const tracked = await Promise.all(ads.map(async ad => {
      try { await registerAd(ad); return trackedAd(ad, 'website'); } catch { return ad; }
    }));
    return Response.json({ ads: tracked }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ ads: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
