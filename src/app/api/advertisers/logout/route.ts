import { cookies } from 'next/headers';
import { ACCESS_COOKIE, REFRESH_COOKIE, assertSameOrigin, cookieOptions } from '@/lib/advertisers/auth';
import { privateHeaders, supabase } from '@/lib/advertisers/supabase';
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const jar = await cookies(); const token = jar.get(ACCESS_COOKIE)?.value;
    if (token) await supabase('/auth/v1/logout', { token, method: 'POST' }).catch(() => {});
    for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) jar.set(name, '', { ...cookieOptions, maxAge: 0 });
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch { return Response.json({ error: 'Forbidden' }, { status: 403, headers: privateHeaders }); }
}
