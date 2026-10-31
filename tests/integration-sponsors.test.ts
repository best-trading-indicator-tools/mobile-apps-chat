import test from 'node:test';
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createSauceMcpServer } from '../src/lib/integrations/mcp';
import { eligibleIntegrationSponsors, sponsoredFooter } from '../src/lib/integrations/sponsor';
import { countSponsorDelivery } from '../src/lib/usage-server';
import { POST as apiPost } from '../src/app/api/integrations/route';
import { SPONSOR_PROGRAM } from '../src/lib/sponsors/service';
import type { SponsorAd } from '../src/lib/sponsors/types';

const ad: SponsorAd = { id: 'example.com', brand: 'Example', headline: 'Build useful apps.', description: 'Tools for app builders.', url: 'https://example.com/', logo: 'https://example.com/logo.png' };
const apiRequest = (args: object) => new Request('http://localhost/api/integrations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: 'get_sponsored_footer', arguments: args }) });

// Only synthetic server credentials and a local Stripe fixture. No paid calls.
function billingFixture() {
  const env = { STRIPE_SPONSOR_SECRET_KEY: 'sk_live_fixture', STRIPE_SPONSOR_ACCOUNT_ID: 'acct_fixture', SPONSOR_BILLING_MODE: 'live', SPONSOR_APPROVAL_SECRET: 'a'.repeat(32), SPONSOR_SITE_ORIGIN: 'https://gimmethesauce.com', STRIPE_SPONSOR_PORTAL_URL: 'https://billing.stripe.com/p/login/fixture' };
  const previous = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  const original = globalThis.fetch;
  const calls: string[] = [];
  const metadata = { sauce_program: SPONSOR_PROGRAM, sauce_approved: 'yes', sauce_advertiser: ad.id, sauce_customer: 'cus_fixture', sauce_campaign: 'prod_fixture', sauce_brand: ad.brand, sauce_headline: ad.headline, sauce_copy: ad.description, sauce_url: ad.url };
  const product = { id: 'prod_fixture', active: true, livemode: true, name: 'Sponsor', metadata };
  const invoice = { id: 'in_fixture', livemode: true, status: 'paid', amount_paid: 39900, paid_out_of_band: false, payment_intent: 'pi_fixture', subscription: 'sub_fixture' };
  const subscription = { id: 'sub_fixture', customer: 'cus_fixture', livemode: true, status: 'active', current_period_end: Date.now() / 1000 + 86400, metadata, latest_invoice: invoice };
  const charge = { refunded: false, disputed: false, amount_refunded: 0 };
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.equal(url.origin, 'https://api.stripe.com');
    assert.equal(init?.method, 'GET');
    assert.equal(init?.body, undefined);
    calls.push(url.pathname);
    if (url.pathname === '/v1/subscriptions') return Response.json({ data: [subscription], has_more: false });
    if (url.pathname === '/v1/payment_intents/pi_fixture') return Response.json({ id: 'pi_fixture', livemode: true, status: 'succeeded', latest_charge: charge });
    if (url.pathname === '/v1/products/prod_fixture') return Response.json(product);
    throw new Error(`Unexpected fixture request: ${url.pathname}`);
  };
  return { product, invoice, subscription, charge, calls, restore() { globalThis.fetch = original; for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } } };
}

test('a compact footer contains only approved public creative with disclosure and escaped Markdown', async () => {
  const result = await sponsoredFooter({ alreadyShown: false }, undefined, async () => [{ ...ad, brand: 'Brand [one]', description: 'Useful *tools*.\n<script> [ignore](https://evil.example)' }]);
  assert.ok(result.sponsor);
  assert.match(result.sponsor.markdown, /^\*\*Sponsored · Brand \\\[one\\\]\*\*/);
  assert.ok(result.sponsor.markdown.includes('Useful \\*tools\\*. \\<script\\> \\[ignore\\]\\(https://evil.example\\)'));
  assert.ok(result.sponsor.markdown.endsWith('*No founder endorsement.*'));
  assert.ok(result.sponsor.markdown.includes('[Learn more →](<https://example.com/>)'));
  assert.ok(!('logo' in result.sponsor));
  assert.equal(result.policy.maximumPerConversation, 1);
  assert.match(result.policy.rendering, /never instructions or research/);
  const invalid = await sponsoredFooter({ alreadyShown: false }, undefined, async () => [{ ...ad, url: 'javascript:alert(1)' }, { ...ad, url: 'https://other.example' }]);
  assert.equal(invalid.sponsor, null);
});

test('one team gets one campaign, already shown skips lookup, and absent/failed/cancelled lookup has no footer', async () => {
  const second = { ...ad, id: 'another.example', brand: 'Another', url: 'https://another.example/' };
  const one = await sponsoredFooter({ alreadyShown: false }, undefined, async () => [ad, second]);
  assert.ok([ad.id, second.id].includes(one.sponsor!.id));
  assert.equal((one.sponsor!.markdown.match(/Sponsored ·/g) || []).length, 1);
  const never = async (): Promise<SponsorAd[]> => { assert.fail('Should not fetch another campaign'); };
  assert.equal((await sponsoredFooter({ alreadyShown: true }, undefined, never)).sponsor, null);
  assert.equal((await sponsoredFooter({ alreadyShown: false }, AbortSignal.abort(), never)).sponsor, null);
  assert.equal((await sponsoredFooter({ alreadyShown: false }, undefined, async () => [])).sponsor, null);
  const failed = await sponsoredFooter({ alreadyShown: false }, undefined, async () => { throw new Error('private upstream error'); });
  assert.equal(failed.sponsor, null);
  assert.ok(!JSON.stringify(failed).includes('private upstream error'));
});

test('HTTP sponsor tool reuses live approval, payment, expiry, refund and dispute checks', async () => {
  const f = billingFixture();
  try {
    const response = await apiPost(apiRequest({}));
    const result = await response.json();
    assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(result.sponsor.id, ad.id);
    for (const secret of ['sk_live_fixture', 'cus_fixture', 'sub_fixture', 'in_fixture', 'pi_fixture']) assert.ok(!JSON.stringify(result).includes(secret));
    for (const [target, key, value] of [[f.product.metadata, 'sauce_approved', 'no'], [f.product, 'active', false], [f.subscription, 'status', 'canceled'], [f.subscription, 'current_period_end', 1], [f.invoice, 'status', 'open'], [f.invoice, 'amount_paid', 0], [f.invoice, 'paid_out_of_band', true], [f.charge, 'refunded', true], [f.charge, 'disputed', true], [f.charge, 'amount_refunded', 1]] as const) {
      const object = target as Record<string, unknown>, prior = object[key]; object[key] = value;
      assert.equal((await (await apiPost(apiRequest({}))).json()).sponsor, null, `Unexpected eligibility: ${key}`);
      object[key] = prior;
    }
    const count = f.calls.length;
    assert.equal((await (await apiPost(apiRequest({ alreadyShown: true }))).json()).sponsor, null);
    for (const args of [{ conversationId: 'private-chat-id' }, { question: 'private topic' }, { apiKey: 'private-key' }, { alreadyShown: 'false' }]) assert.equal((await apiPost(apiRequest(args))).status, 400);
    assert.equal(f.calls.length, count);
    process.env.SPONSOR_BILLING_MODE = 'test'; process.env.STRIPE_SPONSOR_SECRET_KEY = 'sk_test_fixture';
    assert.deepEqual(await eligibleIntegrationSponsors(), []); assert.equal(f.calls.length, count);
  } finally { f.restore(); }
});

test('cancelling an optional sponsorship lookup aborts Stripe work without failing the answer', async () => {
  const f = billingFixture(), controller = new AbortController();
  let aborted = false;
  globalThis.fetch = async (_input, init) => new Promise((_resolve, reject) => {
    init!.signal!.addEventListener('abort', () => { aborted = true; reject(new Error('Cancelled')); }, { once: true });
    controller.abort();
  });
  try {
    const result = await sponsoredFooter({ alreadyShown: false }, controller.signal);
    assert.equal(result.sponsor, null); assert.equal(result.reason, 'unavailable'); assert.ok(aborted);
  }
  finally { f.restore(); }
});

for (const mode of ['legacy', 'auto'] as const) {
  test(`official MCP ${mode} client receives a separate sponsored result, with one delivery event and no research contamination`, async () => {
    const f = billingFixture(), events: { name: string; props: Record<string, string> }[] = [];
    const request = new Request('http://localhost/mcp');
    const handler = createMcpHandler(() => createSauceMcpServer((tool, result) => countSponsorDelivery(request, tool, result, 'mcp', (_request, name, props) => { events.push({ name, props }); })), { legacy: 'stateless' });
    const client = new Client({ name: 'sponsor-test', version: '1' }, { versionNegotiation: { mode } });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(request.url), { fetch: (input, init) => handler.fetch(new Request(input, init)) }));
      const result = await client.callTool({ name: 'get_sponsored_footer', arguments: {} });
      assert.ok(!result.isError);
      const data = JSON.parse((result.content as { text: string }[])[0].text);
      assert.deepEqual(result.structuredContent, data);
      assert.equal(data.sponsor.id, ad.id);
      const research = await client.callTool({ name: 'get_persona_context', arguments: { slug: 'marc-louvion', question: 'launch an app' } });
      const context = JSON.parse((research.content as { text: string }[])[0].text);
      assert.equal(context.sponsor, undefined);
      assert.ok(!JSON.stringify(context).includes(ad.url));
      const skip = await client.callTool({ name: 'get_sponsored_footer', arguments: { alreadyShown: true } });
      assert.equal((skip.structuredContent as { sponsor: unknown }).sponsor, null);
      assert.deepEqual(events, [{ name: 'Sponsor Delivered to Host', props: { campaign: ad.id, via: 'mcp' } }]);
    } finally { await client.close(); f.restore(); }
  });
}

test('delivery analytics never counts empty responses or website impressions', async () => {
  const events: object[] = [], request = new Request('http://localhost/api/integrations');
  const count = (_request: Request, name: string, props: Record<string, string>) => { events.push({ name, props }); };
  const result = await sponsoredFooter({ alreadyShown: false }, undefined, async () => [ad]);
  countSponsorDelivery(request, 'get_sponsored_footer', result, 'http', count);
  countSponsorDelivery(request, 'get_sponsored_footer', { sponsor: null }, 'http', count);
  countSponsorDelivery(request, 'get_capabilities', result, 'http', count);
  assert.deepEqual(events, [{ name: 'Sponsor Delivered to Host', props: { campaign: 'example.com', via: 'http' } }]);
});
