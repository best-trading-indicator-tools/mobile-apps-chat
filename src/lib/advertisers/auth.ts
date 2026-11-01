import 'server-only';
import { cookies } from 'next/headers';
import { rest, supabase } from './supabase';
export const ACCESS_COOKIE = 'sauce-advertiser-access';
export const REFRESH_COOKIE = 'sauce-advertiser-refresh';
export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/api/advertisers' };
export async function advertiserSession() {
  const jar = await cookies();
  let token = jar.get(ACCESS_COOKIE)?.value;
  let user: { id: string; email: string } | undefined;
  if (token) { try { user = await supabase('/auth/v1/user', { token }); } catch { token = undefined; } }
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (!user && refresh) {
    try {
      const session = await supabase<{ access_token: string; refresh_token: string; expires_in: number; user: { id: string; email: string } }>('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: refresh } });
      token = session.access_token; user = session.user;
      jar.set(ACCESS_COOKIE, token, { ...cookieOptions, maxAge: session.expires_in });
      jar.set(REFRESH_COOKIE, session.refresh_token, { ...cookieOptions, maxAge: 30 * 86400 });
    } catch { /* Expired sessions require a new email code. */ }
  }
  if (!token || !user?.id || !user.email) throw new Error('Unauthorized');
  const admins = await rest<{ email: string }[]>('advertiser_admins', 'select=email', token);
  return { token, user, admin: admins.length > 0 };
}
export function assertSameOrigin(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) throw new Error('Forbidden');
}
