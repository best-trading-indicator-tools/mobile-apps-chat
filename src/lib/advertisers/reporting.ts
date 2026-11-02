import 'server-only';
import { rest, supabase, write } from './supabase';
import { allStripe, billingConfig, stripeRequest } from '../sponsors/stripe';
import { activeSponsorAds, SPONSOR_PROGRAM, type Product } from '../sponsors/service';
import type { SponsorAd } from '../sponsors/types';
import { advertiserIdentity } from '../sponsors/types';
export type Account = { id: string; name: string; domain: string };
export async function registerAd(ad: SponsorAd, customer?: string, status = 'active') {
  if (!ad.campaignId) throw new Error('Missing campaign');
  if (!customer) {
    const [existing] = await supabase<{ stripe_customer_id: string | null }[]>(`/rest/v1/advertiser_campaigns?select=stripe_customer_id&id=eq.${encodeURIComponent(ad.campaignId)}`,{ service:true });
    customer = existing?.stripe_customer_id || undefined;
    if (!customer) {
      const config = billingConfig();
      if (!config?.live) throw new Error('Billing unavailable');
      const product = await stripeRequest(config)<Product>(`/products/${ad.campaignId}`);
      if (!product.livemode || product.metadata.sauce_program !== SPONSOR_PROGRAM) throw new Error('Unknown campaign');
      customer = product.metadata.sauce_customer;
    }
  }
  if (!/^cus_[A-Za-z0-9]+$/.test(customer || '')) throw new Error('Missing Stripe customer');
  const [account] = await write<Account[]>('advertiser_accounts', { domain: ad.id, name: ad.brand, stripe_customer_id: customer }, 'on_conflict=stripe_customer_id');
  const campaign = { id: ad.campaignId, account_id: account.id, brand: ad.brand, headline: ad.headline, description: ad.description, destination_url: ad.url, status, updated_at: new Date().toISOString(), stripe_customer_id: customer };
  await write('advertiser_campaigns', campaign, 'on_conflict=id');
  return account;
}
export async function syncStripeReporting() {
  const config = billingConfig();
  if (!config?.live) throw new Error('Live sponsor billing is not configured.');
  const api = stripeRequest(config);
  const { provisionPaidCustomers } = await import('./provisioning');
  const grantedCheckouts = await provisionPaidCustomers(api,config);
  const [products, active] = await Promise.all([allStripe<Product>(api, '/products'), activeSponsorAds(api, config)]);
  const activeIds = new Set(active.map(ad => ad.campaignId));
  const accounts = new Map<string, string>();
  let importedCampaigns = 0;
  for (const p of products) {
    const m = p.metadata;
    if (!p.livemode || m.sauce_program !== SPONSOR_PROGRAM || !m.sauce_customer || !m.sauce_url || !m.sauce_brand) continue;
    const ad: SponsorAd = { id: advertiserIdentity(m.sauce_url), campaignId: p.id, brand: m.sauce_brand, headline: m.sauce_headline || '', description: m.sauce_copy || '', url: m.sauce_url };
    const account = await registerAd(ad, m.sauce_customer, activeIds.has(p.id) ? 'active' : m.sauce_approved === 'yes' ? 'paused' : 'pending');
    accounts.set(m.sauce_customer, account.id);
    importedCampaigns++;
  }
  for (const [customer, account] of accounts) await syncCustomerInvoices(customer, account);
  return { accounts: accounts.size, campaigns: importedCampaigns, grantedCheckouts };
}
export async function syncCustomerCampaigns(customer: string) {
  const config = billingConfig();
  if (!config?.live || !/^cus_[A-Za-z0-9]+$/.test(customer)) throw new Error('Billing unavailable');
  const api = stripeRequest(config);
  const [products, active] = await Promise.all([allStripe<Product>(api,'/products'),activeSponsorAds(api,config)]);
  const activeIds = new Set(active.map(ad => ad.campaignId));
  for (const p of products) {
    const m = p.metadata;
    if (!p.livemode || m.sauce_program !== SPONSOR_PROGRAM || m.sauce_customer !== customer || !m.sauce_url || !m.sauce_brand) continue;
    await registerAd({ id:advertiserIdentity(m.sauce_url),campaignId:p.id,brand:m.sauce_brand,headline:m.sauce_headline || '',description:m.sauce_copy || '',url:m.sauce_url },customer,activeIds.has(p.id) ? 'active' : m.sauce_approved === 'yes' ? 'paused' : 'pending');
  }
}
export async function syncCustomerInvoices(customer: string, account: string) {
  const config = billingConfig();
  if (!config?.live || !/^cus_[A-Za-z0-9]+$/.test(customer)) throw new Error('Billing unavailable');
  const api = stripeRequest(config);
  type PaidInvoice = { id: string; livemode: boolean; subscription: string | null; amount_paid: number; paid_out_of_band?: boolean; currency: string; payment_intent: string | { id: string } | null; lines: { data: { type: string; proration: boolean; period: { start: number; end: number } }[]; has_more: boolean } };
  const invoices = await allStripe<PaidInvoice>(api, `/invoices?customer=${encodeURIComponent(customer)}&status=paid`);
  for (const invoice of invoices) {
    if (!invoice.livemode || !invoice.subscription || invoice.paid_out_of_band || invoice.currency !== 'usd' || !invoice.payment_intent) continue;
    const subscription = await api<{ metadata: Record<string,string> }>(`/subscriptions/${invoice.subscription}`);
    if (subscription.metadata?.sauce_program !== SPONSOR_PROGRAM) continue;
    const intentId = typeof invoice.payment_intent === 'string' ? invoice.payment_intent : invoice.payment_intent.id;
    const payment = await api<{ status: string; livemode: boolean; latest_charge: { amount: number; amount_refunded: number; disputed: boolean } | null }>(`/payment_intents/${intentId}?expand[]=latest_charge`);
    const line = !invoice.lines.has_more && invoice.lines.data.find(l => l.type === 'subscription' && !l.proration && l.period.end > l.period.start);
    if (!line || !payment.livemode || payment.status !== 'succeeded' || !payment.latest_charge) continue;
    const charge = payment.latest_charge;
    const net = charge.disputed ? 0 : Math.max(0, Math.min(invoice.amount_paid, charge.amount - charge.amount_refunded));
    await write('advertiser_invoices', { id: invoice.id, account_id: account, amount_cents: net, currency: 'usd', period_start: new Date(line.period.start * 1000).toISOString(), period_end: new Date(line.period.end * 1000).toISOString(), updated_at: new Date().toISOString() }, 'on_conflict=id');
  }
}
export async function refreshAccountBilling(account: string, token: string) {
  const campaigns = await rest<{ stripe_customer_id: string | null }[]>('advertiser_campaigns', `select=stripe_customer_id&account_id=eq.${encodeURIComponent(account)}`, token);
  for (const customer of new Set(campaigns.map(c => c.stripe_customer_id).filter((c): c is string => !!c))) {
    await syncCustomerCampaigns(customer);
    await syncCustomerInvoices(customer, account);
  }
}
export type DailyReport = { day: string; impressions: number; clicks: number; deliveries: number; assistant_clicks: number; spend_cents: number };
export function reportDates(url: URL, now = new Date()) {
  const end = url.searchParams.get('end') || now.toISOString().slice(0,10);
  const start = url.searchParams.get('start') || new Date(now.getTime()-29*86400_000).toISOString().slice(0,10);
  const valid = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  if (!valid(start) || !valid(end) || start > end || (Date.parse(end)-Date.parse(start))/86400_000 > 365) throw new Error('Choose a date range of up to 366 days.');
  return { start, end };
}
export function reportTotals(rows: DailyReport[]) {
  const totals = rows.reduce((a,r) => ({ impressions: a.impressions+Number(r.impressions), clicks: a.clicks+Number(r.clicks), deliveries: a.deliveries+Number(r.deliveries), assistantClicks: a.assistantClicks+Number(r.assistant_clicks), spend: a.spend+Number(r.spend_cents)/100 }), { impressions: 0, clicks: 0, deliveries: 0, assistantClicks: 0, spend: 0 });
  return { ...totals, ctr: totals.impressions ? totals.clicks/totals.impressions*100 : null, cpc: totals.clicks+totals.assistantClicks ? totals.spend/(totals.clicks+totals.assistantClicks) : null };
}
export const loadReport = (account: string, start: string, end: string, token: string) => supabase<DailyReport[]>('/rest/v1/rpc/advertiser_report', { token, method: 'POST', body: { account, start_date: start, end_date: end } });
