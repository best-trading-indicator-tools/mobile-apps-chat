import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { activeSponsorAds, checkoutAdvertiser, SPONSOR_PROGRAM, type Checkout, type Subscription } from '@/lib/sponsors/service';
import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';
import { fulfillSponsorCheckout } from '@/lib/advertisers/provisioning';

export const maxDuration = 60;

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
    // The success page and webhook share the same verified, idempotent fulfillment.
    // Access failures never make a successful payment look like a failed charge.
    let dashboardReady = false;
    if (paid && config.live) {
      try { dashboardReady = !!(await fulfillSponsorCheckout(api,config,sessionId))?.access_granted; }
      catch { /* Stripe retries the webhook; the buyer can retry this page too. */ }
    }
    const subscription = paid && session.subscription ? await api<Subscription>(`/subscriptions/${session.subscription}`) : null;
    const direct = session.metadata.sauce_flow === 'direct';
    const advertiser = direct && paid ? checkoutAdvertiser(session) : subscription?.metadata.sauce_advertiser;
    const eligible = subscription?.status === 'active' && (await activeSponsorAds(api, config)).some(ad => ad.id === advertiser);
    const detailsUrl = direct && paid && subscription ? `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent('GimmeTheSauce — paid sponsor creative')}&body=${encodeURIComponent(`Hi Dave,\n\nI’ve paid for my sponsorship.\nSubscription: ${subscription.id}\nWebsite: ${session.custom_fields?.find(f => f.key === 'website')?.text?.value || ''}\n\nShared creative for website cards and optional MCP / skill text footers:\nBrand name (up to 70 characters):\nShort description (up to 220 characters; must work without a headline or image):\nDestination URL (public HTTPS, up to 450 characters):\n\nWebsite card only:\nHeadline (up to 100 characters):\nLogo (optional; attach it or paste a public HTTPS image link):\n\nSauce adds the Sponsored label, Learn more link and No founder endorsement disclaimer. Host assistants decide whether to display an MCP footer; reach is not guaranteed.\nFormat previews: https://gimmethesauce.com/advertise#ad-formats\n`)}` : undefined;
    return Response.json({ paid, active: !!eligible, detailsUrl, dashboardReady, live: config.live, portalUrl: config.portalUrl }, { headers });
  } catch { return Response.json({ error: 'We couldn’t verify this payment. Check your Stripe receipt or contact Dave.' }, { status: 400, headers }); }
}
