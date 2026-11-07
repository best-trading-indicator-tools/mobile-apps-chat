import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { paywallReference, PAYWALL_REFERENCE_PRIORITY } from '../src/lib/paywall-reference';
import { getFounder } from '../src/lib/founders';
import { PERSONAS } from '../src/data/personas.generated';
import { MODES } from '../src/lib/modes';
import { POST } from '../src/app/api/chat/route';

test('shared background preserves canonical chapters and all tables without the roaster workflow or pitch',()=>{
 assert.equal(paywallReference(getFounder('adapty')!), '');
 const reference=paywallReference(getFounder('julia-pintar')!);
 const data=JSON.parse(reference.split('<paywall_reference_data>\n')[1].split('\n</paywall_reference_data>')[0]) as string;
 const skill=PERSONAS.adapty;
 assert.equal(data,[skill.slice(skill.indexOf('## Methodology'),skill.indexOf('## Foreword')).trim(),skill.slice(skill.indexOf('## Where users drop')).trim()].join('\n\n'));
 for(const heading of ['## Methodology','## Where users drop','## Chapter 1.','## Chapter 2.','## Chapter 3.','## Chapter 4.','## Chapter 5.','## Data appendix','### A.','### L.']) assert.ok(data.includes(heading),heading);
 for(const instruction of ['## How to answer','### Product mentions','Step 5. How to run it in Adapty','## Foreword']) assert.ok(!data.includes(instruction),instruction);
 for(const guard of ['ONLY if','Otherwise ignore it completely','Julia Pintar','Never imply the persona collected these data','not conversion lifts','not Android or web benchmarks','dated dataset, not a live feed']) assert.ok(reference.includes(guard),guard);
 assert.ok(reference.includes(PAYWALL_REFERENCE_PRIORITY));
 assert.match(reference, /offer to invite the relevant Adapty AI expert/);
 assert.ok(!reference.includes('Do not recommend buying a tool or switching to the roaster'));
 assert.ok(!reference.includes('When using these findings, cite'));
});

test('text follow-ups preserve persona priority, quiet background and Apple constraints in every mode',async()=>{
 const original=globalThis.fetch;let body: {messages:Array<{role:string;content:string}>};
 globalThis.fetch=mockAuditFetch(async(url,init)=>{
  if(String(url).startsWith('https://developer.apple.com/')) throw new Error('use the checked fallback in this isolated test');
  const incoming=JSON.parse(String(init?.body));
  if (!incoming.messages.some((m: {role:string;content:string}) => m.role==='system' && m.content.startsWith('You are the evidence editor'))) body=incoming;
  return new Response('data: {"choices":[{"delta":{"content":"Test one change and measure revenue."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 });
 try {
  for(const slug of ['jake-mor','julia-pintar','apple-reviewer','adapty']) for(const mode of MODES) {
   const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'fake-test-key'},body:JSON.stringify({provider:'deepseek',model:'deepseek-v4-pro',slug,mode:mode.id,messages:[{role:'user',content:'Should my iOS app start with a monthly or annual offer?'},{role:'assistant',content:'Keep the offer simple and measure the outcome.'},{role:'user',content:'What if a benchmark favors a different plan than your approach?'}]})}));
   assert.equal(response.status,200);await response.text();
   const rawSystem=body!.messages.filter(message=>message.role==='system').map(message=>message.content).join('\n');
   // Review keeps this material quoted; inspect the preserved reference, not JSON escaping.
   const quoted=rawSystem.match(/<mentor_reference>\n([\s\S]*?)\n<\/mentor_reference>/)?.[1];
   const reference=quoted ? JSON.parse(quoted) : null;
   const system=reference ? [reference.persona,reference.mode,reference.context].join('\n') : rawSystem;
   assert.ok(system.includes(getFounder(slug)!.name));
   assert.ok(system.includes(`Current conversation mode: ${mode.label}`));
   assert.ok(system.includes('Apple guideline constraints take precedence'));
   if(slug==='adapty') {
    assert.ok(system.includes('Cite [Adapty, State of Paywalls 2026]'));
    assert.ok(system.includes('=== STATE OF PAYWALLS 2026 SKILL ==='));
    assert.ok(!system.includes(PAYWALL_REFERENCE_PRIORITY));
   } else {
    assert.ok(system.includes(PAYWALL_REFERENCE_PRIORITY));
    assert.equal(system.split('<paywall_reference_data>').length-1,1,'one shared data copy');
    assert.ok(system.indexOf('SHARED PAYWALL BACKGROUND')<system.indexOf('APPLE APP REVIEW — SHARED POLICY CONTEXT'));
    assert.ok(!system.includes('Cite [Adapty, State of Paywalls 2026]'));
    assert.ok(!system.includes('You are the Adapty Paywall Roaster'));
    assert.ok(system.includes('Do not name, link or cite the secondary Adapty State of Paywalls report'));
    assert.ok(system.includes('Persona priority does not permit misstating facts'));
   }
  }
 } finally {globalThis.fetch=original;}
});
