// HTTP smoke checks against a running Sauce server. No emails, users or grants are created.
// Example: SAUCE_TEST_ORIGIN=http://localhost:3086 node scripts/check-account-signin.mjs
import assert from 'node:assert/strict';
const origin = process.env.SAUCE_TEST_ORIGIN;
assert.ok(origin, 'Set SAUCE_TEST_ORIGIN explicitly to the running Sauce server.');
assert.equal(new URL(origin).origin, origin);
const endpoint = origin + '/api/account/google';
async function start(next, requestOrigin = origin) {
  return fetch(endpoint, { method: 'POST', headers: { Origin: requestOrigin, 'Content-Type': 'application/json' }, body: JSON.stringify({ next }) });
}
const blocked = await start('/workspace', 'https://untrusted.example');
assert.equal(blocked.status, 400);
assert.equal(blocked.headers.getSetCookie().length, 0);
for (const next of ['/workspace?product=sample', '/oauth/consent?authorization_id=opaque-123', 'https://untrusted.example', '//untrusted.example']) {
  const r = await start(next);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /no-store/);
  const url = new URL((await r.json()).url);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.pathname, '/auth/v1/authorize');
  assert.equal(url.searchParams.get('provider'), 'google');
  assert.equal(url.searchParams.get('redirect_to'), origin + '/auth/callback');
  assert.equal(url.searchParams.get('code_challenge_method').toLowerCase(), 's256');
  assert.ok(url.searchParams.get('code_challenge'));
  assert.equal(url.searchParams.get('access_type'), 'online');
  const cookies = r.headers.getSetCookie();
  assert.ok(cookies.some(c => c.startsWith('sauce-workspace-code-verifier=')));
  assert.ok(cookies.every(c => /HttpOnly/i.test(c) && /SameSite=lax/i.test(c)));
  const returnCookie = cookies.find(c => c.startsWith('sauce-account-next='));
  const expectedNext = next.startsWith('/workspace') || next.startsWith('/oauth/consent') ? next : '/workspace';
  assert.equal(decodeURIComponent(returnCookie.split(';')[0].split('=').slice(1).join('=')), expectedNext);
  const callback = await fetch(origin + '/auth/callback?error=access_denied&error_description=private-provider-detail', { redirect: 'manual', headers: { Cookie: cookies.map(c => c.split(';')[0]).join('; ') } });
  assert.equal(callback.status, 307);
  const destination = new URL(callback.headers.get('location'));
  const expected = new URL(expectedNext, origin); expected.searchParams.set('signin', 'cancelled');
  assert.equal(destination.href, expected.href);
  assert.match(callback.headers.get('cache-control'), /no-store/);
  assert.ok(!callback.headers.get('location').includes('private-provider-detail'));
}
const badCode = await fetch(origin + '/auth/callback?code=invalid-code', { redirect: 'manual' });
assert.equal(new URL(badCode.headers.get('location')).searchParams.get('signin'), 'expired');
console.log('PASS: Google PKCE start, private cookies, same-origin protection, safe return destinations, consent return, cancellation and expired-code recovery.');
