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
    return Response.json({ ads: await activeSponsorAds(stripeRequest(config), config) }, { headers: { 'Cache-Control': 'public, max-age=30, s-maxage=30' } });
  } catch {
    return Response.json({ ads: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
