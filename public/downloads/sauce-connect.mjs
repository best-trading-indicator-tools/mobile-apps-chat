#!/usr/bin/env node
// Sauce Connect runs on the user's machine. Requires Node 22+, with no npm dependencies.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createInterface } from 'node:readline/promises';

const PORT = 48765, HOST = '127.0.0.1', SITE = 'https://gimmethesauce.com';
const programs = { openai: 'codex', anthropic: 'claude', grok: 'grok', gemini: 'agy' };
const loginHints = { openai: 'Run codex login and choose ChatGPT.', anthropic: 'Run claude auth login in your terminal.', grok: 'Run grok login.', gemini: 'Open agy and sign in with your Google account.' };
const maxBytes = 512 * 1024;
const fail = message => { throw new Error(message); };

async function executable(provider) {
  const name = programs[provider];
  if (!name) fail('Unknown assistant.');
  const paths = (process.env.PATH || '').split(delimiter).filter(Boolean).map(dir => join(dir, process.platform === 'win32' ? name + '.exe' : name));
  if (provider === 'openai' && process.platform === 'darwin') paths.push('/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex');
  for (const path of paths) { try { await access(path, constants.X_OK); return path; } catch {} }
  fail('Install ' + name + ' on this computer. ' + loginHints[provider]);
}

export async function localDeepSeek(signal) {
  const res = await fetch('http://127.0.0.1:11434/api/tags', { signal }).catch(() => fail('Start Ollama and install a DeepSeek model, for example: ollama pull deepseek-r1:8b'));
  if (!res.ok) fail('Ollama could not list its models.');
  const { models } = await res.json();
  const model = models?.find(m => /^deepseek[a-z0-9_.:-]*$/i.test(m.name) && !m.remote_model && !m.remote_host && !/(?:^|[:-])cloud(?:$|[-:])/i.test(m.name));
  if (!model) fail('Install a local DeepSeek model first: ollama pull deepseek-r1:8b');
  // Model aliases can hide a remote model. Verify its Ollama manifest before any prompt is sent.
  const shown = await fetch('http://127.0.0.1:11434/api/show', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: model.name }) });
  if (!shown.ok) fail('Ollama could not inspect this model. Check your installed models.');
  const detail = await shown.json();
  if (detail.remote_model || detail.remote_host || detail.capabilities?.includes('cloud')) fail('Select local DeepSeek weights in Ollama. This model runs remotely.');
  return model.name;
}

async function run(binary, args, input, cwd, signal) {
  signal.throwIfAborted();
  return new Promise((done, reject) => {
    const child = spawn(binary, args, { cwd, shell: false, windowsHide: true, stdio: ['pipe','pipe','pipe'], signal, killSignal: 'SIGKILL' });
    let stdout = '', stderr = '';
    child.stdout.setEncoding('utf8').on('data', part => {
      stdout += part;
      if (stdout.length > maxBytes) { child.kill('SIGKILL'); reject(new Error('The agent returned too much output.')); }
    });
    child.stderr.setEncoding('utf8').on('data', part => { stderr = (stderr + part).slice(-8000); });
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) { done(stdout.trim()); return; }
      // Native errors can include credentials and private prompts. Never reflect them to a browser.
      const hint = /quota|rate limit|usage limit|capacity|credits/i.test(stderr) ? 'Your provider reported a usage or capacity limit.' : 'Check the agent login or update its CLI, then reconnect.';
      reject(new Error(hint));
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

async function codexAccount(binary, cwd, signal) {
  // Codex writes login status to stderr on some versions; capture both pipes for this fixed command only.
  return new Promise((done, reject) => {
    const child = spawn(binary, ['login','status'], { cwd, signal, windowsHide: true, stdio: ['ignore','pipe','pipe'] });
    let status = '';
    const collect = part => { status = (status + part).slice(-4096); };
    child.stdout.on('data', collect); child.stderr.on('data', collect); child.on('error', reject);
    child.on('close', code => code === 0 && /using ChatGPT/i.test(status) ? done() : reject(new Error(loginHints.openai)));
  });
}

export async function inspectAgent(provider, signal) {
  if (provider === 'deepseek') return { provider, model: await localDeepSeek(signal) };
  const binary = await executable(provider);
  if (provider === 'openai') await codexAccount(binary, tmpdir(), signal);
  if (provider === 'anthropic') {
    let status;
    try { status = JSON.parse(await run(binary, ['auth','status'], '', tmpdir(), signal)); } catch { fail(loginHints.anthropic); }
    if (!status.loggedIn || !['claude.ai','oauth'].includes(status.authMethod)) fail(loginHints.anthropic);
  }
  if (provider === 'grok' && process.env.XAI_API_KEY || provider === 'gemini' && (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENAI_USE_VERTEXAI || process.env.GOOGLE_APPLICATION_CREDENTIALS)) fail('Start Sauce Connect from a terminal using your account login without API billing environment variables.');
  return { provider, model: { openai: 'Codex', anthropic: 'Claude Code', grok: 'Grok CLI', gemini: 'Antigravity' }[provider], binary };
}

export async function generate(agent, prompt, signal) {
  if (agent.provider === 'deepseek') {
    if (await localDeepSeek(signal) !== agent.model) fail('Installed models changed. Reconnect DeepSeek.');
    const res = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: agent.model, stream: false, messages: [{ role: 'user', content: prompt }] }) });
    if (!res.ok) fail('Ollama could not run ' + agent.model + '. Check available memory and the installed model.');
    const result = await res.json();
    if (!result.done || result.done_reason === 'length') fail('Ollama did not finish this reply.');
    return result.message?.content?.trim();
  }
  const cwd = await mkdtemp(join(tmpdir(), 'sauce-agent-'));
  try {
    if (agent.provider === 'openai') {
      await codexAccount(agent.binary, cwd, signal);
      return await run(agent.binary, ['exec','--ignore-user-config','--ignore-rules','--skip-git-repo-check','--sandbox','read-only','--ephemeral','-c','features.shell_tool=false','-'], prompt, cwd, signal);
    }
    if (agent.provider === 'anthropic') {
      await inspectAgent('anthropic', signal);
      const raw = await run(agent.binary, ['-p','--output-format','json','--no-session-persistence','--tools','','--strict-mcp-config','--mcp-config','{"mcpServers":{}}'], prompt, cwd, signal);
      const result = JSON.parse(raw);
      if (result.is_error || result.subtype !== 'success') fail('Claude Code did not finish this reply. Check your account and usage limits.');
      return result.result?.trim();
    }
    if (agent.provider === 'gemini') {
      const dir = join(cwd, '.agents', 'agents');
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, 'sauce-mentor.md'), '---\nname: sauce-mentor\ndescription: Answers a supplied mentor brief\ntools: []\nmodel: flash\nmcpServers: []\ncommandExecutionPolicy: off\n---\nAnswer from the supplied brief.\n');
      const raw = await run(agent.binary, ['--input-format','stream-json','--output-format','stream-json','--agent','sauce-mentor','--sandbox'], JSON.stringify({ event: 'user', message: { content: prompt } }) + '\n', cwd, signal);
      const result = raw.split('\n').filter(Boolean).map(line => JSON.parse(line)).findLast(event => event.event === 'result')?.result;
      if (result?.status !== 'SUCCESS') fail('Antigravity did not finish this reply. ' + loginHints.gemini);
      return result.response?.trim();
    }
    // ACP transports private prompt text over stdin and emits the answer as message chunks.
    return await grokReply(agent.binary, prompt, cwd, signal);
  } finally { await rm(cwd, { recursive: true, force: true }); }
}

function grokReply(binary, prompt, cwd, signal) {
  return new Promise((done, reject) => {
    const child = spawn(binary, ['--no-auto-update','--tools','','--no-subagents','--no-memory','--disable-web-search','agent','stdio'], { cwd, signal, killSignal: 'SIGKILL', stdio: ['pipe','pipe','ignore'] });
    let buffer = '', answer = '', session, finishing, complete = false;
    const send = message => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
    const stop = error => { clearTimeout(finishing); reject(error); child.kill('SIGKILL'); };
    const finish = () => { clearTimeout(finishing); finishing = setTimeout(() => { done(answer.trim()); child.kill('SIGKILL'); }, 250); };
    child.on('error', stop); child.stdin.on('error', stop);
    child.on('close', () => { clearTimeout(finishing); if (complete) done(answer.trim()); else reject(new Error('Grok stopped before finishing. ' + loginHints.grok)); });
    child.stdout.setEncoding('utf8').on('data', part => {
      try {
        buffer += part;
        if (buffer.length > maxBytes) fail('Grok output exceeded the response limit.');
        let end;
        while ((end = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, end); buffer = buffer.slice(end + 1);
          if (!line.trim()) continue;
          const msg = JSON.parse(line);
          if (msg.method === 'session/request_permission') send({ id: msg.id, result: { outcome: { outcome: 'cancelled' } } });
          else if (msg.method && msg.id != null) send({ id: msg.id, error: { code: -32601, message: 'Unsupported client capability' } });
          else if (msg.method === 'session/update' && msg.params.sessionId === session) {
            const u = msg.params.update;
            if (u.sessionUpdate === 'agent_message_chunk' && u.content.type === 'text') answer += u.content.text;
            if (answer.length > maxBytes) fail('Grok output exceeded the response limit.');
            if (complete) finish();
          } else if (msg.error) fail('Grok could not complete this turn. ' + loginHints.grok);
          else if (msg.id === 1) {
            if (!msg.result.authMethods?.some(method => method.id === 'cached_token')) fail(loginHints.grok);
            send({ id: 4, method: 'authenticate', params: { methodId: 'cached_token', _meta: { headless: true } } });
          } else if (msg.id === 4) send({ id: 2, method: 'session/new', params: { cwd, mcpServers: [] } });
          else if (msg.id === 2) { session = msg.result.sessionId; send({ id: 3, method: 'session/prompt', params: { sessionId: session, prompt: [{ type: 'text', text: prompt }] } }); }
          else if (msg.id === 3) {
            if (msg.result.stopReason !== 'end_turn') fail('Grok stopped before finishing the answer.');
            complete = true; finish();
          }
        }
      } catch (error) { stop(error); }
    });
    send({ id: 1, method: 'initialize', params: { protocolVersion: 1, clientCapabilities: {}, clientInfo: { name: 'sauce-connect', version: '1' } } });
  });
}

async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') fail('Use JSON.');
  let size = 0; const chunks = [];
  for await (const chunk of req) { size += chunk.length; if (size > maxBytes) fail('This conversation is too large.'); chunks.push(chunk); }
  return JSON.parse(Buffer.concat(chunks).toString());
}

export function createCompanion({ origin = SITE, port = PORT, approve, inspect = inspectAgent, reply = generate }) {
  const grants = new Map();
  let busy = false;
  return createServer(async (req, res) => {
    const json = (code, data) => { if (!res.destroyed) { res.writeHead(code, { 'Content-Type':'application/json' }); res.end(JSON.stringify(data)); } };
    res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff');
    if (req.headers.host !== HOST + ':' + port || req.headers.origin !== origin) return json(403, { error: 'Open this connection from Sauce.' });
    res.setHeader('Access-Control-Allow-Origin',origin); res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Private-Network','true');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (req.method !== 'POST' || !['/pair','/reply','/disconnect'].includes(req.url)) return json(404, { error: 'Unknown request.' });
    const key = req.headers.authorization?.replace(/^Bearer /, '');
    const agent = grants.get(key);
    if (req.url !== '/pair' && !agent) return json(401, { error: 'Pair this browser again. The connector may have restarted.' });
    if (req.url === '/disconnect') { grants.delete(key); agent.active?.abort(); return json(200, { disconnected: true }); }
    if (busy) return json(409, { error: 'An agent request is already running. Finish or cancel it first.' });
    busy = true;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(240000)]);
    res.on('close', () => controller.abort());
    try {
      const data = await readJson(req);
      if (req.url === '/pair') {
        if (!Object.hasOwn(programs, data.provider) && data.provider !== 'deepseek') fail('Choose a supported assistant.');
        const next = await inspect(data.provider, signal);
        if (!await approve('Pair ' + origin + ' with ' + next.model + ' on this computer?', signal)) return json(403, { error: 'Pairing declined on this computer.' });
        const token = randomBytes(32).toString('hex');
        // A new pairing replaces the old permission for this one-user process.
        grants.clear(); grants.set(token, next);
        return json(200, { token, provider: next.provider, model: next.model });
      }
      if (typeof data.prompt !== 'string' || !data.prompt.trim() || data.provider !== agent.provider || typeof data.question !== 'string') fail('Invalid mentor request.');
      agent.active = controller;
      if (agent.provider === 'anthropic') {
        const question = data.question.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,240);
        if (!await approve('Run this draft and review in your signed-in Claude Code?\n' + question, signal)) return json(403, { error: 'Claude Code turn declined.' });
      }
      const draft = await reply(agent, data.prompt, signal);
      if (typeof draft !== 'string' || !draft.trim()) fail('The agent returned an empty draft.');
      signal.throwIfAborted();
      const review = data.prompt + '\n\nReview the draft against the source evidence, calculations, requested format and the user’s actual question. Correct any errors. Return only the finished mentor reply. Draft:\n' + draft;
      const text = await reply(agent, review, signal);
      if (!text || typeof text !== 'string') fail('The agent returned an empty answer.');
      return json(200, { text });
    } catch (error) {
      return json(signal.aborted ? 408 : 400, { error: signal.aborted ? 'The request timed out or was cancelled.' : error instanceof SyntaxError ? 'The local agent returned invalid JSON. Update its CLI and retry.' : error instanceof Error ? error.message.slice(0,350) : 'The local agent failed.' });
    } finally { busy = false; if (agent) delete agent.active; }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (Number(process.versions.node.split('.')[0]) < 22) { console.error('Install Node.js 22 or later.'); process.exit(1); }
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const server = createCompanion({ approve: async (message, signal) => /^y(?:es)?$/i.test((await terminal.question(message + ' [y/N] ', { signal })).trim()) });
  server.once('error', error => { console.error(error.code === 'EADDRINUSE' ? 'Sauce Connect is already running on port 48765.' : error.message); terminal.close(); process.exitCode = 1; });
  terminal.on('SIGINT', () => process.exit(0));
  server.listen(PORT, HOST, () => console.log('Sauce Connect is ready. Open https://gimmethesauce.com/connect#computer in this browser. Keep this terminal open. Press Ctrl+C to disconnect.'));
}
