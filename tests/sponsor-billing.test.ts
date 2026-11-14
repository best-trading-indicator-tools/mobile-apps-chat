import test from 'node:test';
import assert from 'node:assert/strict';
import { activeSponsorAds, approvalToken, checkApproval, createSponsorCheckout, createPublicSponsorCheckout, directCampaignId, currentQuote, paidAdvertisers, SPONSOR_PROGRAM, type Invoice, type Product, type Subscription } from '../src/lib/sponsors/service';
import { allStripe, type BillingConfig, type StripeRequest } from '../src/lib/sponsors/stripe';

const now = 1800000000000;
const attribution = {
  datafast_visitor_id: '7724b4a4-6ba1-4bef-9f46-ee0ddbb70740',
  datafast_session_id: 's417a800b-d14b-4cf4-85fb-cff0188fa84b',
};
const config: BillingConfig = { key: 'rk_test_fixture', account: 'acct_fixture', live: false, approvalSecret: 'a'.repeat(64), origin: 'http://localhost:3159', portalUrl: 'https://billing.stripe.com/p/login/test_fixture' };
const product: Product = { id: 'prod_fixture', active: true, livemode: false, name: 'Sponsor', metadata: { sauce_program: SPONSOR_PROGRAM, sauce_approved: 'yes', sauce_advertiser: 'example.com', sauce_customer: 'cus_fixture', sauce_brand: 'Example', sauce_headline: 'Make better apps.', sauce_copy: 'Useful tools for app builders.', sauce_url: 'https://example.com/' } };
const invoice = (id: string, advertiser = 'example.com', overrides: Partial<Invoice> = {}): Invoice => ({ id, livemode: false, status: 'paid', amount_paid: 39900, paid_out_of_band: false, payment_intent: `pi_${id}`, subscription: advertiser === 'example.com' ? 'sub_fixture' : `sub_${advertiser.replace(/[^a-z]/g, '')}`, subscription_details: { metadata: { sauce_program: SPONSOR_PROGRAM, sauce_advertiser: advertiser } }, ...overrides });
const subscription: Subscription = { id: 'sub_fixture', customer: 'cus_fixture', livemode: false, status: 'active', current_period_end: now / 1000 + 86400, metadata: { ...product.metadata, sauce_campaign: product.id }, latest_invoice: invoice('in_latest') };
type Call = { path: string; fields?: Record<string, string>; key?: string };
function fixture(options: { invoices?: Invoice[]; subscriptions?: Subscription[]; products?: Product; refund?: boolean; disputed?: boolean; sessions?: unknown[]; paymentStatus?: string; chargesEnabled?: boolean } = {}) {
  const calls: Call[] = [];
  const api: StripeRequest = async <T>(path: string, fields?: Record<string, string>, key?: string) => {
    calls.push({ path, fields, key });
    let data: unknown;
    if (path === '/account') data = { id: config.account, charges_enabled: options.chargesEnabled ?? true };
    else if (path.startsWith('/invoices?')) data = { data: options.invoices || [], has_more: false };
    else if (path.startsWith('/payment_intents/')) data = { id: 'pi_test', livemode: false, status: options.paymentStatus || 'succeeded', amount_received: 39900, latest_charge: { refunded: !!options.refund, disputed: !!options.disputed, amount_refunded: options.refund ? 39900 : 0 } };
    else if (path.startsWith('/subscriptions?')) data = { data: options.subscriptions || [], has_more: false };
    else if (path.startsWith('/products?')) data = { data: options.products ? [options.products] : [], has_more: false };
    else if (path.startsWith('/products/')) data = options.products || product;
    else if (path.startsWith('/checkout/sessions?')) data = { data: options.sessions || [], has_more: false };
    else if (path.endsWith('/expire') && fields) data = { status: 'expired' };
    else if (path === '/checkout/sessions' && fields) data = { id: 'cs_test_fixture', livemode: false, url: 'https://checkout.stripe.com/c/pay/fixture', expires_at: Number(fields.expires_at) };
    else throw new Error(`Unexpected test request: ${path}`);
    return data as T;
  };
  return { api, calls };
}

test('historical first payments raise price once per advertiser; renewals and cancelled customers retain their place', async () => {
  const { api } = fixture({ invoices: [invoice('in_initial'), invoice('in_renewal'), invoice('in_other', 'other.example')] });
  assert.deepEqual([...await paidAdvertisers(api, false)], ['example.com', 'other.example']);
  assert.equal((await currentQuote(api, config)).monthlyPrice, 799);
});

test('sandbox, failed payments, free invoices, manual payments and other products cannot inflate the live count', async () => {
  const invoices = [invoice('in_test'), invoice('in_free', 'free.example', { amount_paid: 0 }), invoice('in_manual', 'manual.example', { paid_out_of_band: true }), invoice('in_unrelated', 'unrelated.example', { subscription_details: { metadata: {} } }), invoice('in_unpaid', 'unpaid.example', { status: 'open' })];
  assert.equal((await paidAdvertisers(fixture({ invoices }).api, true)).size, 0);
  assert.equal((await paidAdvertisers(fixture({ invoices, paymentStatus: 'processing' }).api, false)).size, 0);
});

test('forged, expired, wrong-campaign and excessively long approval links are rejected', () => {
  const expires = now / 1000 + 3600;
  const token = approvalToken(product.id, expires, config.approvalSecret);
  assert.doesNotThrow(() => checkApproval(product.id, expires, token, config.approvalSecret, now));
  for (const [campaign, expiry, signature] of [[product.id, expires, 'b'.repeat(64)], ['prod_other', expires, token], [product.id, now / 1000, token], [product.id, now / 1000 + 9 * 86400, token]] as const) assert.throws(() => checkApproval(campaign, expiry, signature, config.approvalSecret, now));
});

test('checkout charges the verified new rate and never updates existing subscriptions', async () => {
  const { api, calls } = fixture({ invoices: [invoice('in_paid', 'other.example')] });
  const expires = now / 1000 + 3600;
  const input = { campaign: product.id, expires, token: approvalToken(product.id, expires, config.approvalSecret), monthlyPrice: 599, ...attribution };
  const checkout = await createSponsorCheckout(api, config, input, now);
  assert.equal(checkout.monthlyPrice, 599);
  const create = calls.find(c => c.path === '/checkout/sessions')!;
  assert.equal(create.fields?.['line_items[0][price_data][unit_amount]'], '59900');
  assert.equal(create.fields?.['subscription_data[metadata][sauce_advertiser]'], 'example.com');
  assert.equal(create.fields?.['metadata[datafast_visitor_id]'], attribution.datafast_visitor_id);
  assert.equal(create.fields?.['metadata[datafast_session_id]'], attribution.datafast_session_id);
  assert.equal(create.fields?.['line_items[0][price_data][recurring][interval]'], 'month');
  assert.ok(checkout.expiresAt >= now / 1000 + 1800 && checkout.expiresAt <= now / 1000 + 3600);
  assert.ok(!calls.some(c => c.path.startsWith('/subscriptions/') && c.fields));
  await createSponsorCheckout(api, config, input, now);
  assert.equal(calls.filter(c => c.path === '/checkout/sessions')[1].key, create.key, 'retries use the same Stripe idempotency key');
});

test('stale quotes, existing subscriptions and unapproved campaigns never create a checkout', async () => {
  const expires = now / 1000 + 3600;
  const input = { campaign: product.id, expires, token: approvalToken(product.id, expires, config.approvalSecret), monthlyPrice: 399 };
  for (const scenario of [{ invoices: [invoice('in_other', 'other.example')] }, { subscriptions: [subscription] }, { products: { ...product, active: false } }]) {
    const { api, calls } = fixture(scenario);
    await assert.rejects(createSponsorCheckout(api, config, input, now));
    assert.ok(!calls.some(c => c.path === '/checkout/sessions'));
  }
});

test('only approved, active, paid, unrefunded and undisputed campaigns appear as ads', async () => {
  assert.equal((await activeSponsorAds(fixture({ subscriptions: [subscription] }).api, config, now)).length, 1);
  for (const scenario of [{ refund: true }, { disputed: true }, { products: { ...product, active: false } }, { subscriptions: [{ ...subscription, current_period_end: now / 1000 - 1 }] }, { subscriptions: [{ ...subscription, status: 'past_due' }] }, { paymentStatus: 'processing' }]) {
    assert.deepEqual(await activeSponsorAds(fixture({ subscriptions: [subscription], ...scenario }).api, config, now), []);
  }
  assert.deepEqual(await activeSponsorAds(fixture({ subscriptions: [subscription] }).api, { ...config, live: true }, now), []);
});

test('pagination includes later pages and refuses incomplete data rather than underpricing', async () => {
  const paths: string[] = [];
  const api: StripeRequest = async <T>(path: string) => { paths.push(path); return (paths.length === 1 ? { data: [{ id: 'in_first' }], has_more: true } : { data: [{ id: 'in_second' }], has_more: false }) as T; };
  assert.equal((await allStripe(api, '/invoices?status=paid')).length, 2);
  assert.match(paths[1], /starting_after=in_first/);
  await assert.rejects(allStripe(async <T>() => ({ data: [], has_more: true }) as T, '/invoices'), /Incomplete/);
});


test('concurrent initial attempts share a key across time buckets and retire stale open quotes', async () => {
  const expires = now / 1000 + 7200;
  const input = { campaign: product.id, expires, token: approvalToken(product.id, expires, config.approvalSecret), monthlyPrice: 399 };
  const fresh = fixture();
  await createSponsorCheckout(fresh.api, config, input, now);
  await createSponsorCheckout(fresh.api, config, input, now + 900_000);
  assert.equal(fresh.calls.filter(c => c.path === '/checkout/sessions')[0].key, fresh.calls.filter(c => c.path === '/checkout/sessions')[1].key);
  const old = { id: 'cs_test_old', livemode: false, status: 'open', metadata: { sauce_program: SPONSOR_PROGRAM, sauce_campaign: product.id, sauce_rate: '399' }, expires_at: now / 1000 + 1800, url: 'https://checkout.stripe.com/c/pay/old' };
  const stale = fixture({ sessions: [old], invoices: [invoice('in_other', 'other.example')] });
  await createSponsorCheckout(stale.api, config, { ...input, monthlyPrice: 599 }, now);
  const expired = stale.calls.findIndex(c => c.path === '/checkout/sessions/cs_test_old/expire');
  const created = stale.calls.findIndex(c => c.path === '/checkout/sessions');
  assert.ok(expired >= 0 && expired < created);
  const reuse = fixture({ sessions: [old] });
  assert.equal((await createSponsorCheckout(reuse.api, config, input, now)).url, old.url);
  assert.ok(!reuse.calls.some(c => c.fields));
});


test('public checkout opens Stripe without an approval link and collects the advertiser website', async () => {
  const { api, calls } = fixture();
  const result = await createPublicSponsorCheckout(api, config, { requestId: '11111111-1111-4111-8111-111111111111', monthlyPrice: 399, ...attribution }, now);
  assert.equal(result.monthlyPrice, 399);
  const create = calls.find(c => c.path === '/checkout/sessions')!;
  assert.equal(create.fields?.['subscription_data[metadata][sauce_flow]'], 'direct');
  assert.equal(create.fields?.['metadata[datafast_visitor_id]'], attribution.datafast_visitor_id);
  assert.equal(create.fields?.['metadata[datafast_session_id]'], attribution.datafast_session_id);
  assert.equal(create.fields?.['custom_fields[0][key]'], 'website');
  assert.equal(create.fields?.['line_items[0][price_data][unit_amount]'], '39900');
  assert.equal(create.fields?.customer, undefined);
  assert.equal(create.fields?.cancel_url, config.origin + '/advertise');
  assert.match(create.fields?.['custom_text[submit][message]'] || '', /billing starts today/);
  assert.ok(!calls.some(c => c.path.startsWith('/subscriptions/') && c.fields));
  await assert.rejects(createPublicSponsorCheckout(api, config, { requestId: '11111111-1111-4111-8111-111111111111', monthlyPrice: 599 }, now), /rate changed/);
});

test('checkout ignores missing or invalid attribution without dropping a valid companion ID', async () => {
  for (const invalid of [undefined, 'private@example.com', 'x'.repeat(129)]) {
    const { api, calls } = fixture();
    await createPublicSponsorCheckout(api, config, {
      requestId: '11111111-1111-4111-8111-111111111111',
      datafast_visitor_id: invalid, datafast_session_id: attribution.datafast_session_id,
    }, now);
    const fields = calls.find(c => c.path === '/checkout/sessions')!.fields!;
    assert.equal(fields['metadata[datafast_visitor_id]'], undefined);
    assert.equal(fields['metadata[datafast_session_id]'], attribution.datafast_session_id);
  }
});

test('direct paid sponsors are counted before creative approval, with domain and renewal deduplication', async () => {
  const directInvoice = (key: string, subscriptionId: string) => invoice(key, '', { subscription: subscriptionId, subscription_details: { metadata: { sauce_program: SPONSOR_PROGRAM, sauce_flow: 'direct' } } });
  const invoices = [directInvoice('in_one', 'sub_one'), directInvoice('in_renewal', 'sub_one'), directInvoice('in_rejoin', 'sub_rejoin'), directInvoice('in_two', 'sub_two')];
  const base = fixture({ invoices });
  const api: StripeRequest = async <T>(path: string, fields?: Record<string, string>, key?: string) => {
    if (path.startsWith('/checkout/sessions?subscription=')) {
      const sub = new URL('https://stripe.example' + path).searchParams.get('subscription');
      return { data: [{ id: 'cs_test_' + sub, subscription: sub, customer: 'cus_' + sub, livemode: false, status: 'complete', payment_status: 'paid', metadata: { sauce_program: SPONSOR_PROGRAM, sauce_flow: 'direct' }, custom_fields: [{ key: 'website', text: { value: sub === 'sub_two' ? 'https://other.example' : 'www.example.com' } }] }], has_more: false } as T;
    }
    return base.api<T>(path, fields, key);
  };
  assert.deepEqual([...await paidAdvertisers(api, false)], ['example.com', 'other.example']);
  assert.equal((await currentQuote(api, config)).monthlyPrice, 799);
  const directSub = { ...subscription, metadata: { sauce_program: SPONSOR_PROGRAM, sauce_flow: 'direct' } };
  assert.deepEqual(await activeSponsorAds(fixture({ subscriptions: [directSub] }).api, config, now), []);
  const paidProduct = { ...product, id: directCampaignId(directSub.id) };
  assert.equal((await activeSponsorAds(fixture({ subscriptions: [directSub], products: paidProduct }).api, config, now)).length, 1);
  assert.deepEqual(await activeSponsorAds(fixture({ subscriptions: [directSub], products: paidProduct, refund: true }).api, config, now), []);
});

test('every checkout collects business address and VAT ID; VAT itself stays off until the Stripe Tax switch', async () => {
  const off = fixture();
  await createPublicSponsorCheckout(off.api, config, { requestId: '22222222-2222-4222-8222-222222222222', monthlyPrice: 399 }, now);
  const plain = off.calls.find(c => c.path === '/checkout/sessions')!.fields!;
  assert.equal(plain['tax_id_collection[enabled]'], 'true');
  assert.equal(plain.billing_address_collection, 'required');
  assert.equal(plain['customer_update[address]'], undefined);
  for (const key of ['automatic_tax[enabled]', 'line_items[0][price_data][tax_behavior]']) assert.equal(plain[key], undefined);
  assert.equal((await currentQuote(off.api, config)).taxExclusive, false);

  const expires = now / 1000 + 3600;
  const privateOff = fixture();
  await createSponsorCheckout(privateOff.api, config, { campaign: product.id, expires, token: approvalToken(product.id, expires, config.approvalSecret), monthlyPrice: 399 }, now);
  const privPlain = privateOff.calls.find(c => c.path === '/checkout/sessions')!.fields!;
  assert.equal(privPlain['customer_update[address]'], 'auto');
  assert.equal(privPlain['customer_update[name]'], 'auto');
  assert.equal(privPlain['automatic_tax[enabled]'], undefined);

  const taxed = { ...config, automaticTax: true };
  const publicFlow = fixture();
  await createPublicSponsorCheckout(publicFlow.api, taxed, { requestId: '22222222-2222-4222-8222-222222222222', monthlyPrice: 399 }, now);
  const pub = publicFlow.calls.find(c => c.path === '/checkout/sessions')!.fields!;
  assert.equal(pub['automatic_tax[enabled]'], 'true');
  assert.equal(pub['line_items[0][price_data][tax_behavior]'], 'exclusive');
  assert.equal(pub['line_items[0][price_data][unit_amount]'], '39900');
  assert.equal((await currentQuote(publicFlow.api, taxed)).taxExclusive, true);

  const privateFlow = fixture();
  await createSponsorCheckout(privateFlow.api, taxed, { campaign: product.id, expires, token: approvalToken(product.id, expires, config.approvalSecret), monthlyPrice: 399 }, now);
  const priv = privateFlow.calls.find(c => c.path === '/checkout/sessions')!.fields!;
  assert.equal(priv.customer, 'cus_fixture');
  assert.equal(priv['automatic_tax[enabled]'], 'true');
});
