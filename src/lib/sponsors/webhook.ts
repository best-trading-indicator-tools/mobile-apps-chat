import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { allStripe, type BillingConfig, type StripeRequest } from './stripe';
import { SPONSOR_PROGRAM, type Checkout, type Invoice, type Product, type Subscription } from './service';
import { fulfillSponsorCheckout } from '../advertisers/provisioning';
import { syncCustomerCampaigns } from '../advertisers/reporting';

const eventSchema = z.object({ id:z.string().regex(/^evt_[A-Za-z0-9]+$/), type:z.string(), livemode:z.boolean(), account:z.string().optional(), data:z.object({ object:z.object({ id:z.string() }) }) });
export function verifySponsorWebhook(raw: string, signature: string, secret: string, now = Date.now()) {
  if (!secret.startsWith('whsec_') || raw.length > 1_000_000) throw new Error('Invalid webhook');
  const fields = signature.split(',').map(s => s.trim().split('='));
  const timestamps = fields.filter(([k]) => k === 't');
  const timestamp = timestamps[0]?.[1] || '';
  if (timestamps.length !== 1 || !/^\d+$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > 300) throw new Error('Invalid webhook timestamp');
  const expected = createHmac('sha256',secret).update(`${timestamp}.${raw}`).digest();
  if (!fields.some(([k,v]) => k === 'v1' && /^[a-f0-9]{64}$/.test(v || '') && timingSafeEqual(expected,Buffer.from(v,'hex')))) throw new Error('Invalid webhook signature');
  return eventSchema.parse(JSON.parse(raw));
}

export async function handleSponsorWebhook(event: z.infer<typeof eventSchema>, api: StripeRequest, config: BillingConfig) {
  if (!config.live || !event.livemode || (event.account && event.account !== config.account)) return;
  const id = event.data.object.id;
  if (['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)) {
    await fulfillSponsorCheckout(api,config,id);
  } else if (event.type === 'invoice.paid') {
    if (!/^in_[A-Za-z0-9]+$/.test(id)) throw new Error('Invalid invoice');
    const invoice = await api<Invoice>(`/invoices/${id}`);
    if (!invoice.livemode || !invoice.subscription) return;
    const subscription = await api<Subscription>(`/subscriptions/${invoice.subscription}`);
    if (subscription.metadata?.sauce_program !== SPONSOR_PROGRAM) return;
    const sessions = await allStripe<Checkout>(api,`/checkout/sessions?subscription=${subscription.id}`);
    for (const session of sessions) await fulfillSponsorCheckout(api,config,session.id);
    await syncCustomerCampaigns(subscription.customer);
  } else if (['product.created','product.updated'].includes(event.type)) {
    if (!/^prod_[A-Za-z0-9_]+$/.test(id)) throw new Error('Invalid campaign');
    const product = await api<Product>(`/products/${id}`);
    if (product.livemode && product.metadata?.sauce_program === SPONSOR_PROGRAM && product.metadata.sauce_customer) await syncCustomerCampaigns(product.metadata.sauce_customer);
  } else if (['customer.subscription.updated','customer.subscription.deleted'].includes(event.type)) {
    if (!/^sub_[A-Za-z0-9]+$/.test(id)) throw new Error('Invalid subscription');
    const subscription = await api<Subscription>(`/subscriptions/${id}`);
    if (subscription.livemode && subscription.metadata?.sauce_program === SPONSOR_PROGRAM) await syncCustomerCampaigns(subscription.customer);
  }
}
