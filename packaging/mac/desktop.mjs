// Private stdio connects the native menu to the same loopback server as the CLI.
import { createInterface } from 'node:readline';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createCompanion, inspectAgent } from './sauce-connect.mjs';

const providers = ['openai', 'anthropic', 'grok', 'gemini', 'deepseek'];
const home = homedir();
const directory = join(home, 'Library', 'Application Support', 'Sauce Connect');
const grantFile = join(directory, 'pairing.json');
const send = value => process.stdout.write(JSON.stringify(value) + '\n');
const pending = new Map();
let current, server, handoff;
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
  reportPair();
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
function approve(message, signal) {
  signal.throwIfAborted();
  const id = randomUUID();
  return new Promise(resolve => {
    const finish = value => {
      pending.delete(id); signal.removeEventListener('abort', cancel);
      send({type:'dismiss',id}); resolve(value);
    };
    const cancel = () => finish(false);
    pending.set(id, finish); signal.addEventListener('abort', cancel, {once:true});
    send({type:'approval', id, message});
  });
}
let scanning = false;
async function scan() {
  if (scanning) return;
  scanning = true;
  try {
    const agents = await Promise.all(providers.map(async provider => {
      try {
        const agent = await inspectAgent(provider, AbortSignal.timeout(5000));
        return {provider, model:agent.model, capabilities:agent.capabilities};
      } catch (error) {
        return {provider, issue:error.message};
      }
    }));
    send({type:'assistants', agents});
  } finally { scanning = false; }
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
    if (command.type === 'decision') pending.get(command.id)?.(command.allow === true);
    if (command.type === 'disconnect') { handoff = undefined; await server?.revokePairing(); }
  } catch {send({type:'error',message:'Could not complete that action. Try again.'});}
});
// Finder does not load interactive shell profiles. Use known install directories.
process.env.PATH = [...new Set([process.env.PATH,join(home,'.local/bin'),join(home,'.antigravity/bin'),join(home,'.grok/bin'),
  '/opt/homebrew/bin','/usr/local/bin','/usr/bin','/bin'].filter(Boolean))].join(':');
function shutdown() {
  server?.stopAgent();
  server?.closeAllConnections(); server?.close();
  process.exit(process.exitCode || 0);
}
lines.on('close',shutdown);
process.on('SIGTERM',shutdown);
await restore();
server = createCompanion({desktop:true,port:48766,approve,restoredGrant:current,onGrantChange:persist,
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
