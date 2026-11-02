import { cookies } from 'next/headers';
import { ACCESS_COOKIE, REFRESH_COOKIE, cookieOptions, assertSameOrigin } from '@/lib/advertisers/auth';
import { supabase, privateHeaders, rest } from '@/lib/advertisers/supabase';
import { z } from 'zod';
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await request.json();
    let session: { access_token: string; refresh_token: string; expires_in: number };
    if (input.access_token) {
      const data = z.object({ access_token: z.string().min(30).max(8192), refresh_token: z.string().min(10).max(1024) }).parse(input);
      // Exchange the refresh token rather than trusting browser-supplied expiry or identity.
      session = await supabase('/auth/v1/token?grant_type=refresh_token',{ method: 'POST', body: { refresh_token: data.refresh_token } });
    } else {
      const data = z.object({ email: z.email().max(254).transform(s => s.toLowerCase().trim()), code: z.string().regex(/^\d{6,8}$/) }).parse(input);
      session = await supabase('/auth/v1/verify', { method: 'POST', body: { email: data.email, token: data.code, type: 'email' } });
    }
    const user = await supabase<{ id: string; email: string }>('/auth/v1/user',{ token: session.access_token });
    if (!user.id || !user.email) throw new Error('Invalid session');
    const [admins,members] = await Promise.all([rest<unknown[]>('advertiser_admins','select=email',session.access_token),rest<unknown[]>('advertiser_members','select=email&revoked_at=is.null&limit=1',session.access_token)]);
    if (!admins.length && !members.length) throw new Error('No advertiser access');
    const jar = await cookies();
    jar.set(ACCESS_COOKIE, session.access_token, { ...cookieOptions, maxAge: session.expires_in });
    jar.set(REFRESH_COOKIE, session.refresh_token, { ...cookieOptions, maxAge: 30*86400 });
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch { return Response.json({ error: 'This sign-in link or code is invalid, expired, or has no advertiser access. Request a new email and try again.' }, { status: 400, headers: privateHeaders }); }
}
