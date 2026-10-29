import { createSponsorCheckout } from '@/lib/sponsors/service';
import { billingConfig, stripeRequest } from '@/lib/sponsors/stripe';

export const maxDuration = 60;
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
  try {
    const config = billingConfig();
    if (!config) return Response.json({ error: 'Checkout is not available yet.' }, { status: 503, headers });
    if (request.headers.get('origin') !== config.origin || !request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ error: 'Open checkout from the advertiser page.' }, { status: 403, headers });
    // Bound the stream as well as Content-Length, which clients can omit.
    const reader = request.body?.getReader();
    if (!reader) throw new Error('Missing checkout request.');
    let body = '', bytes = 0;
    const decoder = new TextDecoder();
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.byteLength;
      if (bytes > 4096) { await reader.cancel(); throw new Error('Checkout request is too large.'); }
      body += decoder.decode(part.value, { stream: true });
    }
    body += decoder.decode();
    const data = JSON.parse(body);
    if (!data || typeof data.campaign !== 'string' || typeof data.token !== 'string' || typeof data.expires !== 'number' || typeof data.monthlyPrice !== 'number') throw new Error('Invalid checkout request.');
    return Response.json(await createSponsorCheckout(stripeRequest(config), config, data), { headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'Could not start checkout. Please retry.' }, { status: 400, headers });
  }
}
