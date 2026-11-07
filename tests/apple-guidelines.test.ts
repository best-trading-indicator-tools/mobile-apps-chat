import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../content/policies/apple-review.json';
import { parseAppleGuidelines } from '../src/lib/apple-policy-parser';
import { currentAppleGuidelines, appleGuidelinesContext } from '../src/lib/apple-guidelines';
import { APPLE_GUIDELINES_URL, cleanApplePolicyCheck } from '../src/lib/apple-policy-types';
import { savedMessages } from '../src/lib/chat-history';
import { PERSONA_ROSTER, getFounder } from '../src/lib/founders';
import { discoveryPersona, filterPersonas, DEFAULT_PERSONA_FILTERS } from '../src/lib/persona-discovery';
import { POST } from '../src/app/api/chat/route';

const escape = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function fixture(date = snapshot.sourceDate) {
  return `<main><header><h1>App Review Guidelines</h1></header><h3>Introduction</h3><p>${escape(snapshot.introduction)}</p><h3 id="before-you-submit">Before You Submit</h3><p>${escape(snapshot.beforeSubmission)}</p><h3>Rules</h3><ul>${snapshot.sections.map(s=>`<li id="${s.anchor}"><strong>${escape(s.title)}</strong> ${escape(s.text.replace(s.title,''))}</li>`).join('')}</ul><h3 id="after-you-submit">After You Submit</h3><p>${escape(snapshot.afterSubmission.replace(/Last Updated:.*$/,''))}</p><p>Last Updated: ${date}</p></main>`;
}
const htmlResponse = (html=fixture()) => new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}});

test('official snapshot includes full numbered rules, payment exceptions, account deletion and conduct',()=>{
 const policy=parseAppleGuidelines(fixture(),new Date().toISOString());
 assert.equal(policy.url,APPLE_GUIDELINES_URL);
 assert.equal(policy.sections.length,snapshot.sections.length);
 assert.ok(policy.sections.length>=136);
 assert.match(policy.sections.find(s=>s.number==='5.1.1(v)')!.text,/account deletion within the app/i);
 assert.ok(policy.sections.some(s=>s.number==='3.1.1(a)' && s.anchor==='link-to-other-purchase-methods'));
 assert.match(policy.sections.find(s=>s.number==='3.1.1(a)')!.text,/United States/);
 assert.match(policy.sections.find(s=>s.number==='5.6')!.text,/termination|terminated|removed/i);
 assert.match(policy.afterSubmission,/appeal/i);
 assert.throws(()=>parseAppleGuidelines('<main><h1>App Review Guidelines</h1><p>temporarily unavailable</p></main>','2026-01-01T00:00:00Z'));
 assert.throws(()=>parseAppleGuidelines('<main><h1>Sign in</h1></main>','2026-01-01T00:00:00Z'));
});

test('each request fetches the fixed official URL without user data and sees policy changes',async()=>{
 let calls=0;
 const fetcher:typeof fetch=async(url,options)=>{
  calls++;assert.equal(String(url),APPLE_GUIDELINES_URL);
  assert.equal(options?.cache,'no-store');assert.equal(options?.redirect,'error');
  assert.equal(options?.body,undefined);assert.deepEqual(options?.headers,{Accept:'text/html'});
  assert.ok(options?.signal);
  return htmlResponse(fixture(calls===1?'October 16, 2026':'October 28, 2026'));
 };
 const first=await currentAppleGuidelines(undefined,fetcher);
 const next=await currentAppleGuidelines(undefined,fetcher);
 assert.equal(calls,2);assert.equal(first.check.status,'live');assert.equal(next.check.status,'live');
 assert.equal(next.check.sourceDate,'October 28, 2026');assert.notEqual(first.policy.hash,next.policy.hash);
});

test('offline, malformed, redirected and oversized sources produce explicit dated fallbacks, never current claims',async()=>{
 const fetchers:Array<typeof fetch>=[
  async()=>{throw new Error('network offline');},
  async()=>new Response('redirect',{status:302}),
  async()=>new Response('{}',{headers:{'content-type':'application/json'}}),
  async()=>htmlResponse('<html>Maintenance</html>'),
  async()=>htmlResponse('x'.repeat(1_000_001)),
 ];
 for(const fetcher of fetchers) {
  const result=await currentAppleGuidelines(undefined,fetcher);
  assert.equal(result.check.status,'fallback');assert.ok(result.check.fetchedAt);
  const context=appleGuidelinesContext(result.policy,result.check);
  assert.match(context,/LIVE CHECK FAILED/);assert.match(context,/provisional/);
  assert.match(context,/Do not silently treat this copy as current/);
 }
});

test('cancellation stops guideline retrieval rather than falling through to a paid model call',async()=>{
 const controller=new AbortController();controller.abort(new DOMException('Cancelled','AbortError'));
 await assert.rejects(()=>currentAppleGuidelines(controller.signal,async()=>{throw controller.signal.reason;}),/Cancelled/);
});

test('only validated policy provenance survives history, without document content or extra fields',()=>{
 const check={status:'live' as const,checkedAt:'2026-10-28T12:00:00.000Z',fetchedAt:'2026-10-28T12:00:00.000Z',sourceDate:'October 16, 2026'};
 const saved=savedMessages([{role:'assistant',content:'Check the disclosure.',applePolicy:{...check,apiKey:'never-save',sourceText:'private-data'}}]);
 assert.deepEqual(saved[0].applePolicy,check);assert.deepEqual(savedMessages(saved),saved);
 assert.ok(!JSON.stringify(saved).includes('never-save'));assert.ok(!JSON.stringify(saved).includes('private-data'));
 assert.equal(cleanApplePolicyCheck({...check,status:'guaranteed'}),undefined);
 assert.equal(cleanApplePolicyCheck({...check,fetchedAt:'invalid'}),undefined);
});

test('App Review is pinned under Adapty and discoverable without polluting unrelated filters',()=>{
 assert.deepEqual(PERSONA_ROSTER.slice(0,2).map(p=>p.slug),['apple-reviewer','pieter-levels']);
 assert.equal(getFounder('apple-reviewer')!.mrr,null);
 const list=PERSONA_ROSTER.map(discoveryPersona);
 assert.deepEqual(filterPersonas(list,{...DEFAULT_PERSONA_FILTERS,topic:'app-review'}).map(p=>p.slug),['apple-reviewer']);
 assert.ok(!filterPersonas(list,{...DEFAULT_PERSONA_FILTERS,topic:'creators'}).some(p=>p.slug==='apple-reviewer'));
});

test('all personas receive shared rules and provenance; Apple reviewer remains independent',async()=>{
 const original=globalThis.fetch;let providerPayload='';let appleCalls=0;
 globalThis.fetch=mockAuditFetch(async(url,init)=>{
  if(String(url)===APPLE_GUIDELINES_URL){appleCalls++;return htmlResponse();}
  if (!isClaimAuditRequest(init?.body)) providerPayload=String(init?.body);
  return new Response('data: {"choices":[{"delta":{"content":"Check the relevant rule."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 });
 try {
  for(const persona of PERSONA_ROSTER) {
   const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'fake-test-key'},body:JSON.stringify({provider:'deepseek',model:'deepseek-v4-pro',slug:persona.slug,mode:'roast',messages:[{role:'user',content:'Can I hide paid features from App Review?'}]})}));
   assert.equal(response.status,200);
   const events=(await response.text()).trim().split('\n').map(line=>JSON.parse(line));
   assert.equal(events[0].type,'apple-policy');assert.equal(events[0].check.status,'live');
   assert.ok(providerPayload.includes('APPLE APP REVIEW — SHARED POLICY CONTEXT'),persona.slug);
   assert.ok(providerPayload.includes('constraints take precedence'),persona.slug);
   assert.ok(providerPayload.includes('3.1.1(a)') && providerPayload.includes('2.3.1') && providerPayload.includes('5.6'),persona.slug);
   assert.ok(providerPayload.includes(persona.name));assert.ok(providerPayload.includes('Current conversation mode: Roast'));
   if(persona.slug==='apple-reviewer') assert.ok(providerPayload.includes('not affiliated with Apple'));
   assert.equal(providerPayload.includes('SHARED PAYWALL BACKGROUND'),false, 'Hiding features is a review-policy question, not a report benchmark query');
   if(persona.slug!=='adapty') {
    assert.ok(providerPayload.includes('documented expertise and approach lead recommendations'));
    assert.ok(providerPayload.includes('Do not mention or link the Adapty paywall report'));
   }
  }
  assert.equal(appleCalls,PERSONA_ROSTER.length);
  globalThis.fetch=mockAuditFetch(async(url,init)=>{
   if(String(url)===APPLE_GUIDELINES_URL)throw new Error('offline');
   if (!isClaimAuditRequest(init?.body)) providerPayload=String(init?.body);return new Response('data: {"choices":[{"delta":{"content":"This is provisional."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
  });
  const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'fake-test-key'},body:JSON.stringify({provider:'deepseek',model:'deepseek-v4-pro',slug:'apple-reviewer',mode:'normal',messages:[{role:'user',content:'Review this idea.'}]})}));
  assert.equal(response.status,200);assert.match(await response.text(),/"status":"fallback"/);assert.match(providerPayload,/LIVE CHECK FAILED/);
 } finally {globalThis.fetch=original;}
});
