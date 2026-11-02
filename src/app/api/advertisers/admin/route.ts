import { z } from 'zod';
import { advertiserSession, assertSameOrigin } from '@/lib/advertisers/auth';
import { privateHeaders, write, supabase } from '@/lib/advertisers/supabase';
import { syncStripeReporting, type Account } from '@/lib/advertisers/reporting';
export const maxDuration = 300;
const accountSchema = z.object({ action: z.literal('account'), account: z.uuid().optional(), name: z.string().trim().min(1).max(100).optional(), domain: z.string().trim().toLowerCase().regex(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/).max(253).optional(), email: z.email().max(254).transform(s => s.toLowerCase()) });
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const session = await advertiserSession();
    if (!session.admin) return Response.json({ error: 'Admin access required.' },{ status: 403, headers: privateHeaders });
    const data = await request.json();
    if (data.action === 'sync') return Response.json(await syncStripeReporting(),{ headers: privateHeaders });
    if (data.action === 'revoke') {
      const { account, email } = z.object({ account: z.uuid(), email: z.email() }).parse(data);
      await write('advertiser_members',{ account_id:account,email:email.toLowerCase(),revoked_at:new Date().toISOString() },'on_conflict=account_id,email');
      return Response.json({ ok: true },{ headers: privateHeaders });
    }
    const input = accountSchema.parse(data);
    if (!input.account && (!input.name || !input.domain)) throw new Error('Company details required.');
    const [account] = input.account
      ? await supabase<Account[]>(`/rest/v1/advertiser_accounts?id=eq.${input.account}`,{ service:true })
      : await write<Account[]>('advertiser_accounts',{ name: input.name, domain: input.domain!.replace(/^www\./,'') });
    if (!account) throw new Error('Account unavailable.');
    await write('advertiser_members',{ account_id: account.id, email: input.email, revoked_at:null },'on_conflict=account_id,email');
    return Response.json({ account },{ headers: privateHeaders });
  } catch { return Response.json({ error: 'Could not complete this action. Check the details or billing configuration.' },{ status: 400, headers: privateHeaders }); }
}
