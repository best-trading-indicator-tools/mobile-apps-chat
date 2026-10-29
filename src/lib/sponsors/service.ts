import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { sponsorMonthlyPrice } from '../sponsorship';
import { allStripe, assertBillingReady, type BillingConfig, type StripeRequest } from './stripe';
import { advertiserIdentity, publicHttpsUrl, type SponsorAd } from './types';

export const SPONSOR_PROGRAM = 'gimmethesauce-v1';
type Metadata = Record<string, string>;
export type Product = { id: string; active: boolean; livemode: boolean; name: string; metadata: Metadata };
export type Invoice = { id: string; livemode: boolean; status: string; amount_paid: number; paid_out_of_band?: boolean; payment_intent: string | { id: string } | null; subscription: string | null; subscription_details?: { metadata?: Metadata } | null };
type Intent = { id: string; livemode: boolean; status: string; amount_received: number; latest_charge?: { refunded: boolean; disputed: boolean; amount_refunded: number } | null };
export type Subscription = { id: string; customer: string; livemode: boolean; status: string; current_period_end: number; metadata: Metadata; latest_invoice: string | Invoice | null };
export type Checkout = { id: string; livemode: boolean; status: string; payment_status: string; url: string | null; expires_at: number; amount_total: number; subscription: string | null; metadata: Metadata };

const id = (value: string | { id: string } | null | undefined) => typeof value === 'string' ? value : value?.id;
function campaignAd(product: Product, live: boolean): SponsorAd | null {
  const m = product.metadata || {};
  if (!product.active || product.livemode !== live || m.sauce_program !== SPONSOR_PROGRAM || m.sauce_approved !== 'yes') return null;
  try {
    const url = publicHttpsUrl(m.sauce_url);
    if (m.sauce_advertiser !== advertiserIdentity(url) || !m.sauce_brand?.trim() || !m.sauce_headline?.trim() || !m.sauce_copy?.trim() || m.sauce_brand.length > 70 || m.sauce_headline.length > 100 || m.sauce_copy.length > 220) return null;
    return { id: m.sauce_advertiser, brand: m.sauce_brand, headline: m.sauce_headline, description: m.sauce_copy, url, ...(m.sauce_logo ? { logo: publicHttpsUrl(m.sauce_logo) } : {}) };
  } catch { return null; }
}

/** Stripe's historical paid invoices are the durable ledger. Renewals are deduplicated by advertiser. */
export async function paidAdvertisers(api: StripeRequest, live: boolean): Promise<Set<string>> {
  const invoices = await allStripe<Invoice>(api, '/invoices?status=paid');
  const paid = new Set<string>();
  for (const invoice of invoices) {
    const m = invoice.subscription_details?.metadata;
    if (!m || m.sauce_program !== SPONSOR_PROGRAM || !m.sauce_advertiser || paid.has(m.sauce_advertiser) || !invoice.subscription || !invoice.payment_intent || invoice.livemode !== live || invoice.status !== 'paid' || invoice.amount_paid <= 0 || invoice.paid_out_of_band) continue;
    const payment = await api<Intent>(`/payment_intents/${id(invoice.payment_intent)}`);
    if (payment.livemode === live && payment.status === 'succeeded' && payment.amount_received > 0) paid.add(m.sauce_advertiser);
  }
  return paid;
}

export async function currentQuote(api: StripeRequest, config: BillingConfig) {
  await assertBillingReady(api, config);
  const paid = await paidAdvertisers(api, config.live);
  return { available: true, live: config.live, paidAdvertisers: paid.size, monthlyPrice: sponsorMonthlyPrice(paid.size), portalUrl: config.portalUrl };
}

export function approvalToken(campaign: string, expires: number, secret: string): string {
  return createHmac('sha256', secret).update(`${campaign}:${expires}`).digest('hex');
}
export function checkApproval(campaign: string, expires: number, token: string, secret: string, now = Date.now()) {
  if (!/^prod_[A-Za-z0-9_]+$/.test(campaign) || !Number.isSafeInteger(expires) || expires * 1000 <= now || expires * 1000 > now + 8 * 86400_000 || !/^[a-f0-9]{64}$/.test(token)) throw new Error('This approval link is invalid or expired. Ask Dave for a fresh link.');
  if (!timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(approvalToken(campaign, expires, secret), 'hex'))) throw new Error('This approval link is invalid or expired.');
}
export async function approvedCampaign(api: StripeRequest, config: BillingConfig, campaign: string, expires: number, token: string, now = Date.now()) {
  checkApproval(campaign, expires, token, config.approvalSecret, now);
  const product = await api<Product>(`/products/${campaign}`);
  const ad = campaignAd(product, config.live);
  if (!ad || !/^cus_[A-Za-z0-9]+$/.test(product.metadata.sauce_customer || '')) throw new Error('This campaign is not approved for checkout. Contact Dave.');
  return { product, ad };
}

export async function createSponsorCheckout(api: StripeRequest, config: BillingConfig, input: { campaign: string; expires: number; token: string; monthlyPrice: number }, now = Date.now()) {
  const { product, ad } = await approvedCampaign(api, config, input.campaign, input.expires, input.token, now);
  const quote = await currentQuote(api, config);
  const customer = product.metadata.sauce_customer;
  const subscriptions = await allStripe<Subscription>(api, `/subscriptions?customer=${customer}&status=all`);
  if (subscriptions.some(s => s.metadata?.sauce_program === SPONSOR_PROGRAM && !['canceled', 'incomplete_expired'].includes(s.status))) throw new Error('This advertiser already has a subscription or a payment in progress. Use the billing portal or contact Dave.');
  if (!Number.isSafeInteger(input.monthlyPrice) || input.monthlyPrice !== quote.monthlyPrice) throw new Error('The sponsor rate changed. Refresh this page to review and confirm the new rate.');
  const sessions = await allStripe<Checkout>(api, `/checkout/sessions?customer=${customer}`);
  const open = sessions.find(s => s.livemode === config.live && s.status === 'open' && s.metadata?.sauce_campaign === product.id && s.metadata.sauce_rate === String(quote.monthlyPrice) && s.expires_at * 1000 > now);
  if (open?.url?.startsWith('https://checkout.stripe.com/')) return { url: open.url, expiresAt: open.expires_at, monthlyPrice: quote.monthlyPrice };
  // Retire stale quotes before opening another checkout for this customer. If payment
  // won the race, Stripe refuses expiration and we fail closed instead of charging twice.
  for (const old of sessions.filter(s => s.livemode === config.live && s.status === 'open' && s.metadata?.sauce_program === SPONSOR_PROGRAM)) {
    await api(`/checkout/sessions/${old.id}/expire`, {});
  }
  // Concurrent attempts share one key even across a price or time-bucket boundary.
  // Stripe rejects mismatched parameters instead of creating duplicate sessions.
  const attempt = sessions[0]?.id || 'initial';
  // Expiry stays safely above Stripe's 30-minute minimum.
  const bucket = Math.floor(now / 900_000);
  const expiresAt = (bucket + 4) * 900;
  const fields: Record<string, string> = {
    mode: 'subscription', customer, 'payment_method_types[0]': 'card',
    'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][product]': product.id,
    'line_items[0][price_data][unit_amount]': String(quote.monthlyPrice * 100),
    'line_items[0][price_data][recurring][interval]': 'month', 'line_items[0][quantity]': '1',
    'metadata[sauce_program]': SPONSOR_PROGRAM, 'metadata[sauce_campaign]': product.id, 'metadata[sauce_rate]': String(quote.monthlyPrice),
    'subscription_data[metadata][sauce_program]': SPONSOR_PROGRAM, 'subscription_data[metadata][sauce_campaign]': product.id,
    'subscription_data[metadata][sauce_advertiser]': ad.id, 'subscription_data[metadata][sauce_rate]': String(quote.monthlyPrice),
    'custom_text[submit][message]': 'Monthly sponsorship in a shared rotation. No guaranteed views or clicks. Your rate stays fixed while continuously subscribed. Cancel future renewals in the billing portal.',
    expires_at: String(expiresAt), success_url: `${config.origin}/advertise/complete?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.origin}/advertise/checkout?campaign=${product.id}&expires=${input.expires}&token=${input.token}`,
  };
  const session = await api<Checkout>('/checkout/sessions', fields, `sponsor-${product.id}-${attempt}`);
  if (session.livemode !== config.live || !session.url || !session.url.startsWith('https://checkout.stripe.com/')) throw new Error('Stripe could not open the correct checkout. Contact Dave.');
  return { url: session.url, expiresAt: session.expires_at, monthlyPrice: quote.monthlyPrice };
}

/** Always re-read paid entitlement; cancellation, non-payment, refunds and disputes hide the ad. */
export async function activeSponsorAds(api: StripeRequest, config: BillingConfig, now = Date.now()): Promise<SponsorAd[]> {
  const subscriptions = await allStripe<Subscription>(api, '/subscriptions?status=active');
  const result = new Map<string, SponsorAd>();
  for (const s of subscriptions) {
    if (s.livemode !== config.live || s.status !== 'active' || s.current_period_end * 1000 <= now || s.metadata?.sauce_program !== SPONSOR_PROGRAM || !/^prod_[A-Za-z0-9_]+$/.test(s.metadata.sauce_campaign || '') || !s.latest_invoice) continue;
    const invoice = typeof s.latest_invoice === 'string' ? await api<Invoice>(`/invoices/${s.latest_invoice}`) : s.latest_invoice;
    if (invoice.livemode !== config.live || invoice.status !== 'paid' || invoice.amount_paid <= 0 || invoice.paid_out_of_band || !invoice.payment_intent || invoice.subscription !== s.id) continue;
    const payment = await api<Intent>(`/payment_intents/${id(invoice.payment_intent)}?expand[]=latest_charge`);
    if (payment.livemode !== config.live || payment.status !== 'succeeded' || !payment.latest_charge || payment.latest_charge.refunded || payment.latest_charge.disputed || payment.latest_charge.amount_refunded > 0) continue;
    const product = await api<Product>(`/products/${s.metadata.sauce_campaign}`);
    const ad = campaignAd(product, config.live);
    if (ad && ad.id === s.metadata.sauce_advertiser && product.metadata.sauce_customer === s.customer) result.set(ad.id, ad);
  }
  return [...result.values()];
}
