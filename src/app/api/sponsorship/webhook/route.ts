import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';
import { handleSponsorWebhook, verifySponsorWebhook } from '@/lib/sponsors/webhook';

export const maxDuration = 60;
export async function POST(request: Request) {
  const headers = { 'Cache-Control':'no-store' };
  const secret = process.env.STRIPE_SPONSOR_WEBHOOK_SECRET;
  const config = billingConfig();
  if (!config?.live || !secret) return Response.json({ error:'Webhook unavailable' },{ status:503,headers });
  let event;
  try { event = verifySponsorWebhook(await request.text(),request.headers.get('stripe-signature') || '',secret); }
  catch { return Response.json({ error:'Invalid signature or payload' },{ status:400,headers }); }
  try {
    await handleSponsorWebhook(event,stripeRequest(config),config);
    return Response.json({ received:true },{ headers });
  } catch {
    // Retriable response; never log customer payloads, emails or provider secrets.
    console.error('Sponsor webhook processing failed',event.id,event.type);
    return Response.json({ error:'Please retry delivery' },{ status:500,headers });
  }
}
