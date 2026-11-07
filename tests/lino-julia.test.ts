import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getFounder, RANKED, EXPERTS, personaSubtitle } from '../src/lib/founders';
import { PERSONAS } from '../src/data/personas.generated';
import { personaPrompt } from '../src/lib/prompt';
import { POST } from '../src/app/api/chat/route';

test('Lino is a sourced founder and Julia is a distinct UGC specialist', () => {
 const lino=getFounder('lino-leighton')!;
 const julia=getFounder('julia-pintar')!;
 assert.ok(RANKED.some(f=>f.slug===lino.slug));
 assert.ok(EXPERTS.some(f=>f.slug===julia.slug));
 assert.ok(!RANKED.some(f=>f.slug===julia.slug));
 assert.equal(julia.specialty,'ugc');
 assert.match(personaSubtitle(julia),/UGC/);
 originalOrAuditedRevenue(julia, () => assert.equal(julia.mrr,null));
 originalOrAuditedRevenue(lino, () => {
 assert.equal(lino.mrr!.monthly,50_000);
 assert.equal(lino.mrr!.asOf,'October 27, 2026');
 assert.ok(!lino.mrr!.label.includes('MRR'));
 });
 for(const founder of [lino,julia]) {
  assert.ok(existsSync(new URL(`../public${founder.avatar}`,import.meta.url)));
  assert.equal(founder.starters.length,6);
  assert.ok(PERSONAS[founder.slug].length>3000);
  for(const source of founder.sources) assert.ok(PERSONAS[founder.slug].includes(source.url));
 }
 const prompt=personaPrompt(julia,PERSONAS[julia.slug]);
 for(const phrase of ['Your specialty is UGC','usage rights','no continuous video playback, audio listening, browsing','timestamped frames plus a speech transcript','Views alone','disclosed brand relationships','No guaranteed virality']) assert.ok(prompt.includes(phrase),phrase);
 assert.ok(!prompt.includes('Your specialty is SEO'));
 assert.ok(!prompt.includes('You are the Adapty Paywall Roaster'));
});

test('both chat routes stream their own research and Julia retains UGC instructions in Hype mode', async () => {
 const original=globalThis.fetch;
 let payload='';
 globalThis.fetch=mockAuditFetch(async (_url,init)=>{
  if (!isClaimAuditRequest(init?.body)) payload=String(init?.body);
  return new Response('data: {"choices":[{"delta":{"content":"Here is a proposed test."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 });
 try {
  for(const slug of ['lino-leighton','julia-pintar']) {
   const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'test-only-key'},body:JSON.stringify({provider:'deepseek',model:'deepseek-flash',slug,mode:'hype',messages:[{role:'user',content:'Help me plan a creator test.'}]})}));
   assert.equal(response.status,200,slug);
   assert.match(await response.text(),/"type":"done"/);
   assert.ok(payload.includes(`KNOWLEDGE PACK: ${getFounder(slug)!.name}`));
   assert.ok(!payload.includes('STATE OF PAYWALLS 2026 SKILL'));
   assert.equal(payload.includes('Your specialty is UGC'),slug==='julia-pintar');
  }
 } finally {globalThis.fetch=original;}
});
