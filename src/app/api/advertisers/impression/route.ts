import { assertSameOrigin } from '@/lib/advertisers/auth';
import { recordEvent, verifyTracking } from '@/lib/advertisers/tracking';
import { supabaseConfig, privateHeaders } from '@/lib/advertisers/supabase';
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (Number(request.headers.get('content-length')) > 3000) throw new Error('Too large');
    const { token } = await request.json();
    if (typeof token !== 'string') throw new Error('Missing token');
    const claim = verifyTracking(token,supabaseConfig().secret);
    await recordEvent(claim,'impression');
    return new Response(null,{ status: 204, headers: privateHeaders });
  } catch { return Response.json({ error: 'Invalid placement.' },{ status: 400, headers: privateHeaders }); }
}
