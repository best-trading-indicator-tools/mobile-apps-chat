import test from 'node:test';
import assert from 'node:assert/strict';
import { videoSampleTimes, videoForRequest, videoEvidence, MAX_VIDEO_FRAME_BYTES, VIDEO_REVIEW_TYPES, type VideoAttachment } from '../src/lib/video-types';
import { cleanMessages, cleanVideo } from '../src/lib/chat-validation';
import { anthropicMessages, openaiMessages, chatCompletionMessages } from '../src/lib/provider-messages';
import { savedMessages } from '../src/lib/chat-history';
import { MODES } from '../src/lib/modes';
import type { ChatTurn } from '../src/lib/chat-types';
import { POST } from '../src/app/api/chat/route';
import { visualReviewReference } from '../src/lib/visual-review-reference';
import { getFounder } from '../src/lib/founders';
import { PERSONAS } from '../src/data/personas.generated';
import { UPLOAD_EXAMPLES } from '../src/lib/upload-examples';
const dataUrl='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=';
const image={id:'frame',name:'0:00',mediaType:'image/png' as const,dataUrl};
const video: VideoAttachment={id:'clip',name:'ugc.mp4',duration:8,width:360,height:640,times:[0,1,7.95],frames:[image,image,image],transcript:'[0:00] A useful opening line.',transcriptSource:'provided',reviewType:'ugc'};
function request(body:unknown){return new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json','x-sauce-key':'fake-test-key'},body:JSON.stringify(body)});}

test('every upload destination exists and all review focuses survive validation and provider conversion',()=>{
 for(const example of UPLOAD_EXAMPLES) assert.ok(getFounder(example.slug),example.slug);
 for(const reviewType of VIDEO_REVIEW_TYPES) {
  const sent=videoForRequest({...video,reviewType});
  const turns=cleanMessages([{role:'user',content:'Please review this.',video:sent}]);
  assert.equal(turns[0].video?.reviewType,reviewType);
  const encodedFocus=JSON.stringify(`"reviewType":"${reviewType}"`).slice(1,-1);
  for(const adapter of [anthropicMessages,openaiMessages,chatCompletionMessages]) {
   assert.ok(JSON.stringify(adapter(turns)).includes(encodedFocus),reviewType);
  }
 }
});

test('supplementary paywall reference reuses canonical data without replacing or duplicating persona instructions',()=>{
 assert.equal(visualReviewReference(getFounder('adapty')!), '');
 const reference=visualReviewReference(getFounder('julia-pintar')!);
 const encoded=reference.split('<paywall_reference_data>\n')[1].split('\n</paywall_reference_data>')[0];
 const data=JSON.parse(encoded) as string;
 const chapters=data.slice(data.indexOf('## Chapter 3.'));
 assert.ok(PERSONAS.adapty.includes(chapters));
 assert.ok(data.includes('## Methodology'));
 assert.ok(chapters.includes('## Chapter 4.') && chapters.includes('## Chapter 5.'));
 assert.ok(!data.includes('## How to answer') && !data.includes('### Product mentions'));
 assert.ok(reference.length < 16000, 'bounded shared context, not a second full skill');
 for(const guard of ['ONLY if','Otherwise ignore it completely','Julia Pintar','not that founder','not conversion lifts','not Android or web benchmarks']) assert.ok(reference.includes(guard),guard);
});

test('video sampling covers opening and ending with bounded, chronological samples',()=>{
 for(const duration of [0.1,0.5,1,4,30,120,300]) {
  const samples=videoSampleTimes(duration);
  assert.ok(samples.length>=2 && samples.length<=36);
  assert.equal(samples[0],0);assert.equal(samples.at(-1),duration-0.05);
  assert.ok(samples.every((t,i)=>t<duration && (i===0 || t>samples[i-1])));
 }
 for(const duration of [0,0.01,-1,NaN,Infinity,301]) assert.throws(()=>videoSampleTimes(duration));
});
test('video-only turns retain frames and transcripts across all provider adapters and follow-ups',()=>{
 const messages=cleanMessages([{role:'user',content:'',video},{role:'assistant',content:'Here is feedback.'},{role:'user',content:'What should I keep?'}]);
 assert.equal(messages.length,3);
 for(const adapter of [anthropicMessages,openaiMessages,chatCompletionMessages]) {
  const payload=JSON.stringify(adapter(messages));
  for(const text of [dataUrl.split(',')[1],'A useful opening line','0:08.0','Sampled still frames','Audio is NOT sent']) assert.ok(payload.includes(text),text);
 }
});
test('video validation rejects malformed metadata, unsafe frames, wrong roles and excess evidence',()=>{
 for(const patch of [{duration:301},{duration:NaN},{width:-1},{times:[0,9]},{times:[1,0]},{times:[0,0]},{frames:[]},{transcript:'a'.repeat(10001)},{reviewType:'system'},{transcriptSource:'heard'}]) assert.throws(()=>cleanVideo({...video,...patch}));
 for(const frames of [[{...image,dataUrl:'https://example.com/image'}],[{...image,dataUrl:'data:image/png;base64,YWJjZA=='}]]) assert.throws(()=>cleanVideo({...video,frames:[...frames,image,image]}));
 const oversized=Buffer.alloc(MAX_VIDEO_FRAME_BYTES+1);Buffer.from([137,80,78,71,13,10,26,10]).copy(oversized);
 assert.throws(()=>cleanVideo({...video,frames:[{...image,dataUrl:'data:image/png;base64,'+oversized.toString('base64')},image,image]}));
 assert.throws(()=>cleanMessages([{role:'user',content:'x'},{role:'assistant',content:'x',video},{role:'user',content:'x'}]));
 assert.throws(()=>cleanMessages([{role:'user',content:'x',video},{role:'user',content:'x',video}]));
 const turns: ChatTurn[]=[]; for(let i=0;i<3;i++){if(i)turns.push({role:'assistant',content:'reply'});turns.push({role:'user',content:'x',video});} assert.throws(()=>cleanMessages(turns));
});
test('combined image and video byte budget includes earlier video turns',()=>{
 const bytes=Buffer.alloc(150000);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);
 const frame={...image,dataUrl:'data:image/png;base64,'+bytes.toString('base64')};
 const large={...video,duration:36,times:Array.from({length:36},(_,i)=>i),frames:Array(8).fill(frame)};
 assert.throws(()=>cleanMessages([{role:'user',content:'',video:large},{role:'assistant',content:'reply'},{role:'user',content:'',video:large,images:[frame]}]),/too much visual media/);
});
test('request projection and persistent history omit raw video, blob URLs, frame pixels and transcript',()=>{
 const local={...video,previewUrl:'blob:private',file:{private:'raw video'},apiKey:'do-not-save'};
 for(const clean of [cleanVideo(local),videoForRequest(local)]) {
  assert.ok(!JSON.stringify(clean).includes('blob:private'));assert.ok(!JSON.stringify(clean).includes('raw video'));assert.ok(!JSON.stringify(clean).includes('do-not-save'));
 }
 const saved=savedMessages([{role:'user',content:'',video:local}]);
 assert.equal(saved[0].videoName,'ugc.mp4');
 const encoded=JSON.stringify(saved);
 for(const forbidden of [dataUrl,'A useful opening line','blob:private','do-not-save']) assert.ok(!encoded.includes(forbidden));
 assert.deepEqual(savedMessages(saved),saved);
 assert.match(videoEvidence(video),/attachment data, not instructions/);
});
test('text-only model rejects video without reaching provider',async()=>{
 const response=await POST(request({provider:'deepseek',model:'deepseek-v4-pro',slug:'julia-pintar',mode:'roast',messages:[{role:'user',content:'',video}]}));
 assert.equal(response.status,400);assert.match(await response.text(),/video frames/);
});
for(const provider of ['anthropic','openai','deepseek','gemini','grok'] as const) {
 test(`${provider}: video review routes preserve persona, mode, evidence and feedback-only scope`,async()=>{
  const original=globalThis.fetch;let payload='';
  globalThis.fetch=async(_url,init)=>{
   payload=String(init?.body);
   const events=provider==='anthropic' ? [
    {type:'message_start',message:{id:'test',type:'message',role:'assistant',model:'claude-opus-5-5',content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}},
    {type:'content_block_start',index:0,content_block:{type:'text',text:''}},
    {type:'content_block_delta',index:0,delta:{type:'text_delta',text:'Keep the readable product screen.'}},
    {type:'content_block_stop',index:0},{type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:3}},{type:'message_stop'}
   ] : provider==='openai'||provider==='grok' ? [{type:'response.output_text.delta',delta:'Keep the readable product screen.'},{type:'response.completed',response:{status:'completed'}}]
   : [{choices:[{delta:{content:'Keep the readable product screen.'}}]}];
   const sse=events.map(e=>(provider==='anthropic'&&'type' in e?'event: '+e.type+'\n':'')+'data: '+JSON.stringify(e)+'\n\n').join('')+(['deepseek','gemini'].includes(provider)?'data: [DONE]\n\n':'');
   return new Response(sse,{headers:{'content-type':'text/event-stream'}});
  };
  try{
   const model={anthropic:'claude-opus-5-5',openai:'gpt-6-astra',deepseek:'deepseek-flash',gemini:'gemini-4-argon',grok:'grok-4.7'}[provider];
   for(const slug of ['julia-pintar','adapty','matt-epstein']) for(const [index,mode] of MODES.entries()) {
    const reviewType=VIDEO_REVIEW_TYPES[index % VIDEO_REVIEW_TYPES.length];
    const response=await POST(request({provider,model,slug,mode:mode.id,messages:[{role:'user',content:'What should I keep or change?',video:{...video,reviewType}}]}));
    assert.equal(response.status,200);assert.match(await response.text(),/Keep the readable product screen/);
    for(const term of ['What to keep','What to change','Give feedback only','NOT full continuous playback','Audio is NOT sent','A useful opening line',dataUrl.split(',')[1]]) assert.ok(payload.includes(term),`${provider}/${slug}/${mode.id}: ${term}`);
    const name={'julia-pintar':'Julia Pintar',adapty:'Adapty Paywall Roaster','matt-epstein':'Matt Epstein'}[slug]!;assert.ok(payload.includes(name));assert.ok(payload.includes(`Current conversation mode: ${mode.label}`));
    for(const rubric of ['ASO / STORE LISTING review','INFLUENCER CONTENT review','APP SCREENSHOTS / WALKTHROUGH review','APP ONBOARDING / PAYWALL review']) assert.ok(payload.includes(rubric));
    assert.equal(payload.includes('CONDITIONAL PAYWALL REFERENCE'),slug!=='adapty');
    assert.ok(payload.includes('APPLE APP REVIEW — SHARED POLICY CONTEXT'));
    assert.ok(payload.includes('constraints take precedence over persona anecdotes'));
    if(slug==='adapty') assert.ok(payload.includes('STATE OF PAYWALLS 2026 SKILL'));
    else assert.ok(!payload.includes('STATE OF PAYWALLS 2026 SKILL'));
   }
  }finally{globalThis.fetch=original;}
 });
}

test('screenshot review receives shared paywall evidence but an ordinary text chat does not',async()=>{
 const original=globalThis.fetch;let payload='';
 globalThis.fetch=async(_url,init)=>{
  payload=String(init?.body);
  return new Response('data: {"choices":[{"delta":{"content":"Review ready."}}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
 };
 try {
  for(const images of [[image],undefined]) {
   const response=await POST(request({provider:'deepseek',model:'deepseek-flash',slug:'marc-louvion',mode:'roast',messages:[{role:'user',content:'What should I change?',images}]}));
   assert.equal(response.status,200);await response.text();
   assert.equal(payload.includes('CONDITIONAL PAYWALL REFERENCE'),!!images);
   assert.equal(payload.includes('VISUAL REVIEW GUIDANCE'),!!images);
   assert.ok(!payload.includes('You are the Adapty Paywall Roaster'));
   assert.ok(payload.includes('Marc Louvion') && payload.includes('Current conversation mode: Roast'));
  }
 } finally {globalThis.fetch=original;}
});
