import assert from 'node:assert/strict';
import test from 'node:test';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest, type NextFetchEvent } from 'next/server';
import { config, proxy } from '../src/proxy';

test('crawler proxy covers public pages and discovery files while skipping services and assets', () => {
  for (const url of ['/', '/chat/david-attias', '/robots.txt', '/llms.txt', '/sitemap.xml', '/docs/example.md', '/missing-page']) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), true, url);
  }
  for (const url of ['/api/chat', '/mcp', '/mcp/directory', '/_next/static/chunk.js', '/avatars/mentor.jpg']) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), false, url);
  }
});

test('only production crawler document requests send a path and trusted IP in the background', async t => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 200 }));
  const pending: Promise<unknown>[] = [];
  const event = { waitUntil: (task: Promise<unknown>) => pending.push(task) } as unknown as NextFetchEvent;
  const url = 'https://gimmethesauce.com/chat/david-attias?chat=private-chat';
  const headers = {
    'user-agent': 'ChatGPT-User/1.0',
    'x-vercel-forwarded-for': '203.0.113.1',
    'cf-connecting-ip': '192.0.2.42',
    referer: 'https://gimmethesauce.com/?token=private-token',
    cookie: 'session=private-cookie',
    authorization: 'Bearer private-key',
  };
  for (const request of [
    new NextRequest(url, { headers: { 'user-agent': 'Mozilla/5.0' } }),
    new NextRequest(url, { method: 'POST', headers }),
    new NextRequest(url, { headers: { ...headers, 'sec-fetch-dest': 'image' } }),
    new NextRequest('https://preview.vercel.app/', { headers }),
  ]) {
    assert.equal(proxy(request, event).headers.get('x-middleware-next'), '1');
  }
  assert.equal(send.mock.callCount(), 0);
  assert.equal(proxy(new NextRequest(url, { headers }), event).headers.get('x-middleware-next'), '1');
  assert.equal(pending.length, 1);
  await Promise.all(pending);
  assert.equal(send.mock.callCount(), 1);
  const [endpoint, init] = send.mock.calls[0].arguments;
  assert.equal(endpoint, 'https://datafa.st/api/ai-crawls');
  const body = String(init?.body);
  assert.doesNotMatch(body, /private-|192\.0\.2\.42/);
  const payload = JSON.parse(body);
  assert.equal(payload.href, url.split('?')[0]);
  assert.equal(payload.ai.ip, headers['x-vercel-forwarded-for']);
  assert.equal(payload.ai.userAgent, headers['user-agent']);
});
