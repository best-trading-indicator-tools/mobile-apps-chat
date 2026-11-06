import { assertSameOrigin } from '@/lib/advertisers/auth';
import { privateHeaders, supabase } from '@/lib/advertisers/supabase';
import { z } from 'zod';
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const { email } = z.object({ email: z.email().max(254).transform(s => s.toLowerCase().trim()) }).parse(await request.json());
    const query = `select=email&email=eq.${encodeURIComponent(email)}&limit=1`;
    const [admins, members] = await Promise.all(['advertiser_admins','advertiser_members'].map(table => supabase<unknown[]>(`/rest/v1/${table}?${query}${table === 'advertiser_members' ? '&revoked_at=is.null' : ''}`, { service: true })));
    // Same response for unknown accounts. Supabase enforces provider email cooldowns.
    if (admins.length || members.length) await supabase('/auth/v1/otp?redirect_to=https%3A%2F%2Fgimmethesauce.com%2Fadvertise%2Fdashboard', { method: 'POST', body: { email, create_user: true } });
    return Response.json({ message: 'If this email has advertiser access, a sign-in link is on its way. Check your spam folder too.' }, { headers: privateHeaders });
  } catch { return Response.json({ error: 'Could not send a sign-in email. Check your email and try again shortly.' }, { status: 400, headers: privateHeaders }); }
}
