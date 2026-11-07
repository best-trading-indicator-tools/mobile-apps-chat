import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { advertiserSignInHandoff } from '../src/lib/analytics-head';
import { syncEluUser } from '../src/lib/elu-identity';

const tag = '<script async src="https://elu.dev/v1/elu_pk_live_WDcAp22groVpgPDXRnGuMTBnAG.js"></script>';
const read = (path: string) => readFileSync(path, 'utf8');

test('the initial HTML head contains one async tag, after the advertiser token exchange', () => {
  assert.ok(read('src/app/layout.tsx').includes(tag));
  const head = advertiserSignInHandoff + tag;
  // The main test process uses react-server conditions. Exercise the browser SSR renderer separately.
  const html = execFileSync(process.execPath, ['--input-type=module', '-e', `
    import { createElement as h } from 'react';
    import { renderToString } from 'react-dom/server';
    process.stdout.write(renderToString(h('html', null,
      h('head', { dangerouslySetInnerHTML: { __html: ${JSON.stringify(head)} } }),
      h('body', null, h('title', null, 'Sauce'), h('main', null, 'Content'))
    )));
  `], { encoding: 'utf8' });
  for (const page of [html, read('public/research/founder-visuals/index.html'),
    read('public/research/ernesto-lopez-viral-video-skills/source-notes.html')]) {
    assert.equal(page.split(tag).length, 2);
    assert.ok(page.slice(page.indexOf('<head>'), page.indexOf('</head>')).includes(tag));
  }
  assert.ok(html.includes('<title>Sauce</title>'));
  assert.ok(html.indexOf(advertiserSignInHandoff) < html.indexOf(tag));
});

test('advertiser magic links clear credentials before analytics runs', async () => {
  const destination = { pathname: '/advertise/dashboard', hash: '#access_token=test-access&refresh_token=test-refresh' };
  let payload: unknown;
  const browser = {} as Window;
  runInNewContext(advertiserSignInHandoff.slice('<script>'.length, -'</script>'.length), {
    window: browser, location: destination, URLSearchParams,
    history: { replaceState: (_: unknown, _title: string, url: string) => {
      assert.equal(url, destination.pathname); destination.hash = '';
    } },
    fetch: async (url: string, options: RequestInit) => {
      assert.equal(url, '/api/advertisers/verify'); assert.equal(destination.hash, '');
      payload = JSON.parse(String(options.body)); return { ok: true };
    },
  });
  assert.equal(await browser.sauceAdvertiserVerification, true);
  assert.deepEqual(payload, { access_token: 'test-access', refresh_token: 'test-refresh' });
});

test('identity waits for the SDK, follows the latest account and resets only on sign-out or a switch', () => {
  const script = new EventTarget();
  const calls: string[] = [];
  const memory = new Map<string, string>();
  const browser = {
    localStorage: {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => { memory.set(k, v); },
      removeItem: (k: string) => { memory.delete(k); },
    },
    elu: undefined as Window['elu'],
  };
  const win = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const doc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const restore = (name: string, descriptor?: PropertyDescriptor) => {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else Reflect.deleteProperty(globalThis, name);
  };
  try {
    assert.doesNotThrow(() => syncEluUser(null));
    Object.defineProperty(globalThis, 'window', { value: browser, configurable: true });
    Object.defineProperty(globalThis, 'document', { value: { querySelector: () => script }, configurable: true });
    syncEluUser('first-id');
    syncEluUser('second-id');
    browser.elu = { identify: id => calls.push(id), reset: () => calls.push('reset') };
    script.dispatchEvent(new Event('load'));
    syncEluUser('second-id');
    syncEluUser('third-id');
    syncEluUser(null, true);
    syncEluUser(null);
    assert.deepEqual(calls, ['second-id', 'reset', 'third-id', 'reset']);
    assert.equal(memory.size, 0);

    browser.elu = undefined;
    syncEluUser('cancelled-id')?.();
    browser.elu = { identify: id => calls.push(id), reset: () => calls.push('reset') };
    script.dispatchEvent(new Event('load'));
    assert.equal(calls.length, 4);
  } finally {
    restore('window', win); restore('document', doc);
  }
});
