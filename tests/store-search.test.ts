import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanStoreSearchInput } from '../src/lib/store-search-types';
import { parseAppleSearch, parseGoogleSearch, rankStoreApps, searchStoreApps } from '../src/lib/store-search';
import { parseStoreUrl } from '../src/lib/app-profile';
import { POST } from '../src/app/api/app-profile/search/route';

const icon = 'https://play-lh.googleusercontent.com/example=s64';
const apple = { results: [{ kind: 'software', trackId: 123456789, trackName: 'Example', sellerName: 'Example Ltd', primaryGenreName: 'Health & Fitness', artworkUrl100: 'https://is1-ssl.mzstatic.com/image/icon.png' }] };
const google = `<html><title>Example - Android Apps on Google Play</title><body>
<div class="ipRz4"><a href="/store/apps/details?id=com.example.app" aria-label="Example" class="Qfxief"></a><img alt="Icon image" src="${icon}"><div class="vWM94c">Example</div><div class="LbQbAe">Example Android</div></div>
<a href="/store/apps/details?id=com.example.other"><img alt="Thumbnail image" src="${icon}"><span class="DdYX5">Example: Other</span><span class="wMUdtb">Different publisher</span></a>
<a href="/store/apps/details?id=com.example.app"><span class="DdYX5">Duplicate</span></a>
<a href="https://evil.test/store/apps/details?id=com.example.bad"><span class="DdYX5">Fake app</span></a>
<a href="https://user:secret@play.google.com/store/apps/details?id=com.example.bad"><span class="DdYX5">Credential link</span></a>
<script>throw new Error('Never execute');</script></body></html>`;
const signal = () => new AbortController().signal;

test('search accepts bounded names, explicit storefront/filter and rejects invalid requests', () => {
 assert.deepEqual(cleanStoreSearchInput({ query: '  Example   app ' }), { query: 'Example app', country: 'us', store: 'all' });
 assert.equal(cleanStoreSearchInput({ query: 'Example', country: 'GB', store: 'google' }).country, 'gb');
 for (const data of [{ query: 'x' }, { query: 'x'.repeat(81) }, { query: 'https://example.com/' }, { query: 'xx', country: 'usa' }, { query: 'xx', store: 'other' }]) assert.throws(() => cleanStoreSearchInput(data));
});

test('Apple results preserve identity and public metadata without untrusted links or guessed figures', () => {
 const results = parseAppleSearch({ results: [...apple.results, ...apple.results, { kind: 'song', trackId: 12345, trackName: 'Wrong media' }, { kind: 'software', trackId: 'bad', trackName: 'Invalid' }] }, 'gb');
 assert.equal(results.length, 1); assert.equal(results[0].developer, 'Example Ltd');
 assert.equal(parseStoreUrl(results[0].url).country, 'gb'); assert.equal(results[0].category, 'Health & Fitness');
 assert.equal('revenue' in results[0], false); assert.equal('downloads' in results[0], false);
 assert.deepEqual(parseAppleSearch({ results: [] }, 'us'), []);
 assert.throws(() => parseAppleSearch({}, 'us'));
});

test('Play parses featured and ordinary cards, deduplicates and ignores foreign/credential URLs', () => {
 const results = parseGoogleSearch(google, 'ca');
 assert.equal(results.length, 2);
 assert.deepEqual(results.map(a => a.name), ['Example', 'Example: Other']);
 assert.equal(results[0].developer, 'Example Android'); assert.equal(results[0].icon, icon);
 assert.equal(parseStoreUrl(results[0].url).country, 'ca');
 assert.equal(results[1].developer, 'Different publisher');
 assert.deepEqual(parseGoogleSearch('<body>No results found.</body>', 'us'), []);
 assert.throws(() => parseGoogleSearch('<body>Sign in / unusual traffic / changed markup</body>', 'us'));
});

test('exact names rank before related results without merging different store identities', () => {
 const apps = [...parseAppleSearch(apple, 'us'), ...parseGoogleSearch(google, 'us')].reverse();
 const results = rankStoreApps(apps, 'example');
 assert.deepEqual(results.slice(0, 2).map(app => app.name), ['Example', 'Example']);
 assert.equal(new Set(results.slice(0, 2).map(app => app.platform)).size, 2);
});

test('both stores search concurrently with encoded query, limited results and no API key', async () => {
 const calls: string[] = []; const resolvers: (() => void)[] = [];
 const pending = searchStoreApps({ query: 'Example & friends', country: 'gb', store: 'all' }, signal(), async (url, init) => {
  const u = new URL(String(url)); calls.push(u.href);
  assert.equal(init?.redirect, 'manual'); assert.equal(init?.cache, 'no-store');
  assert.ok(!JSON.stringify(init?.headers).toLowerCase().includes('authorization'));
  assert.equal(u.searchParams.get(u.hostname === 'itunes.apple.com' ? 'term' : 'q'), 'Example & friends');
  await new Promise<void>(resolve => resolvers.push(resolve));
  return u.hostname === 'itunes.apple.com' ? Response.json(apple) : new Response(google);
 });
 await new Promise(resolve => setImmediate(resolve)); assert.equal(calls.length, 2);
 resolvers.forEach(resolve => resolve()); const result = await pending;
 assert.equal(result.results.length, 3); assert.deepEqual(result.unavailable, []);
 assert.ok(result.results.every(app => app.country === 'gb'));
});

test('partial failures retain the other store, total failures are not labeled no matches, cancellation propagates', async () => {
 const input = { query: 'Example', country: 'us', store: 'all' as const };
 const partial = await searchStoreApps(input, signal(), async url => String(url).includes('itunes.apple.com') ? Response.json(apple) : new Response('', { status: 429 }));
 assert.equal(partial.results.length, 1); assert.deepEqual(partial.unavailable, ['google']);
 const failed = await searchStoreApps(input, signal(), async () => new Response('', { status: 503 }));
 assert.deepEqual(failed.unavailable, ['apple', 'google']);
 const ctrl = new AbortController(); ctrl.abort();
 await assert.rejects(searchStoreApps(input, ctrl.signal, async () => { ctrl.signal.throwIfAborted(); throw new Error(); }), { name: 'AbortError' });
});

test('search preserves store fetch limits, revalidates redirects and honors the selected store', async () => {
 let calls = 0;
 const input = { query: 'Example', country: 'us', store: 'apple' as const };
 const result = await searchStoreApps(input, signal(), async () => { calls++; return new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/private' } }); });
 assert.equal(calls, 1); assert.deepEqual(result.unavailable, ['apple']);
 const large = await searchStoreApps(input, signal(), async () => new Response('x', { headers: { 'content-length': '4000001' } }));
 assert.deepEqual(large.unavailable, ['apple']);
});

test('endpoint validates input, caches only public successful results and needs no AI credentials', async () => {
 const original = globalThis.fetch; let calls = 0;
 globalThis.fetch = async url => { calls++; return String(url).includes('itunes.apple.com') ? Response.json(apple) : new Response(google); };
 const request = (body: unknown) => new Request('http://localhost/api/app-profile/search', { method: 'POST', body: JSON.stringify(body) });
 try {
  assert.equal((await POST(request({ query: 'x'.repeat(2100) }))).status, 400);
  assert.equal(calls, 0);
  const first = await POST(request({ query: 'Cache fixture example', country: 'ca' }));
  assert.equal(first.status, 200); assert.equal(first.headers.get('cache-control'), 'no-store');
  assert.equal((await first.json()).results.length, 3); assert.equal(calls, 2);
  await POST(request({ query: 'Cache fixture example', country: 'ca' })); assert.equal(calls, 2);
 } finally { globalThis.fetch = original; }
});
