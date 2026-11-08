import assert from 'node:assert/strict';
import test from 'node:test';
import { Readable } from 'node:stream';
import { EventEmitter } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createCompanion, generate, localDeepSeek } from '../public/downloads/sauce-connect.mjs';

const origin = 'https://gimmethesauce.com';
function post(server, path, data, options = {}) {
  const req = Readable.from([Buffer.from(JSON.stringify(data))]);
  Object.assign(req, { method: 'POST', url: path, headers: { host: '127.0.0.1:48765', origin, 'content-type': 'application/json', ...options } });
  return new Promise(resolve => {
    const res = Object.assign(new EventEmitter(), {
      setHeader() {}, writeHead(code) { this.code = code; }, end(value) { resolve({ status: this.code, ...JSON.parse(value) }); },
    });
    server.emit('request', req, res);
  });
}
test('paired computer rejects cross-origin, rebound hosts, stale grants and a provider switch', async () => {
  const calls = [];
  const server = createCompanion({ approve: async () => true, inspect: async provider => ({ provider, model: 'test agent' }), reply: async (_, prompt) => { calls.push(prompt); return calls.length === 1 ? 'draft' : 'reviewed answer'; } });
  assert.equal((await post(server, '/pair', {}, { origin:'https://elsewhere.example' })).status,403);
  assert.equal((await post(server, '/pair', {}, { host:'elsewhere.example' })).status,403);
  const args = { provider:'openai', prompt:'Mentor brief', question:'How should I price?' };
  assert.equal((await post(server, '/reply', args)).status,401);
  const grant = await post(server, '/pair', args);
  const headers = { authorization:'Bearer ' + grant.token };
  assert.equal(grant.token.length,64);
  assert.equal((await post(server,'/reply',{ ...args, provider:'grok' },headers)).status,400);
  assert.equal((await post(server,'/reply',args,headers)).text,'reviewed answer');
  assert.equal(calls.length,2); assert.match(calls[1],/draft/);
  const next = await post(server,'/pair',{ provider:'grok' });
  assert.equal((await post(server,'/reply',args,headers)).status,401);
  const active = { authorization:'Bearer ' + next.token };
  assert.equal((await post(server,'/disconnect',{},active)).status,200);
  assert.equal((await post(server,'/reply',{...args,provider:'grok'},active)).status,401);
});
test('Claude approval belongs to the local user and declining a turn starts no subprocess', async () => {
  let approvals = 0, calls = 0;
  const server = createCompanion({ approve: async () => ++approvals === 1, inspect: async provider => ({ provider, model:'Claude Code' }), reply: async () => { calls++; return 'no'; } });
  const grant = await post(server,'/pair',{provider:'anthropic'});
  assert.equal((await post(server,'/reply',{provider:'anthropic',prompt:'test',question:'question'},{authorization:'Bearer ' + grant.token})).status,403);
  assert.equal(calls,0);
});
test('Gemini streams a user event to a tool-free Gemini agent and reads its terminal result', async () => {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-agent-'));
  try {
    const binary = join(dir,'agy');
    await writeFile(binary, `#!/usr/bin/env node
const fs = require('node:fs');
const message = JSON.parse(fs.readFileSync(0,'utf8'));
const agent = fs.readFileSync('.agents/agents/sauce-mentor.md','utf8');
if (!process.argv.includes('--sandbox') || !agent.includes('tools: []') || !agent.includes('model: flash')) process.exit(2);
console.log(JSON.stringify({event:'result',result:{status:'SUCCESS',response:message.message.content}}));
`,{mode:0o700});
    assert.equal(await generate({ provider:'gemini', binary },'private test prompt',AbortSignal.timeout(5000)), 'private test prompt');
  } finally { await rm(dir,{recursive:true,force:true}); }
});
test('Grok authenticates with its cached account, declines tools and collects only assistant text', async () => {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-agent-'));
  try {
    const binary = join(dir,'grok');
    await writeFile(binary, `#!/usr/bin/env node
const lines=require('node:readline').createInterface({input:process.stdin});
const send=v=>console.log(JSON.stringify({jsonrpc:'2.0',...v}));
let auth=false, pending;
lines.on('line',line=>{
 const m=JSON.parse(line);
 if(m.method==='initialize') send({id:m.id,result:{authMethods:[{id:'cached_token'}]}});
 if(m.method==='authenticate'){auth=m.params.methodId==='cached_token';send({id:m.id,result:{}});}
 if(m.method==='session/new'){if(!auth)process.exit(1);send({id:m.id,result:{sessionId:'s'}});}
 if(m.method==='session/prompt'){pending=m.id;send({id:99,method:'session/request_permission',params:{}});}
 if(m.id===99){if(m.result.outcome.outcome!=='cancelled')process.exit(2);send({method:'session/update',params:{sessionId:'s',update:{sessionUpdate:'agent_message_chunk',content:{type:'text',text:'agent answer'}}}});send({id:pending,result:{stopReason:'end_turn'}});}
});
`,{mode:0o700});
    assert.equal(await generate({provider:'grok',binary},'private test prompt',AbortSignal.timeout(5000)),'agent answer');
  } finally { await rm(dir,{recursive:true,force:true}); }
});
test('Ollama chooses installed local DeepSeek weights and uses the Ollama chat protocol', async t => {
  t.mock.method(globalThis,'fetch',async (url, init) => {
    if (String(url).endsWith('/api/tags')) return Response.json({models:[{name:'deepseek-v3:cloud'},{name:'unrelated'},{name:'deepseek-r1:8b'}]});
    if (String(url).endsWith('/api/show')) return Response.json({capabilities:['completion']});
    assert.equal(String(url),'http://127.0.0.1:11434/api/chat');
    assert.equal(JSON.parse(init.body).model,'deepseek-r1:8b');
    return Response.json({done:true,done_reason:'stop',message:{content:'local answer'}});
  });
  const signal=AbortSignal.timeout(1000);
  const model=await localDeepSeek(signal);
  assert.equal(await generate({provider:'deepseek',model},'hi',signal),'local answer');
});

test('Codex verifies the ChatGPT login and sends mentor prompts over stdin in an ephemeral, read-only session', async () => {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-agent-'));
  try {
    const binary = join(dir,'codex');
    await writeFile(binary, `#!/usr/bin/env node
const fs=require('node:fs');
if(process.argv.includes('login')) {console.error('Logged in using ChatGPT');process.exit(0);}
if(!['--ignore-user-config','--ephemeral','read-only','-'].every(flag=>process.argv.includes(flag)))process.exit(1);
console.log(fs.readFileSync(0,'utf8'));
`,{mode:0o700});
    assert.equal(await generate({provider:'openai',binary},'private test prompt',AbortSignal.timeout(5000)),'private test prompt');
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('on a network-enabled runner a paired browser can receive a reviewed reply over real loopback HTTP', {skip: !process.env.CI && 'CI runs the real socket check'}, async () => {
  const server = createCompanion({port:48765, approve:async()=>true, inspect:async provider=>({provider,model:'fixture'}), reply:async()=> 'mentor answer'});
  await new Promise((ok, fail) => {server.once('error',fail);server.listen(48765,'127.0.0.1',ok);});
  try {
    const post = (path, data, token) => fetch('http://127.0.0.1:48765'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});
    const pair=await post('/pair',{provider:'grok'});
    assert.equal(pair.headers.get('access-control-allow-origin'),origin);
    const {token}=await pair.json();
    const result=await post('/reply',{provider:'grok',question:'question',prompt:'brief'},token);
    assert.equal((await result.json()).text,'mentor answer');
  } finally {server.closeAllConnections();await new Promise(ok=>server.close(ok));}
});

