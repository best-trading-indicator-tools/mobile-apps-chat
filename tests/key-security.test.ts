import test from 'node:test';
import assert from 'node:assert/strict';
import { providerFetch } from '../src/lib/provider-transport';
import { PROVIDERS, PROVIDER_ORDER } from '../src/lib/provider-catalog';
import { POST as models } from '../src/app/api/models/route';
import { POST as chat } from '../src/app/api/chat/route';
import { POST as title } from '../src/app/api/chat/title/route';
import { POST as match } from '../src/app/api/advice-route/route';
import { POST as audio } from '../src/app/api/audio-review/route';
import { POST as web } from '../src/app/api/web-lookup/route';
import { getSettings, writeSettings, activeConnection } from '../src/components/settings-store';

const key = 'synthetic-key-security-check-not-a-real-key';
const auth = { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` };
const hosts = { openai: 'api.openai.com', anthropic: 'api.anthropic.com', gemini: 'generativelanguage.googleapis.com', deepseek: 'api.deepseek.com', grok: 'api.x.ai' };
const routes = { models, chat, 'chat/title': title, 'advice-route': match, 'audio-review': audio, 'web-lookup': web };

function stubStorage(name: 'localStorage' | 'sessionStorage', initial: string | null) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  const store = { value: initial };
  Object.defineProperty(globalThis, name, { configurable: true, value: {
    getItem: () => store.value, setItem: (_name: string, value: string) => { store.value = value; }, removeItem: () => { store.value = null; },
  } });
  return { store, restore: () => { if (original) Object.defineProperty(globalThis, name, original); else Reflect.deleteProperty(globalThis, name); } };
}

test('saved settings discard old keys from local storage and keep credentials only in tab session storage', async () => {
  const local = stubStorage('localStorage', JSON.stringify({ provider: 'openai', models: { openai: ['gpt-6.1-sol'] }, model: { openai: 'gpt-6.1-sol' }, keys: { openai: key }, searchAccess: { openai: 'old-access-token' } }));
  const session = stubStorage('sessionStorage', null);
  try {
    const clean = getSettings();
    assert.deepEqual(clean.keys, {});
    assert.equal(activeConnection(clean), null);
    assert.ok(!local.store.value?.includes(key));
    assert.ok(!local.store.value?.includes('old-access-token'));
    const next = { ...clean, keys: { openai: key }, searchAccess: { openai: 'new-access-token' }, fishKey: 'fish-key', futureCredential: key };
    writeSettings(next);
    assert.equal(activeConnection(getSettings())?.apiKey, key);
    const saved = local.store.value!;
    assert.deepEqual(JSON.parse(saved).keys, {});
    assert.deepEqual(JSON.parse(saved).searchAccess, {});
    assert.ok(!saved.includes(key) && !saved.includes('new-access-token') && !saved.includes('fish-key'));
    assert.ok(!saved.includes('futureCredential'));
    assert.deepEqual(JSON.parse(session.store.value!), { keys: { openai: key }, searchAccess: { openai: 'new-access-token' }, fishKey: 'fish-key' });

    // A reload starts a fresh module with the same tab session: the connection comes back.
    const reloaded = await import(`../src/components/settings-store.ts?reload=${Date.now()}`);
    const restored = reloaded.getSettings();
    assert.equal(reloaded.activeConnection(restored)?.apiKey, key);
    assert.equal(restored.searchAccess?.openai, 'new-access-token');
    assert.equal(restored.fishKey, 'fish-key');

    writeSettings({ ...getSettings(), keys: {}, searchAccess: {}, fishKey: undefined, provider: null });
    assert.equal(activeConnection(getSettings()), null);
    assert.equal(session.store.value, null);
  } finally {
    local.restore();
    session.restore();
  }
});

for (const provider of PROVIDER_ORDER) {
  test(`${provider}: model check pins its destination, ignores owner credentials and cannot enable SDK logging`, async () => {
    const originalFetch = globalThis.fetch;
    const env = { OPENAI_BASE_URL: 'https://unexpected.invalid', ANTHROPIC_BASE_URL: 'https://unexpected.invalid',
      OPENAI_ORG_ID: 'owner-org', OPENAI_PROJECT_ID: 'owner-project', OPENAI_ADMIN_KEY: 'owner-admin', ANTHROPIC_AUTH_TOKEN: 'owner-token', OPENAI_LOG: 'debug', ANTHROPIC_LOG: 'debug' };
    const previous = Object.fromEntries(Object.keys(env).map(name => [name, process.env[name]]));
    Object.assign(process.env, env);
    const logs: unknown[] = [];
    const logging = { debug: console.debug, info: console.info, warn: console.warn, error: console.error, log: console.log };
    for (const name of Object.keys(logging) as (keyof typeof logging)[]) console[name] = (...args) => { logs.push(args); };
    let calls = 0;
    globalThis.fetch = async (input, init) => {
      calls++;
      const url = new URL(String(input));
      const headers = new Headers(init?.headers);
      assert.equal(url.hostname, hosts[provider]);
      assert.equal(url.protocol, 'https:');
      assert.equal(init?.redirect, 'error');
      assert.equal(init?.cache, 'no-store');
      assert.equal(headers.get('authorization'), `Bearer ${key}`);
      assert.ok(!JSON.stringify([...headers]).includes('owner-'));
      assert.ok(!String(input).includes(key));
      assert.ok(!String(init?.body).includes(key));
      const model = PROVIDERS[provider].preferred[0];
      return Response.json(provider === 'anthropic' ? { data: [{ id: model, type: 'model', display_name: model, created_at: '2026-01-01T00:00:00Z' }], has_more: false, first_id: model, last_id: model } : { object: 'list', data: [{ id: model, object: 'model' }] });
    };
    try {
      const response = await models(new Request('https://gimmethesauce.com/api/models', { method: 'POST', headers: auth, body: JSON.stringify({ provider, baseURL: 'https://unexpected.invalid' }) }));
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.ok(!(await response.text()).includes(key));
      assert.equal(calls, 1);
      assert.deepEqual(logs, []);
    } finally {
      globalThis.fetch = originalFetch;
      Object.assign(console, logging);
      for (const name of Object.keys(env)) { if (previous[name] === undefined) delete process.env[name]; else process.env[name] = previous[name]; }
    }
  });

  test(`${provider}: authentication errors do not echo keys and chat prompts exclude credentials`, async () => {
    const original = globalThis.fetch;
    let body = '';
    globalThis.fetch = async (_input, init) => {
      body = String(init?.body);
      assert.ok(!body.includes(key));
      return Response.json({ type: 'error', error: { type: 'authentication_error', message: `Rejected secret ${key}` } }, { status: 401 });
    };
    try {
      const response = await chat(new Request('https://gimmethesauce.com/api/chat', { method: 'POST', headers: auth,
        body: JSON.stringify({ provider, model: PROVIDERS[provider].preferred[0], slug: 'ilias-ism', hybridSearch: false, messages: [{ role: 'user', content: 'Explain keyword research for a blog.' }] }) }));
      assert.equal(response.status, 401);
      assert.ok(body.includes('Explain keyword research'));
      assert.ok(!(await response.text()).includes(key));
      assert.equal(response.headers.get('cache-control'), 'no-store');
    } finally { globalThis.fetch = original; }
  });
}

test('credential transport refuses other hosts, downgrade URLs and URL userinfo before fetch', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('Network must not be called'); };
  try {
    for (const url of ['https://api.openai.com.unexpected.invalid/v1/models', 'http://api.openai.com/v1/models', 'https://unexpected.invalid/v1/models', 'https://user:password@api.openai.com/v1/models']) {
      await assert.rejects(providerFetch('openai')(url, { headers: auth }), /Unexpected provider destination/);
    }
    assert.equal(calls, 0);
  } finally { globalThis.fetch = original; }
});

test('all website key endpoints reject foreign browser origins before processing credentials or a body', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('Unexpected network request'); };
  try {
    const foreignHeaders: Record<string, string>[] = [{ origin: 'https://unexpected.invalid' }, { origin: 'null' }, { 'sec-fetch-site': 'cross-site' }];
    for (const [path, handler] of Object.entries(routes)) for (const extra of foreignHeaders) {
      const response = await handler(new Request(`https://gimmethesauce.com/api/${path}`, { method: 'POST', headers: new Headers({ ...auth, ...extra }), body: '{}' }));
      assert.equal(response.status, 403, path);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.ok(!(await response.text()).includes(key));
    }
    for (const [path, handler] of Object.entries(routes)) {
      const response = await handler(new Request(`https://gimmethesauce.com/api/${path}`, { method: 'POST', headers: { origin: 'https://gimmethesauce.com', 'Content-Type': 'application/json' }, body: '{}' }));
      assert.ok([400, 401].includes(response.status), path);
      assert.equal(response.headers.get('cache-control'), 'no-store');
    }
  } finally { globalThis.fetch = original; }
});

test('model validation bounds body bytes, rejects URL-only credentials and disables caching on provider errors', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; return Response.json({ error: { message: `Rejected ${key}` } }, { status: 401 }); };
  try {
    const oversized = await models(new Request('https://gimmethesauce.com/api/models', { method: 'POST', headers: auth, body: JSON.stringify({ provider: 'openai', padding: 'x'.repeat(2000) }) }));
    assert.equal(oversized.status, 400);
    const queryOnly = await models(new Request(`https://gimmethesauce.com/api/models?apiKey=${key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider: 'openai' }) }));
    assert.equal(queryOnly.status, 400);
    assert.equal(calls, 0);
    const response = await models(new Request('https://gimmethesauce.com/api/models', { method: 'POST', headers: auth, body: JSON.stringify({ provider: 'openai' }) }));
    assert.equal(response.status, 401);
    for (const item of [oversized, queryOnly, response]) assert.equal(item.headers.get('cache-control'), 'no-store');
    assert.ok(!(await response.text()).includes(key));
  } finally { globalThis.fetch = original; }
});
