import test from 'node:test';
import assert from 'node:assert/strict';
import { isOwnerRequest, ownerCookieValue } from '../src/lib/owner-server';
import { GET } from '../src/app/owner/route';

const key = 'k'.repeat(32);
process.env.OWNER_KEY = key;

test('owner requests are recognised by connector key, header or cookie, and nobody else', () => {
  assert.equal(isOwnerRequest(new Request('https://x.test/mcp?owner=' + key)), true);
  assert.equal(isOwnerRequest(new Request('https://x.test/mcp', { headers: { 'x-sauce-owner': key } })), true);
  assert.equal(isOwnerRequest(new Request('https://x.test/', { headers: { cookie: 'a=1; sauce_owner=' + ownerCookieValue() } })), true);
  assert.equal(isOwnerRequest(new Request('https://x.test/mcp?owner=wrong')), false);
  assert.equal(isOwnerRequest(new Request('https://x.test/', { headers: { cookie: 'sauce_owner=' + key } })), false);
  assert.equal(isOwnerRequest(new Request('https://x.test/mcp')), false);
  assert.equal(isOwnerRequest(new Request('https://x.test/mcp?owner=' + key), ''), false);
});

test('the owner page needs the key, sets a hashed cookie and can undo it', async () => {
  assert.equal(GET(new Request('https://x.test/owner?key=nope')).status, 404);
  const on = GET(new Request('https://x.test/owner?key=' + key));
  assert.equal(on.status, 200);
  assert.match(on.headers.get('set-cookie') ?? '', new RegExp('sauce_owner=' + ownerCookieValue() + ';.*HttpOnly'));
  assert.doesNotMatch(on.headers.get('set-cookie') ?? '', new RegExp(key));
  assert.match(await on.text(), /datafast_ignore','true'/);
  const off = GET(new Request('https://x.test/owner?off=1&key=' + key));
  assert.match(off.headers.get('set-cookie') ?? '', /Max-Age=0/);
});
