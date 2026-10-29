import { approvedCampaign, currentQuote } from '@/lib/sponsors/service';
import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';

export const maxDuration = 60;
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
export async function GET(request: Request) {
  try {
    const config = billingConfig();
    const params = new URL(request.url).searchParams;
    if (!config || (!config.live && !params.has('campaign'))) return Response.json({ available: false, live: false, monthlyPrice: null, paidAdvertisers: null }, { headers });
    const api = stripeRequest(config);
    const campaign = params.get('campaign');
    const approval = campaign ? await approvedCampaign(api, config, campaign, Number(params.get('expires')), params.get('token') || '') : null;
    return Response.json({ ...await currentQuote(api, config), ...(approval ? { ad: approval.ad } : {}) }, { headers });
  } catch {
    return Response.json({ available: false, live: false, monthlyPrice: null, paidAdvertisers: null, message: 'We couldn’t confirm this quote. Please retry or contact Dave.' }, { status: 503, headers });
  }
}
