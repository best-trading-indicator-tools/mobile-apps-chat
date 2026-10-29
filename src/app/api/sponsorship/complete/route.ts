import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { activeSponsorAds, checkoutAdvertiser, SPONSOR_PROGRAM, type Checkout, type Subscription } from '@/lib/sponsors/service';
import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
  try {
    const sessionId = new URL(request.url).searchParams.get('session_id') || '';
    if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sessionId)) throw new Error('Invalid session.');
    const config = billingConfig();
    if (!config) throw new Error('Billing unavailable.');
    const api = stripeRequest(config);
    const session = await api<Checkout>(`/checkout/sessions/${sessionId}`);
    if (session.livemode !== config.live || session.metadata?.sauce_program !== SPONSOR_PROGRAM) throw new Error('Unknown session.');
    const paid = session.status === 'complete' && session.payment_status === 'paid';
    const subscription = paid && session.subscription ? await api<Subscription>(`/subscriptions/${session.subscription}`) : null;
    const direct = session.metadata.sauce_flow === 'direct';
    const advertiser = direct && paid ? checkoutAdvertiser(session) : subscription?.metadata.sauce_advertiser;
    const eligible = subscription?.status === 'active' && (await activeSponsorAds(api, config)).some(ad => ad.id === advertiser);
    const detailsUrl = direct && paid && subscription ? `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent('GimmeTheSauce — paid sponsor creative')}&body=${encodeURIComponent(`Hi Dave,\n\nI’ve paid for my sponsorship.\nSubscription: ${subscription.id}\nWebsite: ${session.custom_fields?.find(f => f.key === 'website')?.text?.value || ''}\n\nBrand name:\nHeadline (up to 100 characters):\nDescription (up to 220 characters):\nDestination URL:\nLogo (attach it or paste a link):\n`)}` : undefined;
    return Response.json({ paid, active: !!eligible, detailsUrl, live: config.live, portalUrl: config.portalUrl }, { headers });
  } catch { return Response.json({ error: 'We couldn’t verify this payment. Check your Stripe receipt or contact Dave.' }, { status: 400, headers }); }
}
