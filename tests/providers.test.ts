import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as modelsRoute } from '../src/app/api/models/route';
import { POST as chatRoute } from '../src/app/api/chat/route';
import { supportsImages } from '../src/lib/chat-types';
import { streamChat } from '../src/lib/providers';

const key='synthetic-test-key';
const image={id:'one',name:'screen.png',mediaType:'image/png',dataUrl:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII='};
const headers={'content-type':'application/json','x-sauce-key':key};
function request(provider:string){return new Request('http://localhost/api/models',{method:'POST',headers,body:JSON.stringify({provider})});}

for(const provider of ['gemini','grok'] as const){
 test(`${provider}: model discovery targets the right host, authenticates, ranks and excludes non-chat models`,async()=>{
  const original=globalThis.fetch;
  let target='',auth='';
  globalThis.fetch=mockAuditFetch(async(url,init)=>{
   target=String(url);auth=new Headers(init?.headers).get('authorization')??'';
   const ids=provider==='gemini'?['models/gemini-3.8-flash','gemini-embedding-001','gemini-4-argon','gemini-3.8-flash-tts','gemini-nano-banana-2.1']:['grok-imagine-image','grok-4.7','grok-voice'];
   return Response.json({object:'list',data:ids.map(id=>({id,object:'model',created:0,owned_by:provider}))});
  });
  try {
   const res=await modelsRoute(request(provider));
   assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
   assert.deepEqual((await res.json()).models,provider==='gemini'?['gemini-4-argon','gemini-3.8-flash']:['grok-4.7']);
   assert.equal(target,provider==='gemini'?'https://generativelanguage.googleapis.com/v1beta/openai/models':'https://api.x.ai/v1/models');
   assert.equal(auth,`Bearer ${key}`);assert.ok(!target.includes(key));
  } finally {globalThis.fetch=original;}
 });

 test(`${provider}: screenshot follow-ups preserve context, route to the provider and ignore reasoning-only deltas`,async()=>{
  const original=globalThis.fetch;
  let target='',auth='',sent:Record<string,unknown>={};
  globalThis.fetch=mockAuditFetch(async(url,init)=>{
   target=String(url);auth=new Headers(init?.headers).get('authorization')??'';if(!sent.model) sent=JSON.parse(String(init?.body));
   const events=provider==='gemini'?[
    {choices:[{delta:{reasoning_content:'private reasoning'}}]},
    {choices:[{delta:{content:'The CTA is visible.'},finish_reason:'stop'}]},
   ]:[
    {type:'response.reasoning_summary_text.delta',delta:'private reasoning'},
    {type:'response.output_text.delta',delta:'The CTA is visible.'},
    {type:'response.completed',response:{status:'completed'}},
   ];
   return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join('')+'data: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
  });
  try {
   const model=provider==='gemini'?'gemini-4-argon':'grok-4.7';
   const body={provider,model,slug:'ilias-ism',mode:'normal',messages:[{role:'user',content:'',images:[image]},{role:'assistant',content:'One call to action.'},{role:'user',content:'What should I test?'}]};
   const res=await chatRoute(new Request('http://localhost/api/chat',{method:'POST',headers,body:JSON.stringify(body)}));
   assert.equal(res.status,200);
   const answer=await res.text();assert.match(answer,/The CTA is visible/);assert.ok(!answer.includes('private reasoning'));
   assert.equal(target,provider==='gemini'?'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions':'https://api.x.ai/v1/responses');
   assert.equal(auth,`Bearer ${key}`);
   const payload=JSON.stringify(sent);
   for(const text of ['Ilias Ism','One call to action.','What should I test?',image.dataUrl]) assert.ok(payload.includes(text),text);
   assert.ok(!payload.includes(key));
   assert.equal(sent.stream,true);
   if(provider==='grok') {assert.equal(sent.store,false);assert.equal((sent.input as {role:string}[])[0].role,'system');}
  } finally {globalThis.fetch=original;}
 });

 test(`${provider}: invalid API keys produce a safe actionable error`,async()=>{
  const original=globalThis.fetch;
  const variants=provider==='gemini' ? [
   {status:400,error:{code:400,message:'Please pass a valid API key',status:'INVALID_ARGUMENT'}},
   {status:400,error:{message:`Bad key ${key}`,details:[{reason:'API_KEY_INVALID'}]}},
   {status:401,error:{message:`Bad key ${key}`}},
  ] : [
   {status:400,error:`Incorrect API key provided. ${key}`},
   {status:401,error:{message:`Bad key ${key}`}},
  ];
  try {
   for(const variant of variants){
    globalThis.fetch=mockAuditFetch(async()=>Response.json({error:variant.error},{status:variant.status}));
    const res=await modelsRoute(request(provider));
    assert.equal(res.status,401);
    const body=await res.text();assert.match(body,/API key was rejected/);assert.ok(!body.includes(key));
   }
  } finally {globalThis.fetch=original;}
 });

 test(`${provider}: cancelling a generation propagates to the provider request`,async()=>{
  const original=globalThis.fetch;
  let receivedSignal:AbortSignal|null|undefined;
  globalThis.fetch=mockAuditFetch(async(_url,init)=>{
   receivedSignal=init?.signal;
   if(init?.signal?.aborted) throw new DOMException('Aborted','AbortError');
   return new Promise((_resolve,reject)=>init?.signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
  });
  try {
   const abort=new AbortController();
   const stream=streamChat(provider,{apiKey:key,model:provider==='gemini'?'gemini-4-argon':'grok-4.7',persona:'Persona',mode:'Normal',effort:'low',messages:[{role:'user',content:'Hello'}],signal:abort.signal});
   const result=stream.next();
   await new Promise(resolve=>setImmediate(resolve));
   abort.abort();await assert.rejects(result);
   assert.equal(receivedSignal?.aborted,true);
  } finally {globalThis.fetch=original;}
 });
}

test('image support and the server allowlist reject unknown providers and generation models',async()=>{
 for(const [provider,model] of [['gemini','gemini-4-argon'],['grok','grok-4.7']]) assert.equal(supportsImages(provider,model),true);
 for(const [provider,model] of [['unknown','gpt-6-astra'],['grok','grok-imagine-image'],['gemini','gemini-nano-banana-2.1']]) {
  assert.equal(supportsImages(provider,model),false);
  const res=await chatRoute(new Request('http://localhost/api/chat',{method:'POST',headers,body:JSON.stringify({provider,model,slug:'ilias-ism',messages:[{role:'user',content:'hi'}]})}));
  assert.equal(res.status,400);
 }
});
