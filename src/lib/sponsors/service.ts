import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { sponsorMonthlyPrice } from '../sponsorship';
import { allStripe, assertBillingReady, type BillingConfig, type StripeRequest } from './stripe';
import { advertiserIdentity, publicHttpsUrl, type SponsorAd, type SponsorAttribution } from './types';

export const SPONSOR_PROGRAM = 'gimmethesauce-v1';
export const DIRECT_SPONSOR_PRODUCT = 'prod_sauce_public_sponsorship';
export const directCampaignId = (subscription: string) => `prod_sauce_paid_${createHash('sha256').update(subscription).digest('hex').slice(0, 24)}`;
type Metadata = Record<string, string>;
export type Product = { id: string; active: boolean; livemode: boolean; name: string; metadata: Metadata };
export type Invoice = { id: string; livemode: boolean; status: string; amount_paid: number; paid_out_of_band?: boolean; payment_intent: string | { id: string } | null; subscription: string | null; subscription_details?: { metadata?: Metadata } | null };
type Intent = { id: string; livemode: boolean; status: string; amount_received: number; latest_charge?: { refunded: boolean; disputed: boolean; amount_refunded: number } | null };
export type Subscription = { id: string; customer: string; livemode: boolean; status: string; current_period_end: number; metadata: Metadata; latest_invoice: string | Invoice | null };
export type Checkout = { id: string; livemode: boolean; status: string; payment_status: string; url: string | null; expires_at: number; amount_total: number; subscription: string | null; customer?: string | null; mode?: string; invoice?: string | Invoice | null; customer_details?: { email?: string | null } | null; customer_email?: string | null; custom_fields?: { key: string; text?: { value?: string } }[]; metadata: Metadata };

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

export function checkoutAdvertiser(session: Checkout): string {
  const website = session.custom_fields?.find(field => field.key === 'website')?.text?.value?.trim() || '';
  try { return advertiserIdentity(/^https?:\/\//i.test(website) ? website.replace(/^http:/i, 'https:') : `https://${website}`); }
  catch { if (session.customer) return `customer:${session.customer}`; throw new Error('Missing paid advertiser identity.'); }
}

/** Invoice/payment state is authoritative; completed Checkout fields identify public buyers. */
export async function paidAdvertisers(api: StripeRequest, live: boolean): Promise<Set<string>> {
  const invoices = await allStripe<Invoice>(api, '/invoices?status=paid');
  const paid = new Set<string>(), verifiedSubscriptions = new Set<string>();
  for (const invoice of invoices) {
    const m = invoice.subscription_details?.metadata;
    if (!m || m.sauce_program !== SPONSOR_PROGRAM || !invoice.subscription || verifiedSubscriptions.has(invoice.subscription) || !invoice.payment_intent || invoice.livemode !== live || invoice.status !== 'paid' || invoice.amount_paid <= 0 || invoice.paid_out_of_band) continue;
    const payment = await api<Intent>(`/payment_intents/${id(invoice.payment_intent)}`);
    if (payment.livemode !== live || payment.status !== 'succeeded' || payment.amount_received <= 0) continue;
    let advertiser = m.sauce_advertiser;
    if (m.sauce_flow === 'direct') {
      const sessions = await allStripe<Checkout>(api, `/checkout/sessions?subscription=${invoice.subscription}`);
      const session = sessions.find(s => s.subscription === invoice.subscription && s.livemode === live && s.status === 'complete' && s.payment_status === 'paid' && s.metadata?.sauce_program === SPONSOR_PROGRAM && s.metadata.sauce_flow === 'direct');
      if (!session) throw new Error('Could not reconcile a paid sponsorship. Please retry.');
      advertiser = checkoutAdvertiser(session);
    }
    if (advertiser) { paid.add(advertiser); verifiedSubscriptions.add(invoice.subscription); }
  }
  return paid;
}

function attributionMetadata(input: SponsorAttribution): Record<string, string> {
  const metadata: Record<string, string> = {};
  for (const key of ['datafast_visitor_id', 'datafast_session_id'] as const) {
    const value = input[key];
    if (typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value)) {
      metadata[`metadata[${key}]`] = value;
    }
  }
  return metadata;
}

/**
 * French B2B invoices need the buyer's name and address, and an EU buyer's VAT ID is needed for
 * reverse charge and the DES filing, even under the VAT franchise. Collected on every checkout;
 * an existing customer takes the details entered at checkout.
 */
function businessFields(existingCustomer: boolean): Record<string, string> {
  return {
    'tax_id_collection[enabled]': 'true', billing_address_collection: 'required',
    ...(existingCustomer ? { 'customer_update[address]': 'auto', 'customer_update[name]': 'auto' } : {}),
  };
}

/** Stripe Tax switch: VAT goes on top of the rate wherever the account has a tax registration. Renewals keep it. */
function taxFields(config: BillingConfig): Record<string, string> {
  return config.automaticTax ? { 'automatic_tax[enabled]': 'true', 'line_items[0][price_data][tax_behavior]': 'exclusive' } : {};
}

/** Public CTA opens Stripe directly; ad approval happens after the purchase. */
export async function createPublicSponsorCheckout(api: StripeRequest, config: BillingConfig, input: { requestId: string; monthlyPrice?: number } & SponsorAttribution, now = Date.now()) {
  if (!/^[a-f0-9-]{36}$/i.test(input.requestId)) throw new Error('Refresh the page and try again.');
  const quote = await currentQuote(api, config);
  if (input.monthlyPrice !== undefined && input.monthlyPrice !== quote.monthlyPrice) throw new Error('The sponsor rate changed. Refresh this page to review the current price.');
  const bucket = Math.floor(now / 900_000), expiresAt = (bucket + 4) * 900;
  const fields: Record<string, string> = {
    mode: 'subscription', 'payment_method_types[0]': 'card',
    ...attributionMetadata(input), ...businessFields(false), ...taxFields(config),
    'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][product]': DIRECT_SPONSOR_PRODUCT,
    'line_items[0][price_data][unit_amount]': String(quote.monthlyPrice * 100),
    'line_items[0][price_data][recurring][interval]': 'month', 'line_items[0][quantity]': '1',
    'metadata[sauce_program]': SPONSOR_PROGRAM, 'metadata[sauce_flow]': 'direct', 'metadata[sauce_rate]': String(quote.monthlyPrice),
    'subscription_data[metadata][sauce_program]': SPONSOR_PROGRAM, 'subscription_data[metadata][sauce_flow]': 'direct',
    'subscription_data[metadata][sauce_rate]': String(quote.monthlyPrice),
    'custom_fields[0][key]': 'website', 'custom_fields[0][label][type]': 'custom',
    'custom_fields[0][label][custom]': 'Advertiser website (example.com)', 'custom_fields[0][type]': 'text',
    'custom_fields[0][text][minimum_length]': '4', 'custom_fields[0][text][maximum_length]': '200',
    'custom_text[submit][message]': 'Monthly billing starts today. Submit your ad details after payment; creative is reviewed before publication. Shared rotation, no guaranteed views or clicks. Keep your rate while subscribed. Cancel future renewals in the billing portal.',
    expires_at: String(expiresAt), success_url: `${config.origin}/advertise/complete?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.origin}/advertise`,
  };
  const session = await api<Checkout>('/checkout/sessions', fields, `public-sponsor-${input.requestId}-${quote.monthlyPrice}-${bucket}`);
  if (session.livemode !== config.live || !session.url?.startsWith('https://checkout.stripe.com/')) throw new Error('Stripe could not open checkout. Please retry.');
  return { url: session.url, expiresAt: session.expires_at, monthlyPrice: quote.monthlyPrice };
}

export async function currentQuote(api: StripeRequest, config: BillingConfig) {
  await assertBillingReady(api, config);
  const paid = await paidAdvertisers(api, config.live);
  return { available: true, live: config.live, paidAdvertisers: paid.size, monthlyPrice: sponsorMonthlyPrice(paid.size), portalUrl: config.portalUrl, taxExclusive: !!config.automaticTax };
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

export async function createSponsorCheckout(api: StripeRequest, config: BillingConfig, input: { campaign: string; expires: number; token: string; monthlyPrice: number } & SponsorAttribution, now = Date.now()) {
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
    ...attributionMetadata(input), ...businessFields(true), ...taxFields(config),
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
  const directProducts = subscriptions.some(s => s.metadata?.sauce_flow === 'direct') ? new Map((await allStripe<Product>(api, '/products')).map(p => [p.id, p])) : new Map<string, Product>();
  for (const s of subscriptions) {
    if (s.livemode !== config.live || s.status !== 'active' || s.current_period_end * 1000 <= now || s.metadata?.sauce_program !== SPONSOR_PROGRAM || !s.latest_invoice) continue;
    const direct = s.metadata.sauce_flow === 'direct';
    const directProduct = direct ? directProducts.get(directCampaignId(s.id)) : null;
    if (direct ? !directProduct || !campaignAd(directProduct, config.live) : !/^prod_[A-Za-z0-9_]+$/.test(s.metadata.sauce_campaign || '')) continue;
    const invoice = typeof s.latest_invoice === 'string' ? await api<Invoice>(`/invoices/${s.latest_invoice}`) : s.latest_invoice;
    if (invoice.livemode !== config.live || invoice.status !== 'paid' || invoice.amount_paid <= 0 || invoice.paid_out_of_band || !invoice.payment_intent || invoice.subscription !== s.id) continue;
    const payment = await api<Intent>(`/payment_intents/${id(invoice.payment_intent)}?expand[]=latest_charge`);
    if (payment.livemode !== config.live || payment.status !== 'succeeded' || !payment.latest_charge || payment.latest_charge.refunded || payment.latest_charge.disputed || payment.latest_charge.amount_refunded > 0) continue;
    const product = directProduct || await api<Product>(`/products/${s.metadata.sauce_campaign}`);
    const ad = campaignAd(product, config.live);
    if (ad && (direct || ad.id === s.metadata.sauce_advertiser) && product.metadata.sauce_customer === s.customer) result.set(ad.id, { ...ad, campaignId: product.id });
  }
  return [...result.values()];
}
