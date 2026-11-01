import { recordEvent, verifyTracking } from '@/lib/advertisers/tracking';
import { supabaseConfig, privateHeaders } from '@/lib/advertisers/supabase';
export async function GET(request: Request) {
  try {
    const claim = verifyTracking(new URL(request.url).searchParams.get('token') || '',supabaseConfig().secret);
    // Do not count browser prefetching as a click. The destination is signed, never taken from a redirect parameter.
    const prefetch = /prefetch/i.test(`${request.headers.get('purpose') || ''} ${request.headers.get('sec-purpose') || ''}`);
    const bot = /bot|crawler|spider|preview|slack|discord|whatsapp|facebookexternalhit/i.test(request.headers.get('user-agent') || '');
    if (!prefetch && !bot) await recordEvent(claim,'click').catch(() => {});
    return new Response(null,{ status: 302, headers: { ...privateHeaders, Location: claim.url, 'X-Robots-Tag': 'noindex, nofollow' } });
  } catch { return new Response('This ad link has expired. Please return to Sauce for the latest placement.',{ status: 410, headers: privateHeaders }); }
}
