import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FOUNDERS } from '../src/data/founders.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { getFounder, personaProfile, personaSubtitle, formatMonthlyRevenue } from '../src/lib/founders';
import { personaPrompt } from '../src/lib/prompt';
import { POST } from '../src/app/api/chat/route';

const slugs = ['hunter-isaacson','josh-mohrer','jesse-venticinque','guillem-ros','patrick-stuart-constant','anada-lakra','luke-martin-fuller','yves-benchimol','alex-vech'];

test('all nine additions have unique routes, local portraits and sourced knowledge', () => {
 assert.equal(new Set(FOUNDERS.map(f=>f.slug)).size,FOUNDERS.length);
 const manifest=JSON.parse(readFileSync(new URL('../content/research/founder-expansion-2026-10-28.json',import.meta.url),'utf8'));
 for(const slug of slugs) {
  const founder=getFounder(slug)!;
  assert.ok(founder,slug);
  assert.equal(founder.kind,'founder');
  assert.ok(existsSync(new URL(`../public${founder.avatar}`,import.meta.url)),slug);
  assert.ok(PERSONAS[slug].length>2000,slug);
  assert.equal(founder.starters.length,6);
  assert.ok(founder.sources.length>=4);
  assert.ok(manifest.founders.some((f:{slug:string})=>f.slug===slug));
  for(const source of founder.sources) assert.ok(PERSONAS[slug].includes(source.url));
 }
});

test('unverified X identities use real profile links without inventing handles', () => {
 for(const slug of ['patrick-stuart-constant','anada-lakra','luke-martin-fuller','yves-benchimol']) {
  const founder=getFounder(slug)!;
  assert.equal(founder.handle,undefined);
  assert.match(personaProfile(founder).url,/^https:\/\/www\.linkedin\.com\/in\//);
  assert.equal(personaProfile(founder).label,'LinkedIn profile');
  assert.equal(personaSubtitle(founder),'AI founder persona');
  assert.ok(!personaPrompt(founder,PERSONAS[slug]).includes('@undefined'));
 }
 assert.equal(personaProfile(getFounder('hunter-isaacson')!).url,'https://x.com/hunterjisaacson');
 assert.equal(personaProfile(getFounder('adapty')!).url,'https://adapty.io/state-of-paywalls/');
});

test('range, annualized, historical and unknown revenue retain their meaning', () => {
 originalOrAuditedRevenue(getFounder('josh-mohrer')!, () => {
 const wave=getFounder('josh-mohrer')!.mrr!;
 assert.equal(wave.monthly,6_000_000/12);
 assert.equal(wave.monthlyUpper,7_000_000/12);
 assert.equal(formatMonthlyRevenue(wave),'$500K–$583K');
 assert.match(wave.label,/ARR/);
 });
 originalOrAuditedRevenue(getFounder('patrick-stuart-constant')!, () => assert.match(getFounder('patrick-stuart-constant')!.mrr!.label,/annualized revenue/));
 originalOrAuditedRevenue(getFounder('jesse-venticinque')!, () => assert.equal(getFounder('jesse-venticinque')!.mrr!.asOf,'May 2023'));
 originalOrAuditedRevenue(getFounder('alex-vech')!, () => assert.match(getFounder('alex-vech')!.mrr!.label,/pre-exit/));
 for(const slug of ['hunter-isaacson','guillem-ros','yves-benchimol']) originalOrAuditedRevenue(getFounder(slug)!, () => assert.equal(getFounder(slug)!.mrr,null));
});

test('each new persona chat sends its own pack through the existing streaming route', async () => {
 const original=globalThis.fetch;
 let payload='';
 globalThis.fetch=mockAuditFetch(async (_url,init)=>{
  if (!isClaimAuditRequest(init?.body)) payload=String(init?.body);
  return new Response('data: {"choices":[{"delta":{"content":"A proposed product experiment."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 });
 try {
  for(const slug of slugs) {
   const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'test-only-key'},body:JSON.stringify({provider:'deepseek',model:'deepseek-flash',slug,mode:'hype',messages:[{role:'user',content:'What should I test first?'}]})}));
   assert.equal(response.status,200,slug);
   assert.match(await response.text(),/"type":"done"/);
   assert.ok(payload.includes(`KNOWLEDGE PACK: ${getFounder(slug)!.name}`),slug);
   assert.ok(!payload.includes('@undefined'));
   assert.ok(!payload.includes('STATE OF PAYWALLS 2026 SKILL'));
  }
 } finally {globalThis.fetch=original;}
});
