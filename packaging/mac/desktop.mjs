// Private stdio connects the native menu to the same loopback server as the CLI.
import { createInterface } from 'node:readline';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createCompanion, inspectAgent, signIn } from './sauce-connect.mjs';

const providers = ['openai', 'anthropic', 'grok', 'gemini', 'deepseek'];
const home = homedir();
const directory = join(home, 'Library', 'Application Support', 'Sauce Connect');
const grantFile = join(directory, 'pairing.json');
const send = value => process.stdout.write(JSON.stringify(value) + '\n');
const pending = new Map();
let current, server, handoff, login, trust;
const maxTrustMinutes = 24 * 60;
function persist(next) {
  if (next) {
    mkdirSync(directory, {recursive:true,mode:0o700});
    const temp = grantFile + '.' + randomUUID();
    try {
      writeFileSync(temp, JSON.stringify({token:next.token,provider:next.agent.provider,model:next.agent.model}), {mode:0o600,flag:'wx'});
      renameSync(temp, grantFile);
    } finally { rmSync(temp, {force:true}); }
  } else { rmSync(grantFile, {force:true}); }
  current = next;
  // Any pairing change or disconnect ends an earlier "allow for a while" decision.
  setTrust(undefined);
  reportPair();
}
function setTrust(next) {
  clearTimeout(trust?.timer);
  trust = next && {...next, timer: setTimeout(() => setTrust(undefined), next.until - Date.now())};
  trust?.timer.unref?.();
  send({type:'trust', provider:trust?.provider, until:trust?.until});
}
function reportPair() {
  const agent = current?.agent;
  send({type:'pairing', provider:agent?.provider, model:agent?.model, capabilities:agent?.capabilities});
}
async function restore() {
  try {
    const entry = JSON.parse(readFileSync(grantFile, 'utf8'));
    if (!providers.includes(entry.provider) || !/^[0-9a-f]{64}$/.test(entry.token)) return;
    const agent = await inspectAgent(entry.provider, AbortSignal.timeout(5000));
    if (agent.model === entry.model) current = {token:entry.token,agent};
  } catch { /* A missing login or a changed model requires a fresh pairing. */ }
}
function ask(request, signal) {
  signal.throwIfAborted();
  const id = randomUUID();
  return new Promise(resolve => {
    const finish = value => {
      pending.delete(id); signal.removeEventListener('abort', cancel);
      send({type:'dismiss',id}); resolve(value);
    };
    const cancel = () => finish({allow:false, minutes:0});
    pending.set(id, finish); signal.addEventListener('abort', cancel, {once:true});
    send({...request, type:'approval', id});
  });
}
async function approve(message, signal) { return (await ask({message}, signal)).allow; }
async function approveReply(agent, question, signal) {
  if (trust && trust.token === current?.token && trust.until > Date.now()) return true;
  const answer = await ask({kind:'reply', message:'Run this draft and review in your signed-in ' + agent.model + '?\n' + question}, signal);
  if (answer.allow && answer.minutes > 0 && current?.agent === agent) {
    setTrust({token:current.token, provider:agent.provider, until:Date.now() + answer.minutes * 60000});
  }
  return answer.allow;
}
let scanning = false, rescan = false;
async function scan() {
  // A scan requested mid-scan (for example, right after sign-in) runs once the current one ends.
  if (scanning) { rescan = true; return; }
  scanning = true; rescan = false;
  try {
    const agents = await Promise.all(providers.map(async provider => {
      try {
        const agent = await inspectAgent(provider, AbortSignal.timeout(5000));
        return {provider, model:agent.model, capabilities:agent.capabilities};
      } catch (error) {
        return {provider, issue:error.message, ...(error.signIn ? {signIn:true} : {})};
      }
    }));
    send({type:'assistants', agents});
  } finally { scanning = false; if (rescan) void scan(); }
}
function startSignIn(provider) {
  if (login) return;
  const controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(600000)]);
  const session = signIn(provider, signal, url => send({type:'signIn', provider, state:'browser', url}));
  login = {provider, controller, session};
  send({type:'signIn', provider, state:'started'});
  session.result.then(() => send({type:'signIn', provider, state:'done'}), error => {
    if (controller.signal.aborted) return send({type:'signIn', provider, state:'cancelled'});
    const message = signal.aborted ? 'Sign-in timed out. Try again.'
      : error.signIn ? ({anthropic:'Claude Code', grok:'Grok', gemini:'Antigravity'}[provider] ?? 'The assistant') + ' still isn’t signed in. Try again.' : error.message;
    send({type:'signIn', provider, state:'failed', message});
  }).finally(() => { login = undefined; void scan(); });
}
const lines = createInterface({input:process.stdin});
lines.on('line', async line => {
  try {
    const command = JSON.parse(line);
    if (command.type === 'scan') await scan();
    if (command.type === 'connect' && providers.includes(command.provider)) {
      handoff = {provider:command.provider, nonce:randomBytes(32).toString('hex'), expires:Date.now()+90000};
      send({type:'handoff', provider:command.provider, nonce:handoff.nonce});
    }
    if (command.type === 'decision') {
      const minutes = Number.isInteger(command.minutes) && command.minutes > 0 ? Math.min(command.minutes, maxTrustMinutes) : 0;
      pending.get(command.id)?.({allow:command.allow === true, minutes});
    }
    if (command.type === 'revokeTrust') setTrust(undefined);
    if (command.type === 'signIn' && providers.includes(command.provider)) startSignIn(command.provider);
    if (command.type === 'signInCode') {
      try { login?.session.submit(command.code); }
      catch (error) { send({type:'signIn', provider:login?.provider, state:'hint', message:error.message}); }
    }
    if (command.type === 'cancelSignIn') login?.controller.abort();
    if (command.type === 'disconnect') { handoff = undefined; await server?.revokePairing(); }
  } catch {send({type:'error',message:'Could not complete that action. Try again.'});}
});
// Finder does not load interactive shell profiles. Use known install directories.
process.env.PATH = [...new Set([process.env.PATH,join(home,'.local/bin'),join(home,'.antigravity/bin'),join(home,'.grok/bin'),
  '/opt/homebrew/bin','/usr/local/bin','/usr/bin','/bin'].filter(Boolean))].join(':');
function shutdown() {
  login?.controller.abort();
  server?.stopAgent();
  server?.closeAllConnections(); server?.close();
  process.exit(process.exitCode || 0);
}
lines.on('close',shutdown);
process.on('SIGTERM',shutdown);
await restore();
server = createCompanion({desktop:true,port:48766,approve,approveReply,restoredGrant:current,onGrantChange:persist,
  onSignInNeeded: provider => { send({type:'signInNeeded', provider}); void scan(); },
  approvePair(data, agent, signal) {
    if (data.nonce === undefined) return approve('Pair gimmethesauce.com with ' + agent.model + ' on this Mac?', signal);
    if (!handoff || handoff.expires < Date.now() || handoff.provider !== agent.provider || data.nonce !== handoff.nonce) return false;
    handoff = undefined; return true;
  }
});
server.on('error', error => {
  send({type:'error',message:error.code === 'EADDRINUSE' ? 'Another Mac app is using port 48766. Quit the other copy of Sauce Connect, then retry.' :
    'Could not start the local connection. Retry from the menu.'});
  process.exitCode=1; lines.close();
});
server.listen(48766,'127.0.0.1',()=>{
  send({type:'ready'}); reportPair(); void scan();
});
