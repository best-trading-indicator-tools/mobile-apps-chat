import 'server-only';
import { z } from 'zod';
import { allStripe, type BillingConfig, type StripeRequest } from '../sponsors/stripe';
import { directCampaignId, SPONSOR_PROGRAM, type Checkout, type Invoice, type Product, type Subscription } from '../sponsors/service';
import { advertiserIdentity, publicHttpsUrl } from '../sponsors/types';
import { supabase } from './supabase';

export type PaidCheckout = {
  customer: string; email: string; name: string; domain: string; placeholder: boolean;
  campaign: { id: string; brand: string; headline: string; description: string; url: string; status: 'active' | 'paused' | 'pending' };
};
const objectId = (v: string | { id: string } | null | undefined) => typeof v === 'string' ? v : v?.id;

/** Only current Stripe records can authorize access, never browser/webhook fields. */
export async function paidCheckout(api: StripeRequest, config: BillingConfig, sessionId: string): Promise<PaidCheckout | null> {
  if (!config.live || !/^cs_live_[A-Za-z0-9]+$/.test(sessionId)) return null;
  const session = await api<Checkout>(`/checkout/sessions/${sessionId}`);
  if (!session.livemode || session.mode !== 'subscription' || session.status !== 'complete' || session.payment_status !== 'paid'
    || session.metadata?.sauce_program !== SPONSOR_PROGRAM || !/^cus_[A-Za-z0-9]+$/.test(session.customer || '')
    || !/^sub_[A-Za-z0-9]+$/.test(session.subscription || '')) return null;
  const customer = session.customer!;
  const subscription = await api<Subscription>(`/subscriptions/${session.subscription}`);
  if (!subscription.livemode || subscription.customer !== customer || subscription.metadata?.sauce_program !== SPONSOR_PROGRAM) return null;
  type Payment = { customer: string; livemode: boolean; status: string; amount_received: number; latest_charge: { amount: number; amount_refunded: number; disputed: boolean } | null };
  // Some subscription sessions omit the invoice reference. Resolve only invoices
  // of that exact subscription; never accept another purchase by the customer.
  const invoices = session.invoice
    ? [await api<Invoice & { customer: string }>(`/invoices/${objectId(session.invoice)}`)]
    : await allStripe<Invoice & { customer: string }>(api,`/invoices?subscription=${subscription.id}&status=paid`);
  let verified: { invoice: Invoice; payment: Payment & { latest_charge: NonNullable<Payment['latest_charge']> } } | undefined;
  for (const invoice of invoices) {
    if (!invoice.livemode || invoice.status !== 'paid' || invoice.amount_paid <= 0 || invoice.paid_out_of_band
      || invoice.customer !== customer || invoice.subscription !== subscription.id || !invoice.payment_intent) continue;
    const payment = await api<Payment>(`/payment_intents/${objectId(invoice.payment_intent)}?expand[]=latest_charge`);
    if (!payment.livemode || payment.customer !== customer || payment.status !== 'succeeded' || payment.amount_received <= 0
      || !payment.latest_charge || payment.latest_charge.disputed || payment.latest_charge.amount_refunded >= payment.latest_charge.amount) continue;
    verified = { invoice, payment: { ...payment, latest_charge:payment.latest_charge } }; break;
  }
  if (!verified) return null;
  const { invoice, payment } = verified;
  // The immutable Checkout snapshot, not a later edit of Customer.email.
  const email = z.email().max(254).parse((session.customer_details?.email || session.customer_email || '').trim().toLowerCase());
  const direct = session.metadata.sauce_flow === 'direct';
  if (direct !== (subscription.metadata.sauce_flow === 'direct')) return null;
  const campaignId = direct ? directCampaignId(subscription.id) : session.metadata.sauce_campaign;
  if (!/^prod_[A-Za-z0-9_]+$/.test(campaignId || '') || (!direct && subscription.metadata.sauce_campaign !== campaignId)) return null;
  const product = direct
    ? (await allStripe<Product>(api, '/products')).find(p => p.id === campaignId)
    : await api<Product>(`/products/${campaignId}`);
  if (product && (!product.livemode || product.metadata?.sauce_program !== SPONSOR_PROGRAM || product.metadata.sauce_customer !== customer)) return null;
  if (product?.metadata.sauce_url && product.metadata.sauce_brand) {
    const m = product.metadata, url = publicHttpsUrl(m.sauce_url);
    if (!direct && subscription.metadata.sauce_advertiser !== advertiserIdentity(url)) return null;
    const active = product.active && m.sauce_approved === 'yes' && subscription.status === 'active'
      && subscription.current_period_end * 1000 > Date.now() && objectId(subscription.latest_invoice) === invoice.id
      && payment.latest_charge.amount_refunded === 0;
    return { customer, email, name: m.sauce_brand.slice(0,100), domain: advertiserIdentity(url), placeholder: false,
      campaign: { id: campaignId, brand: m.sauce_brand, headline: m.sauce_headline || '', description: m.sauce_copy || '', url,
        status: active ? 'active' : m.sauce_approved === 'yes' ? 'paused' : 'pending' } };
  }
  if (!direct) return null;
  let url = '', domain = '';
  try {
    const website = session.custom_fields?.find(f => f.key === 'website')?.text?.value?.trim() || '';
    url = publicHttpsUrl(/^https?:\/\//i.test(website) ? website.replace(/^http:/i,'https:') : `https://${website}`);
    domain = advertiserIdentity(url);
  } catch { /* Invalid creative input never controls ownership or blocks paid access. */ }
  const name = domain.slice(0,100) || 'Your sponsorship';
  return { customer, email, name, domain, placeholder: true,
    campaign: { id: campaignId, brand: name, headline: 'Your sponsorship is booked.',
      description: 'Send your ad details to Sauce. Your creative will be reviewed before publication.', url, status: 'pending' } };
}

export async function savePaidCheckout(checkout: PaidCheckout) {
  const [result] = await supabase<{ account_id: string; access_granted: boolean }[]>('/rest/v1/rpc/advertiser_apply_paid_checkout', {
    service: true, method: 'POST', body: { customer: checkout.customer, buyer_email: checkout.email, company: checkout.name,
      website: checkout.domain, campaign: checkout.campaign, placeholder: checkout.placeholder },
  });
  return result;
}

export async function fulfillSponsorCheckout(api: StripeRequest, config: BillingConfig, sessionId: string, save = savePaidCheckout) {
  const checkout = await paidCheckout(api,config,sessionId);
  return checkout ? save(checkout) : null;
}

export async function provisionPaidCustomers(api: StripeRequest, config: BillingConfig, customer?: string) {
  const sessions = await allStripe<Checkout>(api, `/checkout/sessions?status=complete${customer ? `&customer=${encodeURIComponent(customer)}` : ''}`);
  let granted = 0;
  for (const session of sessions) {
    if (session.livemode && session.metadata?.sauce_program === SPONSOR_PROGRAM && session.payment_status === 'paid') {
      const result = await fulfillSponsorCheckout(api,config,session.id);
      if (result?.access_granted) granted++;
    }
  }
  return granted;
}
