import assert from 'node:assert/strict';
import test from 'node:test';
import { Readable } from 'node:stream';
import { EventEmitter } from 'node:events';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { delimiter, join } from 'node:path';
import { tmpdir } from 'node:os';
import { createCompanion, generate, inspectAgent, localDeepSeek, signIn } from '../public/downloads/sauce-connect.mjs';

test('the terminal connector starts when launched through a symlink', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'sauce-bin-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const bin = join(dir, 'gimmethesauce-connect');
  await symlink(fileURLToPath(new URL('../public/downloads/sauce-connect.mjs', import.meta.url)), bin);
  const child = spawn(process.execPath, [bin], { stdio: ['pipe', 'pipe', 'pipe'] });
  t.after(() => child.kill('SIGKILL'));
  let output = '';
  const started = await new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), 10000);
    // Either message proves the CLI entry ran: ready, or another connector already holds the port.
    const check = chunk => { output += chunk; if (/Sauce Connect is ready|already running on port 48765/.test(output)) { clearTimeout(timer); resolve(true); } };
    child.stdout.on('data', check); child.stderr.on('data', check);
    child.on('exit', () => { clearTimeout(timer); resolve(/already running on port 48765/.test(output)); });
  });
  assert.ok(started, 'The connector did not start: ' + output);
});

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


const fixtureImage = {
  mediaType: 'image/png',
  dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=',
};
const pixels = fixtureImage.dataUrl.split(',')[1];

test('pairing advertises modalities and both passes receive validated images with the selected search setting', async () => {
  const capabilities = { images: true, web: true };
  const calls = [];
  const server = createCompanion({ approve: async () => true, inspect: async provider => ({ provider, model: 'fixture', capabilities }),
    reply: async (_agent, _prompt, _signal, options) => { calls.push(options); return 'review'; } });
  const grant = await post(server, '/pair', { provider: 'openai' });
  assert.deepEqual(grant.capabilities, capabilities);
  const header = { authorization: 'Bearer ' + grant.token };
  const base = { provider: 'openai', prompt: 'Mentor brief', question: 'What do you see?' };
  for (const webMode of ['auto','always','off']) {
    const {status} = await post(server, '/reply', { ...base, images: [fixtureImage,fixtureImage], webMode }, header);
    assert.equal(status, 200);
    for (const options of calls.slice(-2)) {
      assert.equal(options.webMode, webMode);
      assert.deepEqual(options.images, Array(2).fill({mime:'image/png',data:pixels}));
    }
  }
  for (const invalid of ['file:///etc/passwd','https://outside.example/test','data:image/png;base64,AAAA']) {
    assert.equal((await post(server,'/reply',{...base,images:[{...fixtureImage,dataUrl:invalid}]},header)).status,400);
  }
  assert.equal(calls.length,6);
});

test('Codex reads the actual ordered temporary images on both passes and enables only the selected web mode', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sauce-test-codex-'));
  try {
    const binary = join(dir,'codex');
    await writeFile(binary, `#!/usr/bin/env node
const fs=require('node:fs'), args=process.argv.slice(2);
if (args.includes('login')) {console.error('Logged in using ChatGPT'); process.exit(0);}
const paths=args.flatMap((arg,i)=>arg==='--image'?[args[i+1]]:[]);
if (paths.length!==2 || !args.includes('read-only') || !args.includes('features.shell_tool=false')) process.exit(1);
console.log(JSON.stringify({files:paths,pixels:paths.map(p=>fs.readFileSync(p,'base64')),web:args.find(v=>v.startsWith('web_search='))}));`,{mode:0o700});
    const agent = {provider:'openai', binary, capabilities:{images:true,web:true}};
    const {access} = await import('node:fs/promises');
    for (const webMode of ['auto','off']) {
      const result = JSON.parse(await generate(agent,'Question',AbortSignal.timeout(5000),{images:Array(2).fill({mime:'image/png',data:pixels}),webMode}));
      assert.deepEqual(result.pixels,[pixels,pixels]);
      assert.equal(result.web,webMode === 'auto' ? 'web_search="live"' : 'web_search="disabled"');
      for (const path of result.files) await assert.rejects(access(path));
    }
  } finally {await rm(dir,{recursive:true,force:true});}
});

for (const provider of ['gemini','grok']) {
  test(provider + ' passes native ACP image blocks, enforces image negotiation and preserves Off', async () => {
    const dir = await mkdtemp(join(tmpdir(),'sauce-test-acp-'));
    try {
      const binary = join(dir, 'agent');
      await writeFile(binary, `#!/usr/bin/env node
const fs=require('node:fs'), input=require('node:readline').createInterface({input:process.stdin});
const send=v=>console.log(JSON.stringify({jsonrpc:'2.0',...v}));
const args=process.argv.slice(2);
input.on('line',line=>{
  const msg=JSON.parse(line), id=msg.id;
  if(msg.method==='initialize')send({id,result:{authMethods:[{id:'cached_token'}],agentCapabilities:{promptCapabilities:{image:true}}}});
  if(msg.method==='authenticate')send({id,result:{}});
  if(msg.method==='session/new')send({id,result:{sessionId:'s'}});
  if(msg.method==='session/prompt'){
    const blocks=msg.params.prompt;
    const web=args.includes('acp') ? fs.readFileSync('.agents/agents/sauce-mentor.md','utf8').includes('[search_web]') : !args.includes('--disable-web-search');
    send({method:'session/update',params:{sessionId:'s',update:{sessionUpdate:'agent_message_chunk',content:{type:'text',text:JSON.stringify({blocks,web})}}}});
    send({id,result:{stopReason:'end_turn'}});
  }
});`,{mode:0o700});
      const agent = {provider, binary, capabilities:{images:true,web:true}};
      for (const webMode of ['auto','off']) {
        const answer = await generate(agent,'Read the frame',AbortSignal.timeout(5000),{images:[{mime:'image/png',data:pixels}],webMode});
        assert.deepEqual(JSON.parse(answer),{blocks:[{type:'text',text:'Read the frame'},{type:'image',mimeType:'image/png',data:pixels}],web:webMode === 'auto'});
      }
    } finally {await rm(dir,{recursive:true,force:true});}
  });
}

test('local Ollama selects verified visual weights and sends images to that model without web tools',async t=>{
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    if(String(url).endsWith('/api/tags')) return Response.json({models:[{name:'deepseek-text'},{name:'deepseek-visual'}]});
    const body=JSON.parse(init.body);
    if(String(url).endsWith('/api/show')) return Response.json({capabilities:body.model==='deepseek-visual'?['vision','completion']:['completion']});
    assert.equal(body.model,'deepseek-visual');
    assert.deepEqual(body.messages[0].images,[pixels]);
    return Response.json({done:true,message:{content:'visual answer'}});
  });
  const signal=AbortSignal.timeout(5000), model=await localDeepSeek(signal);
  assert.equal(model,'deepseek-visual');
  assert.equal(await generate({provider:'deepseek',model,capabilities:{images:true,web:false}},'read',signal,{images:[{mime:'image/png',data:pixels}]}),'visual answer');
});

test('Claude Code accepts images on its JSON lines input and only enables WebSearch when allowed', async () => {
  const dir=await mkdtemp(join(tmpdir(),'sauce-test-claude-'));
  const originalPath=process.env.PATH;
  try {
    const binary=join(dir,'claude');
    await writeFile(binary,`#!/usr/bin/env node
const fs=require('node:fs'), args=process.argv.slice(2);
if(args[0]==='auth') {console.log(JSON.stringify({loggedIn:true,authMethod:'oauth'}));process.exit(0);}
if(args[args.indexOf('--input-format')+1]!=='stream-json'||args[args.indexOf('--output-format')+1]!=='stream-json'||!args.includes('--verbose'))process.exit(1);
const turn=JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify({type:'system',subtype:'init'}));
console.log(JSON.stringify({type:'result',subtype:'success',result:JSON.stringify({content:turn.message.content,tools:args[args.indexOf('--tools')+1]})}));`,{mode:0o700});
    process.env.PATH=dir+':'+originalPath;
    for (const webMode of ['auto','off']) {
      const answer=await generate({provider:'anthropic',binary,capabilities:{images:true,web:true}},'Read',AbortSignal.timeout(5000),{images:[{mime:'image/png',data:pixels}],webMode});
      assert.deepEqual(JSON.parse(answer),{content:[{type:'text',text:'Read'},{type:'image',source:{type:'base64',media_type:'image/png',data:pixels}}],tools:webMode==='auto'?'WebSearch':''});
    }
  } finally {process.env.PATH=originalPath;await rm(dir,{recursive:true,force:true});}
});

test('the native app restores only an approved browser, persists before issuing a grant, and revokes locally', async () => {
  const agent = {provider:'openai', model:'Codex', capabilities:{images:true,web:true}};
  let saved, approvalCount = 0;
  const options = {desktop:true,inspect:async()=>agent,approve:async()=>false,
    approvePair:async data => {approvalCount++;return data.nonce==='user-opened';},
    onGrantChange:async grant => {saved=grant;},reply:async()=> 'review'};
  const server=createCompanion(options), pair={provider:'openai'};
  assert.equal((await post(server,'/pair',pair)).status,403);
  const result=await post(server,'/pair',{...pair,nonce:'user-opened'});
  assert.equal(result.client,'mac');assert.equal(saved.token,result.token);
  const restarted=createCompanion({...options,restoredGrant:saved});
  const headers={authorization:'Bearer '+result.token};
  assert.equal((await post(restarted,'/reply',{...pair,prompt:'brief',question:'hello'},headers)).text,'review');
  await restarted.revokePairing();assert.equal(saved,null);
  assert.equal((await post(restarted,'/reply',{...pair,prompt:'brief',question:'hello'},headers)).status,401);
  assert.equal(approvalCount,2);
  const broken=createCompanion({...options,onGrantChange:async()=>{throw new Error('Could not save');}});
  assert.equal((await post(broken,'/pair',{...pair,nonce:'user-opened'})).status,400);
});

const fakeClaude = `#!/usr/bin/env node
const fs = require('node:fs'), path = require('node:path');
const state = path.join(__dirname, 'signed-in');
const args = process.argv.slice(2).join(' ');
if (args === 'auth status') { console.log(JSON.stringify(fs.existsSync(state) ? {loggedIn:true,authMethod:'claude.ai'} : {loggedIn:false})); process.exit(0); }
if (args !== 'auth login --claudeai') process.exit(2);
fs.writeFileSync(path.join(__dirname, 'login-started'), '');
console.log('Opening browser to sign in…');
console.log("If the browser didn't open, visit: https://evil.example/phish https://claude.com/cai/oauth/authorize?code=true&state=abc");
process.stdout.write('Paste code here if prompted > ');
require('node:readline').createInterface({input:process.stdin}).once('line', line => {
  if (line !== 'pasted-code#abc') process.exit(1);
  fs.writeFileSync(state, '');
  console.log('Login successful.');
  process.exit(0);
});
`;
async function withFakeClaude(run) {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-claude-'));
  const path = process.env.PATH;
  try {
    await writeFile(join(dir,'claude'), fakeClaude, {mode:0o700});
    process.env.PATH = dir + delimiter + path;
    await run(dir);
  } finally { process.env.PATH = path; await rm(dir,{recursive:true,force:true}); }
}
test('a signed-out Claude Code offers the subscription sign-in, forwards only the Claude link and accepts a pasted code', () => withFakeClaude(async () => {
  await assert.rejects(inspectAgent('anthropic',AbortSignal.timeout(5000)), error => error.signIn === true);
  let linked;
  const link = new Promise(resolve => { linked = resolve; });
  const session = signIn('anthropic',AbortSignal.timeout(10000),linked);
  assert.equal(await link,'https://claude.com/cai/oauth/authorize?code=true&state=abc');
  assert.throws(() => session.submit('not a code'),/whole code/);
  session.submit('pasted-code#abc');
  const agent = await session.result;
  assert.equal(agent.model,'Claude Code');
  assert.equal((await inspectAgent('anthropic',AbortSignal.timeout(5000))).provider,'anthropic');
}));
test('signing in when Claude Code is already signed in starts no login', () => withFakeClaude(async dir => {
  await writeFile(join(dir,'signed-in'),'');
  assert.equal((await signIn('anthropic',AbortSignal.timeout(5000)).result).model,'Claude Code');
  await assert.rejects(readFile(join(dir,'login-started')));
}));
test('cancelling Claude sign-in stops the login and keeps the account signed out', () => withFakeClaude(async () => {
  const controller = new AbortController();
  const session = signIn('anthropic',controller.signal,() => controller.abort());
  await assert.rejects(session.result);
  await assert.rejects(inspectAgent('anthropic',AbortSignal.timeout(5000)), error => error.signIn === true);
}));
test('pairing a signed-out Claude Code from the Mac app opens its sign-in instead of a terminal hint', async () => {
  const needed = [];
  const signedOut = Object.assign(new Error('Run claude auth login in your terminal.'), { signIn: true });
  const server = createCompanion({ desktop: true, approve: async () => true, onSignInNeeded: provider => needed.push(provider), inspect: async () => { throw signedOut; } });
  const result = await post(server,'/pair',{provider:'anthropic'});
  assert.equal(result.status,400);
  assert.match(result.error,/Sauce Connect window/);
  assert.deepEqual(needed,['anthropic']);
  const terminal = createCompanion({ approve: async () => true, inspect: async () => { throw signedOut; } });
  assert.match((await post(terminal,'/pair',{provider:'anthropic'})).error,/claude auth login/);
});
test('the Mac app decides Claude reply approval, so a timed allow skips the prompt', async () => {
  const asked = [];
  let calls = 0;
  const server = createCompanion({ approve: async message => { assert.match(message,/^Pair /); return true; },
    approveReply: async (agent, question) => { asked.push(agent.provider + ':' + question); return asked.length !== 2; },
    inspect: async provider => ({ provider, model:'Claude Code' }), reply: async () => { calls++; return 'answer'; } });
  const grant = await post(server,'/pair',{provider:'anthropic'});
  const headers = {authorization:'Bearer ' + grant.token};
  assert.equal((await post(server,'/reply',{provider:'anthropic',prompt:'p',question:'first'},headers)).text,'answer');
  assert.equal((await post(server,'/reply',{provider:'anthropic',prompt:'p',question:'second'},headers)).status,403);
  assert.deepEqual(asked,['anthropic:first','anthropic:second']);
  assert.equal(calls,2);
});
test('sign-in is offered only for assistants whose CLI completes a browser login', async () => {
  await assert.rejects(signIn('openai',AbortSignal.timeout(1000)).result,/own app or terminal/);
});

// ACP fixtures: the cached login fails (Grok) or a new session needs auth (Antigravity) until sign-in writes the marker.
const acpAgent = `
const fs=require('node:fs'),path=require('node:path'),state=path.join(__dirname,'signed-in');
const send=v=>console.log(JSON.stringify({jsonrpc:'2.0',...v}));
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const m=JSON.parse(line);
  if(m.method==='initialize') send({id:m.id,result:{agentCapabilities:{promptCapabilities:{image:true}},authMethods:[{id:'cached_token'},{id:'oauth-personal'}]}});
  if(m.method==='authenticate'&&m.params.methodId==='cached_token') send(fs.existsSync(state)?{id:m.id,result:{}}:{id:m.id,error:{code:-32000,message:'Not logged in'}});
  if(m.method==='authenticate'&&m.params.methodId==='oauth-personal'){console.error('Open https://evil.example/x or https://accounts.google.com/o/oauth2/auth?client_id=agy');setTimeout(()=>{fs.writeFileSync(state,'');send({id:m.id,result:{}});},50);}
  if(m.method==='session/new') send(fs.existsSync(state)?{id:m.id,result:{sessionId:'s'}}:{id:m.id,error:{code:-32000,message:'Authentication required'}});
});`;
async function withAgent(name, script, run) {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-' + name + '-'));
  const path = process.env.PATH;
  try {
    await writeFile(join(dir,name), '#!/usr/bin/env node\n' + script, {mode:0o700});
    process.env.PATH = dir + delimiter + path;
    await run(dir);
  } finally { process.env.PATH = path; await rm(dir,{recursive:true,force:true}); }
}
test('a signed-out Grok offers sign-in, runs grok login and then passes the cached-login check', () => withAgent('grok', `
if (process.argv[2] === 'login') { console.log('Visit https://accounts.x.ai/device?code=ABCD'); require('node:fs').writeFileSync(require('node:path').join(__dirname,'signed-in'),''); process.exit(0); }
` + acpAgent, async () => {
  await assert.rejects(inspectAgent('grok',AbortSignal.timeout(5000)), error => error.signIn === true);
  const links = [];
  const agent = await signIn('grok',AbortSignal.timeout(5000),url => links.push(url)).result;
  assert.deepEqual(links,['https://accounts.x.ai/device?code=ABCD']);
  assert.deepEqual(agent.capabilities,{images:true,web:true});
}));
test('a signed-out Antigravity signs in through its ACP personal Google account method', () => withAgent('agy', acpAgent, async () => {
  await assert.rejects(inspectAgent('gemini',AbortSignal.timeout(5000)), error => error.signIn === true);
  const links = [];
  const agent = await signIn('gemini',AbortSignal.timeout(5000),url => links.push(url)).result;
  assert.deepEqual(links,['https://accounts.google.com/o/oauth2/auth?client_id=agy']);
  assert.equal(agent.model,'Antigravity');
}));

test('Codex receives the reasoning effort the site picked and checks the ChatGPT login once for several replies', async () => {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-effort-'));
  try {
    const binary = join(dir,'codex'), logins = join(dir,'logins');
    await writeFile(logins,'');
    await writeFile(binary, `#!/usr/bin/env node
const fs=require('node:fs'), args=process.argv.slice(2);
if(args.includes('login')) {fs.appendFileSync(${JSON.stringify(logins)},'x');console.error('Logged in using ChatGPT');process.exit(0);}
console.log(args.find(arg=>arg.startsWith('model_reasoning_effort=')) || 'default');`,{mode:0o700});
    const agent = {provider:'openai', binary};
    assert.equal(await generate(agent,'q',AbortSignal.timeout(5000),{effort:'medium'}),'model_reasoning_effort="medium"');
    // Low keeps Codex's faster default (no reasoning).
    assert.equal(await generate(agent,'q',AbortSignal.timeout(5000),{effort:'low'}),'default');
    assert.equal(await generate(agent,'q',AbortSignal.timeout(5000),{effort:'extreme; rm'}),'default');
    assert.equal(await readFile(logins,'utf8'),'x');
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('Grok receives the reasoning effort on its command line', async () => {
  const dir = await mkdtemp(join(tmpdir(),'sauce-test-grok-effort-'));
  try {
    const binary = join(dir,'grok');
    await writeFile(binary, `#!/usr/bin/env node
const args=process.argv.slice(2), lines=require('node:readline').createInterface({input:process.stdin});
const send=v=>console.log(JSON.stringify({jsonrpc:'2.0',...v}));
lines.on('line',line=>{const m=JSON.parse(line);
 if(m.method==='initialize') send({id:m.id,result:{authMethods:[{id:'cached_token'}]}});
 if(m.method==='authenticate') send({id:m.id,result:{}});
 if(m.method==='session/new') send({id:m.id,result:{sessionId:'s'}});
 if(m.method==='session/prompt'){send({method:'session/update',params:{sessionId:'s',update:{sessionUpdate:'agent_message_chunk',content:{type:'text',text:args[args.indexOf('--reasoning-effort')+1]}}}});send({id:m.id,result:{stopReason:'end_turn'}});}
});`,{mode:0o700});
    assert.equal(await generate({provider:'grok',binary},'q',AbortSignal.timeout(5000),{effort:'medium'}),'medium');
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('a reply the site marks as simple runs once and returns the draft; a reviewed one keeps its effort on both passes', async () => {
  const calls = [];
  const server = createCompanion({ approve: async () => true, inspect: async provider => ({ provider, model: 'test agent' }),
    reply: async (_agent, prompt, _signal, options) => { calls.push({ prompt, effort: options.effort }); return calls.length === 1 ? 'draft' : 'reviewed answer'; } });
  const args = { provider:'openai', prompt:'Mentor brief', question:'thanks!' };
  const grant = await post(server, '/pair', args);
  const headers = { authorization:'Bearer ' + grant.token };
  assert.equal((await post(server,'/reply',{ ...args, effort:'low', review:false },headers)).text,'draft');
  assert.deepEqual(calls.map(call => call.effort),['low']);
  calls.length = 0;
  assert.equal((await post(server,'/reply',{ ...args, effort:'medium' },headers)).text,'reviewed answer');
  assert.deepEqual(calls.map(call => call.effort),['medium','medium']);
});
