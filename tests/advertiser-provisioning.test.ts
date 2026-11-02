import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { paidCheckout, fulfillSponsorCheckout, type PaidCheckout } from '../src/lib/advertisers/provisioning';
import { verifySponsorWebhook, handleSponsorWebhook } from '../src/lib/sponsors/webhook';
import { directCampaignId, SPONSOR_PROGRAM } from '../src/lib/sponsors/service';
import type { BillingConfig, StripeRequest } from '../src/lib/sponsors/stripe';
import { POST as webhookPost } from '../src/app/api/sponsorship/webhook/route';

const config: BillingConfig = { key:'rk_live_testfixture',account:'acct_fixture',live:true,origin:'https://gimmethesauce.com',approvalSecret:'fixture',portalUrl:'' };
function fixture() {
  const session = { id:'cs_live_fixture',livemode:true,mode:'subscription',status:'complete',payment_status:'paid',subscription:'sub_fixture',customer:'cus_fixture',invoice:'in_fixture' as string|null,
    customer_details:{ email:' Buyer@Example.com ' }, metadata:{ sauce_program:SPONSOR_PROGRAM,sauce_flow:'direct',sauce_campaign:'prod_fixture' },
    custom_fields:[{key:'website',text:{value:'example.com'}}] };
  const subscription = { id:'sub_fixture',customer:'cus_fixture',livemode:true,status:'active',current_period_end:Math.floor(Date.now()/1000)+86400,
    metadata:{ sauce_program:SPONSOR_PROGRAM,sauce_flow:'direct',sauce_campaign:'prod_fixture',sauce_advertiser:'example.com' },latest_invoice:'in_fixture' };
  const invoice = { id:'in_fixture',customer:'cus_fixture',subscription:'sub_fixture',livemode:true,status:'paid',amount_paid:39900,paid_out_of_band:false,payment_intent:'pi_fixture' };
  const payment = { customer:'cus_fixture',livemode:true,status:'succeeded',amount_received:39900,latest_charge:{amount:39900,amount_refunded:0,disputed:false} };
  const products: {id:string;livemode:boolean;active:boolean;metadata:Record<string,string>}[] = [];
  const calls: string[] = [];
  const api: StripeRequest = async <T>(path: string) => {
    calls.push(path);
    let value: unknown;
    if (path === '/checkout/sessions/cs_live_fixture') value=session;
    else if (path === '/subscriptions/sub_fixture') value=subscription;
    else if (path === '/invoices/in_fixture') value=invoice;
    else if (path === '/invoices?subscription=sub_fixture&status=paid&limit=100') value={data:[invoice],has_more:false};
    else if (path === '/payment_intents/pi_fixture?expand[]=latest_charge') value=payment;
    else if (path === '/products?limit=100') value={data:products,has_more:false};
    else if (path === '/products/prod_fixture') value=products[0];
    else throw new Error(`Unexpected request ${path}`);
    return value as T;
  };
  return { session,subscription,invoice,payment,products,calls,api };
}

test('a paid public checkout provisions a pending campaign and the checkout email',async () => {
  const f=fixture();
  const result=await paidCheckout(f.api,config,f.session.id);
  assert.equal(result?.email,'buyer@example.com');
  assert.equal(result?.customer,'cus_fixture');
  assert.equal(result?.campaign.id,directCampaignId('sub_fixture'));
  assert.equal(result?.campaign.status,'pending');
  assert.equal(result?.placeholder,true);
  assert.ok(!f.calls.some(c=>c.startsWith('/customers')),'Mutable customer email must not grant access');
});
test('unpaid, zero-value, unrelated, test, refunded and disputed payments cannot grant access',async () => {
  const changes: ((f:ReturnType<typeof fixture>)=>void)[] = [
    f=>{f.session.payment_status='unpaid';}, f=>{f.session.status='open';}, f=>{f.session.mode='payment';},
    f=>{f.session.livemode=false;}, f=>{f.session.metadata.sauce_program='another-program';},
    f=>{f.invoice.amount_paid=0;}, f=>{f.invoice.status='open';}, f=>{f.invoice.paid_out_of_band=true;},
    f=>{f.payment.status='processing';}, f=>{f.payment.amount_received=0;}, f=>{f.payment.livemode=false;},
    f=>{f.payment.latest_charge.amount_refunded=39900;}, f=>{f.payment.latest_charge.disputed=true;},
    f=>{f.subscription.metadata.sauce_program='another-program';}, f=>{f.subscription.metadata.sauce_flow='legacy';},
  ];
  for(const change of changes) {
    const f=fixture();change(f);let saved=false;
    assert.equal(await fulfillSponsorCheckout(f.api,config,f.session.id,async()=>{saved=true;return {account_id:'unexpected',access_granted:true};}),null);
    assert.equal(saved,false);
  }
});
test('every Stripe resource must belong to the same paying customer and subscription',async () => {
  for(const change of [
    (f:ReturnType<typeof fixture>)=>{f.subscription.customer='cus_other';},
    (f:ReturnType<typeof fixture>)=>{f.invoice.customer='cus_other';},
    (f:ReturnType<typeof fixture>)=>{f.invoice.subscription='sub_other';},
    (f:ReturnType<typeof fixture>)=>{f.payment.customer='cus_other';},
  ]) { const f=fixture();change(f);assert.equal(await paidCheckout(f.api,config,f.session.id),null); }
});
test('legacy approved campaigns bind to their Stripe customer, not a supplied domain',async () => {
  const f=fixture();f.session.metadata.sauce_flow='legacy';f.subscription.metadata.sauce_flow='legacy';
  f.products.push({id:'prod_fixture',livemode:true,active:true,metadata:{sauce_program:SPONSOR_PROGRAM,sauce_customer:'cus_fixture',sauce_approved:'yes',sauce_url:'https://example.com?utm_campaign=test',sauce_brand:'Example',sauce_headline:'Approved copy',sauce_copy:'Approved description'}});
  assert.equal((await paidCheckout(f.api,config,f.session.id))?.campaign.status,'active');
  assert.equal((await paidCheckout(f.api,config,f.session.id))?.campaign.url,'https://example.com/?utm_campaign=test');
  f.products[0].metadata.sauce_customer='cus_other';
  assert.equal(await paidCheckout(f.api,config,f.session.id),null);
});
test('a new buyer using an existing website stays bound to their own Stripe customer',async () => {
  const first=fixture(),second=fixture();
  for(const obj of [second.session,second.subscription,second.invoice,second.payment]) obj.customer='cus_other';
  second.session.customer_details.email='other@example.com';
  const a=await paidCheckout(first.api,config,first.session.id),b=await paidCheckout(second.api,config,second.session.id);
  assert.equal(a?.domain,b?.domain);assert.notEqual(a?.customer,b?.customer);assert.notEqual(a?.email,b?.email);
});
test('invalid website does not deny paid access, while missing buyer email fails closed',async () => {
  const f=fixture();f.session.custom_fields[0].text.value='localhost';
  const result=await paidCheckout(f.api,config,f.session.id);
  assert.equal(result?.domain,'');assert.equal(result?.campaign.url,'');assert.equal(result?.customer,'cus_fixture');
  f.session.customer_details.email='';
  await assert.rejects(()=>paidCheckout(f.api,config,f.session.id));
});
test('a missing checkout invoice is resolved from the same subscription, never a different purchase',async () => {
  const f=fixture();f.session.invoice=null;
  assert.equal((await paidCheckout(f.api,config,f.session.id))?.customer,'cus_fixture');
  f.invoice.subscription='sub_other';
  assert.equal(await paidCheckout(f.api,config,f.session.id),null);
  f.invoice.subscription='sub_fixture';f.invoice.paid_out_of_band=true;
  assert.equal(await paidCheckout(f.api,config,f.session.id),null);
});
test('transient persistence errors remain retryable and revoked access stays revoked',async () => {
  const f=fixture();let saved: PaidCheckout | undefined;
  await assert.rejects(()=>fulfillSponsorCheckout(f.api,config,f.session.id,async()=>{throw new Error('Temporary outage');}));
  const result=await fulfillSponsorCheckout(f.api,config,f.session.id,async data=>{saved=data;return {account_id:'fixture',access_granted:false};});
  assert.equal(saved?.email,'buyer@example.com');assert.equal(result?.access_granted,false);
});
test('webhook signatures protect the original body, timestamp and environment',async () => {
  const now=Date.now(),t=String(Math.floor(now/1000)),secret='whsec_fixture';
  const payload={id:'evt_fixture',type:'checkout.session.completed',livemode:true,data:{object:{id:'cs_live_fixture'}}};
  const raw=JSON.stringify(payload),sig=createHmac('sha256',secret).update(`${t}.${raw}`).digest('hex');
  assert.deepEqual(verifySponsorWebhook(raw,`t=${t},v1=${'0'.repeat(64)},v1=${sig}`,secret,now),payload);
  for(const [body,header,key,time] of [[raw+' ',`t=${t},v1=${sig}`,secret,now],[raw,`t=${t},v1=${sig}`,'whsec_wrong',now],[raw,`t=${t},v1=${sig}`,secret,now+301000],[raw,`t=${t},v1=${sig}`,secret,now-301000],[raw,`t=${t},v1=bad`,secret,now]] as const) assert.throws(()=>verifySponsorWebhook(body,header,key,time));
  const api:StripeRequest=async()=>{throw new Error('No API call allowed');};
  await handleSponsorWebhook({...payload,livemode:false},api,config);
  await handleSponsorWebhook({...payload,account:'acct_other'},api,config);
  await handleSponsorWebhook({...payload,type:'unhandled.event'},api,config);
});
test('signed HTTP delivery reaches the atomic RPC; duplicate delivery is safe and an outage requests retry',async context => {
  const f=fixture(),secret='whsec_fixture';
  const environment = { STRIPE_SPONSOR_SECRET_KEY:'rk_live_fixture',STRIPE_SPONSOR_ACCOUNT_ID:'acct_fixture',SPONSOR_BILLING_MODE:'live',SPONSOR_APPROVAL_SECRET:'a'.repeat(32),SPONSOR_SITE_ORIGIN:'https://gimmethesauce.com',STRIPE_SPONSOR_PORTAL_URL:'https://billing.stripe.com/p/login/fixture',STRIPE_SPONSOR_WEBHOOK_SECRET:secret,SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_ANON_KEY:'fixture',SUPABASE_SERVICE_ROLE_KEY:'fixture-service' };
  const previous=Object.fromEntries(Object.keys(environment).map(key=>[key,process.env[key]]));
  Object.assign(process.env,environment);
  const writes: Record<string,unknown>[]=[];let outage=false;
  context.mock.method(console,'error',()=>{});
  context.mock.method(globalThis,'fetch',async (input:string|URL|Request,init?:RequestInit) => {
    const url=new URL(typeof input === 'string' ? input : input instanceof URL ? input : input.url);
    if(url.origin==='https://api.stripe.com') return Response.json(await f.api(url.pathname.replace('/v1','')+url.search));
    assert.equal(url.href,'https://fixture.supabase.co/rest/v1/rpc/advertiser_apply_paid_checkout');
    assert.equal(init?.method,'POST');
    if(outage) return Response.json({error:'temporary'}, {status:503});
    writes.push(JSON.parse(String(init?.body)));
    return Response.json([{account_id:'fixture-account',access_granted:true}]);
  });
  const request=(invalid=false)=>{
    const raw=JSON.stringify({id:'evt_fixture',type:'checkout.session.completed',livemode:true,data:{object:{id:f.session.id}}});
    const t=Math.floor(Date.now()/1000),v1=createHmac('sha256',secret).update(`${t}.${raw}`).digest('hex');
    return new Request('https://gimmethesauce.com/api/sponsorship/webhook',{method:'POST',body:raw,headers:{'stripe-signature':invalid?'invalid':`t=${t},v1=${v1}`}});
  };
  try {
    assert.equal((await webhookPost(request(true))).status,400);assert.equal(f.calls.length,0);
    assert.equal((await webhookPost(request())).status,200);
    assert.equal((await webhookPost(request())).status,200);
    assert.equal(writes.length,2);assert.deepEqual(writes[0],writes[1]);
    assert.equal(writes[0].buyer_email,'buyer@example.com');assert.equal(writes[0].customer,'cus_fixture');
    outage=true;assert.equal((await webhookPost(request())).status,500);
  } finally {
    for(const [key,value] of Object.entries(previous)) {if(value === undefined) delete process.env[key];else process.env[key]=value;}
  }
});
