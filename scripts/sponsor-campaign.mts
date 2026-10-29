// Owner-only: run with server environment variables, never from a browser or public endpoint.
// node --conditions=react-server --import tsx scripts/sponsor-campaign.mts approve campaign.json
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { billingConfig, stripeRequest, allStripe } from '../src/lib/sponsors/stripe';
import { approvalToken, checkoutAdvertiser, directCampaignId, SPONSOR_PROGRAM, type Checkout, type Product, type Subscription } from '../src/lib/sponsors/service';
import { advertiserIdentity, publicHttpsUrl } from '../src/lib/sponsors/types';

const config = billingConfig();
if (!config) throw new Error('Configure sponsor billing environment variables first.');
const api = stripeRequest(config);
const [action, fileOrId] = process.argv.slice(2);
const campaignSchema = z.object({
  brand: z.string().trim().min(1).max(70), email: z.email(),
  headline: z.string().trim().min(1).max(100), description: z.string().trim().min(1).max(220),
  subscription: z.string().regex(/^sub_[A-Za-z0-9]+$/).optional(),
  url: z.string().transform(publicHttpsUrl), logo: z.string().transform(publicHttpsUrl).optional(),
}).strict();

let product: Product;
if (action === 'approve' && fileOrId) {
  const data = campaignSchema.parse(JSON.parse(await readFile(fileOrId, 'utf8')));
  const advertiser = advertiserIdentity(data.url);
  const hash = createHash('sha256').update(advertiser).digest('hex').slice(0, 24);
  const paidSubscription = data.subscription ? await api<Subscription>(`/subscriptions/${data.subscription}`) : null;
  if (paidSubscription) {
    if (paidSubscription.livemode !== config.live || paidSubscription.status !== 'active' || paidSubscription.metadata.sauce_program !== SPONSOR_PROGRAM || paidSubscription.metadata.sauce_flow !== 'direct') throw new Error('Not an active direct sponsorship in this environment.');
    const sessions = await allStripe<Checkout>(api, `/checkout/sessions?subscription=${paidSubscription.id}`);
    const checkout = sessions.find(s => s.subscription === paidSubscription.id && s.livemode === config.live && s.status === 'complete' && s.payment_status === 'paid' && s.metadata?.sauce_program === SPONSOR_PROGRAM);
    if (!checkout) throw new Error('No confirmed sponsor payment.');
    const identity = checkoutAdvertiser(checkout);
    if (!identity.startsWith('customer:') && identity !== advertiser) throw new Error('Creative website must match the website entered at checkout.');
  }
  const productId = paidSubscription ? directCampaignId(paidSubscription.id) : `prod_sauce_${hash}`;
  const products = await allStripe<Product>(api, '/products');
  const existing = products.find(p => p.id === productId && p.metadata.sauce_program === SPONSOR_PROGRAM);
  const customerId = paidSubscription?.customer || existing?.metadata.sauce_customer || (await api<{ id: string }>('/customers', {
    email: data.email, name: data.brand, 'metadata[sauce_program]': SPONSOR_PROGRAM,
    'metadata[sauce_advertiser]': advertiser,
  }, `sponsor-customer-${hash}`)).id;
  const fields = {
    ...(existing ? {} : { id: productId }), active: 'true', name: `GimmeTheSauce sponsorship — ${data.brand}`,
    description: 'Monthly approved advertising placement in a shared rotation. Cancel future renewals through the billing portal. No guaranteed views or clicks.',
    'metadata[sauce_program]': SPONSOR_PROGRAM, 'metadata[sauce_approved]': 'yes',
    'metadata[sauce_advertiser]': advertiser, 'metadata[sauce_customer]': customerId,
    'metadata[sauce_brand]': data.brand, 'metadata[sauce_headline]': data.headline,
    'metadata[sauce_copy]': data.description, 'metadata[sauce_url]': data.url, 'metadata[sauce_logo]': data.logo || '',
  };
  product = await api<Product>(existing ? `/products/${productId}` : '/products', fields, `sponsor-creative-${hash}-${createHash('sha256').update(JSON.stringify(fields)).digest('hex').slice(0, 24)}`);
  if (paidSubscription) {
    console.log(`Creative approved for paid subscription ${paidSubscription.id}. Placement will appear while Stripe confirms its paid entitlement. No second payment or new subscription was created.`);
    process.exit(0);
  }
} else if ((action === 'link' || action === 'pause') && /^prod_[A-Za-z0-9_]+$/.test(fileOrId || '')) {
  product = await api<Product>(`/products/${fileOrId}`);
  if (product.metadata.sauce_program !== SPONSOR_PROGRAM || product.livemode !== config.live) throw new Error('Not a campaign in this billing environment.');
  if (action === 'pause') {
    await api(`/products/${product.id}`, { active: 'false' });
    console.log('Placement paused. This does not cancel billing; handle the customer’s billing separately.');
    process.exit(0);
  }
} else throw new Error('Usage: approve campaign.json | link prod_ID | pause prod_ID');

if (product.livemode !== config.live || !product.active || product.metadata.sauce_approved !== 'yes') throw new Error('Campaign is not ready for checkout.');
const expires = Math.floor(Date.now() / 1000) + 7 * 86400;
const token = approvalToken(product.id, expires, config.approvalSecret);
console.log(`${config.live ? 'LIVE' : 'TEST'} approved campaign: ${product.name}`);
console.log(`Private checkout link (expires in seven days): ${config.origin}/advertise/checkout?campaign=${product.id}&expires=${expires}&token=${token}`);
console.log('Share only with the approved advertiser. This does not send an email or charge a customer.');
