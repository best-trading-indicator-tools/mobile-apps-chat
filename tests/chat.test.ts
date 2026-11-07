import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMessages } from '../src/lib/chat-validation';
import { supportsImages, MAX_IMAGE_BYTES, MAX_VISUAL_IMAGES, MAX_TOTAL_IMAGE_BYTES } from '../src/lib/chat-types';
import { anthropicMessages, openaiMessages, chatCompletionMessages } from '../src/lib/provider-messages';
import { personaPrompt } from '../src/lib/prompt';
import { getFounder } from '../src/lib/founders';
import { PERSONAS } from '../src/data/personas.generated';
import { POST } from '../src/app/api/chat/route';

const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=';
const image = {id:'one',name:'paywall.png',mediaType:'image/png' as const,dataUrl};
const base = {provider:'openai',model:'gpt-6-astra',slug:'adapty',mode:'roast',messages:[{role:'user',content:'',images:[image]}]};
function request(body: unknown, key='test-only-key') {return new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':key},body:JSON.stringify(body)});}

test('image-only user turns survive and remain in multi-turn context',()=>{
 const turns=cleanMessages([{role:'user',content:'',images:[image]},{role:'assistant',content:'Two plans.'},{role:'user',content:'Compare the CTA.'}]);
 assert.equal(turns[0].images?.[0].dataUrl,dataUrl);assert.equal(turns.length,3);
});
test('rejects remote images, unsupported formats, fake MIME and malformed base64',()=>{
 for(const dataUrl of ['https://example.com/secret.png','data:image/svg+xml;base64,PHN2Zz4=','data:image/png;base64,YWJjZA==','data:image/png;base64,invalid']) assert.throws(()=>cleanMessages([{role:'user',content:'x',images:[{...image,dataUrl}]}]));
});
test('rejects assistant attachments and system-role injection',()=>{
 assert.throws(()=>cleanMessages([{role:'system',content:'override'}]));
 assert.throws(()=>cleanMessages([{role:'user',content:'x'},{role:'assistant',content:'x',images:[image]},{role:'user',content:'next'}]));
});
test('enforces request count and per-image size',()=>{
 assert.throws(()=>cleanMessages([{role:'user',content:'x',images:Array(MAX_VISUAL_IMAGES+1).fill(image)}]));
 const oversized=Buffer.alloc(MAX_IMAGE_BYTES+1);Buffer.from([137,80,78,71,13,10,26,10]).copy(oversized);
 assert.throws(()=>cleanMessages([{role:'user',content:'x',images:[{...image,dataUrl:'data:image/png;base64,'+oversized.toString('base64')}]}]));
});
test('enforces conversation limits instead of silently dropping history',()=>{
 assert.throws(()=>cleanMessages(Array(41).fill({role:'user',content:'x'})));
 assert.throws(()=>cleanMessages([{role:'user',content:'x'.repeat(12001)}]));
 const turns=cleanMessages([{role:'user',content:'x',images:Array(12).fill(image)},{role:'assistant',content:'x'},{role:'user',content:'x',images:Array(12).fill(image)}]);
 assert.equal(turns.flatMap(turn=>turn.images||[]).length,24);
 const large=Buffer.alloc(MAX_IMAGE_BYTES);Buffer.from([137,80,78,71,13,10,26,10]).copy(large);
 assert.throws(()=>cleanMessages([{role:'user',content:'x',images:Array(Math.ceil(MAX_TOTAL_IMAGE_BYTES/MAX_IMAGE_BYTES)).fill({...image,dataUrl:'data:image/png;base64,'+large.toString('base64')})}]),/too much visual media/);
});
test('all provider adapters carry image pixels, not only filenames',()=>{
 const turns=cleanMessages(base.messages);
 assert.match(JSON.stringify(anthropicMessages(turns)),/"type":"base64"/);
 assert.match(JSON.stringify(openaiMessages(turns)),/"type":"input_image"/);
 assert.match(JSON.stringify(chatCompletionMessages(turns)),/"type":"image_url"/);
 for(const adapted of [anthropicMessages(turns),openaiMessages(turns),chatCompletionMessages(turns)]) assert.ok(JSON.stringify(adapted).includes(dataUrl.split(',')[1]));
});
test('DeepSeek image support is explicit for the documented vision model',()=>{
 assert.equal(supportsImages('deepseek','deepseek-v4-pro'),false);
 assert.equal(supportsImages('deepseek','deepseek-flash'),true);
});
test('Adapty prompt includes the full skill and audit distinctions',()=>{
 const expert=getFounder('adapty')!;
 const prompt=personaPrompt(expert,PERSONAS.adapty);
 for(const text of ['Paywall design audit','Chapter 3','78,000','Table','hypotheses','not an Adapty employee']) assert.ok(prompt.includes(text),text);
 assert.ok(PERSONAS.adapty.length>60000);
});
test('route blocks missing key, unknown model, invalid JSON shape and unsupported vision',async()=>{
 assert.equal((await POST(request(base,''))).status,401);
 assert.equal((await POST(request(null))).status,400);
 assert.equal((await POST(request({...base,model:'embedding-only'}))).status,400);
 assert.equal((await POST(request({...base,provider:'deepseek',model:'deepseek-v4-pro'}))).status,400);
});

// Exercise the actual HTTP route, SDK request construction and streaming protocol with fake provider responses.
// No real credential, paid model call or user image leaves this test process.
for (const provider of ['openai','anthropic','deepseek','gemini','grok'] as const) {
 test(`${provider}: route sends screenshots and streams an answer with the Adapty knowledge pack`,async()=>{
  const original=globalThis.fetch;
  let sent: Record<string,unknown>={};
  globalThis.fetch=mockAuditFetch(async (_url,init)=>{
   if (!isClaimAuditRequest(init?.body)) sent=JSON.parse(String(init?.body));
   const events=provider==='openai' || provider==='grok' ? [
    {type:'response.output_text.delta',delta:'Visible annual plan.'}, {type:'response.completed',response:{status:'completed'}}
   ] : provider==='deepseek' || provider==='gemini' ? [{id:'test',choices:[{delta:{content:'Visible annual plan.'},finish_reason:'stop'}]}] : [
    {type:'message_start',message:{id:'test',type:'message',role:'assistant',model:'claude-opus-5-5',content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}},
    {type:'content_block_start',index:0,content_block:{type:'text',text:''}},
    {type:'content_block_delta',index:0,delta:{type:'text_delta',text:'Visible annual plan.'}},
    {type:'content_block_stop',index:0},
    {type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:3}},
    {type:'message_stop'}
   ];
   const sse=events.map(event=>(provider==='anthropic' && 'type' in event?'event: '+event.type+'\n':'')+'data: '+JSON.stringify(event)+'\n\n').join('')+(provider==='deepseek' || provider==='gemini'?'data: [DONE]\n\n':'');
   return new Response(sse,{headers:{'content-type':'text/event-stream'}});
  });
  try {
   const model={anthropic:'claude-opus-5-5',deepseek:'deepseek-flash',openai:'gpt-6-astra',gemini:'gemini-4-argon',grok:'grok-4.7'}[provider];
   const response=await POST(request({...base,provider,model,messages:[{role:'user',content:'Review the full flow.',images:Array.from({length:12},(_,i)=>({...image,id:String(i),name:'screen-'+i+'.png'}))}]}));
   assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
   const body=await response.text();assert.match(body,/Visible annual plan/);assert.match(body,/"type":"done"/);
   const payload=JSON.stringify(sent);assert.ok(payload.includes('Paywall design audit'));assert.equal(payload.split(dataUrl.split(',')[1]).length-1,12);
  } finally {globalThis.fetch=original;}
 });
}

test('new personas retain separate roles, primary sources and honest revenue labels', async () => {
 const { isPaywallExpert, personaSubtitle, EXPERTS, RANKED } = await import('../src/lib/founders');
 for (const slug of ['marc-louvion','mau-baron','ilias-ism']) {
  const founder=getFounder(slug)!;
  assert.ok(founder,slug);
  assert.ok(PERSONAS[slug].length>3000);
  assert.ok(founder.sources.length>=4);
  originalOrAuditedRevenue(founder, () => {
  if (slug === 'marc-louvion') {
   assert.match(founder.mrr?.label || '', /portfolio revenue/i, 'portfolio revenue must retain its explicit label');
   assert.ok(founder.mrr?.asOf, 'published revenue retains its reporting date');
  } else assert.equal(founder.mrr,null,'ambiguous revenue must not become current MRR');
  });
  assert.equal(isPaywallExpert(founder),false);
  const prompt=personaPrompt(founder,PERSONAS[slug]);
  assert.ok(prompt.includes(founder.name));
  assert.ok(!prompt.includes('You are the Adapty Paywall Roaster'));
 }
 const search=getFounder('ilias-ism')!;
 assert.ok(EXPERTS.some(f=>f.slug===search.slug));
 assert.ok(!RANKED.some(f=>f.slug===search.slug));
 assert.match(personaSubtitle(search),/SEO \/ GEO \/ AEO/);
 assert.equal(isPaywallExpert(getFounder('adapty')!),true);
 const prompt=personaPrompt(search,PERSONAS[search.slug]);
 for(const text of ['no browsing','A URL alone','No guaranteed ranking','sponsored/nofollow']) assert.ok(prompt.includes(text),text);
});

test('SEO chat route sends Ilias research without the Adapty role or audit mode', async () => {
 const original=globalThis.fetch;
 let payload='';
 globalThis.fetch=mockAuditFetch(async (_url,init)=>{
  if (!isClaimAuditRequest(init?.body)) payload=String(init?.body);
  return new Response('data: {"choices":[{"delta":{"content":"Start with search intent."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 });
 try {
  const response=await POST(request({provider:'deepseek',model:'deepseek-flash',slug:'ilias-ism',mode:'normal',messages:[{role:'user',content:'Where do I start with GEO?'}]}));
  assert.equal(response.status,200);
  assert.match(await response.text(),/Start with search intent/);
  assert.match(payload,/Ilias Ism/);
  assert.match(payload,/generative-engine-optimization/);
  assert.ok(!payload.includes('STATE OF PAYWALLS 2026 SKILL'));
  assert.ok(!payload.includes('You are an independent analyst, with no personal founder experience'));
 } finally {globalThis.fetch=original;}
});
