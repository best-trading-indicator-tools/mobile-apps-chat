import { advertiserSession } from '@/lib/advertisers/auth';
import { privateHeaders, rest } from '@/lib/advertisers/supabase';
import { loadReport, refreshAccountBilling, reportDates, reportTotals, type Account } from '@/lib/advertisers/reporting';
import { billingConfig } from '@/lib/sponsors/stripe';
export const maxDuration = 60;
export async function GET(request: Request) {
  let session;
  try { session = await advertiserSession(); } catch { return Response.json({ error: 'Please sign in.' }, { status: 401, headers: privateHeaders }); }
  try {
    const url = new URL(request.url); const { start, end } = reportDates(url);
    const accounts = await rest<Account[]>('advertiser_accounts','select=id,name,domain&order=name',session.token);
    const account = url.searchParams.get('account') || accounts[0]?.id;
    if (account && !accounts.some(a => a.id === account)) return Response.json({ error: 'Account unavailable.' }, { status: 403, headers: privateHeaders });
    let billingFresh = true;
    if (account) await refreshAccountBilling(account,session.token).catch(() => { billingFresh = false; });
    const [days,campaigns] = account ? await Promise.all([loadReport(account,start,end,session.token),rest<unknown[]>('advertiser_campaigns',`select=*&account_id=eq.${account}&order=brand`,session.token)]) : [[],[]];
    if (url.searchParams.get('format') === 'csv') {
      const header = 'Date (UTC),Website impressions,Website clicks,Assistant deliveries,Assistant clicks,Allocated spend (USD)';
      const csv = [header,...days.map(d => [d.day,d.impressions,d.clicks,d.deliveries,d.assistant_clicks,(Number(d.spend_cents)/100).toFixed(2)].join(','))].join('\r\n');
      return new Response(csv,{ headers: { ...privateHeaders,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="sauce-ad-report-${start}-${end}.csv"` } });
    }
    return Response.json({ userId: session.user.id, email: session.user.email, admin: session.admin, accounts, account, start, end, days, totals: reportTotals(days), campaigns, billingFresh, portalUrl: billingConfig()?.portalUrl || null },{ headers: privateHeaders });
  } catch { return Response.json({ error: 'Could not load this report. Check the dates and try again.' },{ status: 400, headers: privateHeaders }); }
}
