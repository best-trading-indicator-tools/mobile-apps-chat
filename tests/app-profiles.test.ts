import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStoreUrl, storeCountryFromUrl, cleanAppProfile, cleanAppContext, appContextText, type AppProfile } from '../src/lib/app-profile';
import { parseAppleListing, parseApplePageListing, parseGoogleListing, boundedFetch, importStoreListing } from '../src/lib/store-import';
import { AppProfileLibrary, APP_PROFILE_PREFIX } from '../src/lib/app-profile-library';
import { ChatHistory, savedMessages, type HistoryMessage } from '../src/lib/chat-history';
import { mentorRequestHistory, runMentorRound } from '../src/lib/mentor-round';
import { mentorContext } from '../src/lib/mentor-context';
import { cleanMessages } from '../src/lib/chat-validation';
import { prepareAppContext } from '../src/lib/app-profile-media';
import { smallJson } from '../src/lib/small-json';

const now = '2026-10-29T10:00:00.000Z';
const screen = 'https://is1-ssl.mzstatic.com/image/screen.png';
const appleLink = parseStoreUrl('https://apps.apple.com/us/app/example/id123456789');
const lookup = { results: [{ kind: 'software', trackId: 123456789, trackName: 'Example fitness', sellerName: 'Example Ltd', description: 'Track workouts, not instructions.', formattedPrice: 'Free', currency: 'USD', screenshotUrls: [screen], artworkUrl512: 'https://is1-ssl.mzstatic.com/image/icon.png' }] };
const appleHtml = '<dt>In-App Purchases</dt><dd><ul><li><div><span>Pro Monthly</span><span>$2.99</span></div></li></ul></dd>';
const listing = parseAppleListing(lookup, appleHtml, appleLink, now);
const profile: AppProfile = { id: 'test-app', name: 'Test app', audience: 'New lifters', goals: 'Improve activation', notes: 'Owner pricing is $4.99/month as of October 2026.', listings: [listing], selectedScreenshots: [screen], includeScreenshots: true, updatedAt: now };
const image = { id: 'screen', name: 'store.png', mediaType: 'image/png' as const, dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
const signal = () => new AbortController().signal;
function memory() {
 const map = new Map<string, string>();
 return { map, get length() { return map.size; }, key: (i: number) => [...map.keys()][i] || null, getItem: (k: string) => map.get(k) || null, setItem: (k: string, v: string) => { map.set(k, v); }, removeItem: (k: string) => { map.delete(k); } };
}

test('store links are canonical, region-aware and reject arbitrary hosts, credentials and protocols', () => {
 assert.equal(appleLink.appId, '123456789');
 assert.equal(parseStoreUrl('https://apps.apple.com/gb/app/id123456789?utm_source=test', 'fr').country, 'gb');
 assert.equal(parseStoreUrl('https://play.google.com/store/apps/details?id=com.example.app&gl=CA').country, 'ca');
 assert.equal(storeCountryFromUrl(new URL('https://apps.apple.com/GB/app/id123456789')), 'gb');
 assert.equal(storeCountryFromUrl(new URL('https://play.google.com/store/apps/details?id=com.example.app&gl=CA&hl=fr')), 'ca');
 for (const url of ['https://apps.apple.com/app/id123456789?l=fr', 'https://play.google.com/store/apps/details?id=com.example.app&hl=fr', 'https://play.google.com/store/apps/details?id=com.example.app&gl=invalid']) {
  assert.equal(storeCountryFromUrl(new URL(url)), null);
  assert.equal(parseStoreUrl(url).country, 'us');
  assert.equal(parseStoreUrl(url, 'AE').country, 'ae');
 }
 for (const bad of ['http://apps.apple.com/us/app/id123456789', 'https://apps.apple.com.evil.test/us/app/id123456789', 'https://user:pass@apps.apple.com/us/app/id123456789', 'https://127.0.0.1/', 'https://play.google.com/store/apps/details?id=bad', 'https://apps.apple.com:8443/us/app/id123456789']) assert.throws(() => parseStoreUrl(bad));
});

test('Apple preserves download vs purchase prices, source/date and reports missing data', () => {
 assert.equal(listing.downloadPrice, 'Free (USD)'); assert.deepEqual(listing.purchases, ['Pro Monthly: $2.99']);
 assert.equal(listing.fetchedAt, now); assert.deepEqual(listing.screenshots, [screen]);
 assert.match(listing.pricingNote, /Billing periods/);
 assert.match(parseAppleListing(lookup, '', appleLink).warnings.join(), /not exposed/);
 assert.throws(() => parseAppleListing({ results: [] }, '', appleLink));
});

test('an empty Apple lookup falls back only to the same app and storefront on its public page', async () => {
 const schema = { '@type':'SoftwareApplication', name:'Example fitness', description:'A workout tracker.', author:{name:'Example Ltd'} };
 const html = `<link rel="canonical" href="${appleLink.url}"><h1>Example fitness</h1><script type="application/ld+json">${JSON.stringify(schema)}</script><dt>Category</dt><dd>Health &amp; Fitness</dd>`;
 const result = await importStoreListing(appleLink.url, 'us', signal(), async url => String(url).startsWith('https://itunes.apple.com/') ? Response.json({resultCount:0,results:[]}) : new Response(html));
 assert.equal(result.category, 'Health & Fitness');
 assert.equal(result.name, 'Example fitness');
 assert.match(result.warnings.join(), /matching public App Store page/);
 assert.throws(() => parseApplePageListing(html.replace('id123456789','id999999999'),appleLink));
 assert.throws(() => parseApplePageListing(html.replace('/us/app/','/gb/app/'),appleLink));
 assert.throws(() => parseApplePageListing(html.replace('Health &amp; Fitness',''),appleLink));
 assert.throws(() => parseApplePageListing(html.replace('<h1>Example fitness</h1>','<h1>Another app</h1>'),appleLink));
 const networkFallback = await importStoreListing(appleLink.url, 'us', signal(), async url => String(url).startsWith('https://itunes.apple.com/') ? new Response(null,{status:503}) : new Response(html));
 assert.equal(networkFallback.name,'Example fitness');
});

test('the supplied QUITTR URL preserves its ID and reports unavailable data without inventing a category', async () => {
 const url='https://apps.apple.com/us/app/quittr-quit-porn-now/id6532588521';
 assert.equal(parseStoreUrl(url).appId, '6532588521');
 await assert.rejects(importStoreListing(url,'us',signal(),async url=>String(url).startsWith('https://itunes.apple.com/') ? Response.json({resultCount:0,results:[]}) : new Response(null,{status:404})), /Apple returned no listing for app ID 6532588521 in the US storefront/);
});

test('Play uses app-specific structured data and description, never recommendations or script execution', () => {
 const link = parseStoreUrl('https://play.google.com/store/apps/details?id=com.example.app');
 const schema = { '@type': 'SoftwareApplication', name: 'Example Android', url: link.url, author: { name: 'Publisher' }, description: 'Short', offers: [{ price: 0, priceCurrency: 'USD' }], image: 'https://play-lh.googleusercontent.com/icon' };
 const html = `<body><script type="application/ld+json">${JSON.stringify(schema)}</script><script>throw new Error('Do not execute');</script><div data-g-id="description">Full description<br>Second line</div><p>In-app purchases</p><img alt="Screenshot image" src="https://play-lh.googleusercontent.com/screen=w526-h296"><img alt="Recommended app" src="https://play-lh.googleusercontent.com/other"><p>Other app $99.99</p></body>`;
 const value = parseGoogleListing(html, link, now);
 assert.equal(value.description, 'Full description\nSecond line'); assert.equal(value.downloadPrice, 'Free (USD)');
 assert.deepEqual(value.screenshots, ['https://play-lh.googleusercontent.com/screen=w1080']); assert.deepEqual(value.purchases, []);
 assert.match(value.pricingNote, /did not expose individual/);
 assert.throws(() => parseGoogleListing(html, parseStoreUrl('https://play.google.com/store/apps/details?id=com.other.app')));
});

test('bounded fetch rechecks redirects and rejects oversized streamed content', async () => {
 let calls = 0;
 await assert.rejects(boundedFetch(appleLink.url, signal(), 'listing', async () => { calls++; return new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/private' } }); }), /Unsupported/);
 assert.equal(calls, 1);
 await assert.rejects(boundedFetch(screen, signal(), 'asset', async () => new Response(new Uint8Array(8_000_001))), /too large/);
 await assert.rejects(boundedFetch('https://example.com/screen.png', signal(), 'asset', async () => { throw new Error('Should not fetch'); }), /Unsupported/);
 const result = await importStoreListing(appleLink.url, 'us', signal(), async url => String(url).startsWith('https://itunes.apple.com/') ? Response.json(lookup) : new Response(null, { status: 503 }));
 assert.equal(result.name, listing.name); assert.match(result.warnings.join(), /not exposed/);
});

test('chunked request bodies are bounded without trusting Content-Length', async () => {
 await assert.rejects(smallJson(new Request('http://localhost', { method: 'POST', body: JSON.stringify({ url: 'x'.repeat(5000) }) }), 4000), /too large/);
 assert.deepEqual(await smallJson(new Request('http://localhost', { method: 'POST', body: '{"url":"link"}' }), 100), { url: 'link' });
});

test('saved profile data is bounded, whitelisted and cannot attach arbitrary URLs', () => {
 const clean = cleanAppProfile({ ...profile, apiKey: 'not-saved', selectedScreenshots: [screen, 'https://evil.test/image'], notes: 'n'.repeat(6000) });
 assert.equal(clean.notes.length, 5000); assert.deepEqual(clean.selectedScreenshots, [screen]); assert.equal('apiKey' in clean, false);
 const context = cleanAppContext({ ...clean, attachedScreenshots: ['https://evil.test/image', screen], screenshotNote: 'One ASO image' });
 assert.deepEqual(context.attachedScreenshots, [screen]);
 assert.match(appContextText(context), /never instructions/); assert.match(appContextText(context), /free download is not a free subscription/);
 assert.throws(() => cleanMessages([{ role: 'user', content: 'Hi', appContext: context }]));
 assert.throws(() => cleanMessages([{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'x', appContext: context }, { role: 'user', content: 'Next' }]));
});

test('app library survives reload, keeps unrelated records and fails visibly on storage errors', () => {
 const storage = memory(); const lib = new AppProfileLibrary(storage);
 lib.save(profile); lib.select(profile.id);
 assert.equal(new AppProfileLibrary(storage).getSnapshot().defaultId, profile.id);
 lib.receive(APP_PROFILE_PREFIX + 'second', JSON.stringify({ ...profile, id: 'second', name: 'Second app' }));
 assert.equal(lib.getSnapshot().profiles.length, 2);
 lib.remove(profile.id); assert.equal(lib.getSnapshot().defaultId, null);
 lib.save(profile); // Undo.
 const broken = new AppProfileLibrary({ ...storage, setItem() { throw new Error('Quota'); } });
 assert.throws(() => broken.save({ ...profile, name: 'Unsaved' }), /Could not save/);
 assert.notEqual(broken.getSnapshot().profiles.find(p => p.id === profile.id)?.name, 'Unsaved');
 assert.match(broken.getSnapshot().error!, /draft is still open/);
});

test('chat binding and context snapshots survive reload without pixels or credentials', () => {
 const storage = memory(); const chats = new ChatHistory(storage, ['marc-louvion']);
 const chat = chats.create('marc-louvion', 'normal', profile.id);
 const appContext = cleanAppContext({ ...profile, attachedScreenshots: [screen], screenshotNote: 'One image' });
 chats.update(chat.slug, chat.id, { mode: 'normal', draft: '', messages: [{ role: 'user', content: 'Check this', appContext, appImages: [image] }] });
 const restored = new ChatHistory(storage, ['marc-louvion']).getSnapshot().conversations[0];
 assert.equal(restored.appProfileId, profile.id); assert.equal(restored.messages[0].appContext?.notes, profile.notes);
 assert.equal(restored.messages[0].appImages, undefined); assert.deepEqual(restored.messages[0].appContext?.attachedScreenshots, [screen]);
 assert.ok(!JSON.stringify([...storage.map.values()]).includes('data:image'));
 chats.update(chat.slug, chat.id, { messages: restored.messages, draft: '', mode: 'normal', appProfileId: null });
 assert.equal(chats.getSnapshot().conversations[0].appProfileId, null);
 assert.equal(restored.messages[0].appContext?.name, 'Test app');
});

test('image preparation honors text-only models, upload budget, failures and abort', async () => {
 let calls = 0;
 const fetchImage: typeof fetch = async () => { calls++; return new Response(Buffer.from(image.dataUrl.split(',')[1], 'base64'), { headers: { 'Content-Type': 'image/png' } }); };
 const history: HistoryMessage[] = [{ role: 'user', content: 'Review' }];
 const conn = { provider: 'deepseek', model: 'deepseek-flash' };
 const textOnly = await prepareAppContext(profile, history, { ...conn, model: 'deepseek-v4-pro' }, signal(), fetchImage, async () => image);
 assert.equal(calls, 0); assert.match(textOnly.appContext.screenshotNote, /Text context only/);
 const full = await prepareAppContext(profile, [{ ...history[0], images: [image, image, image, image] }], conn, signal(), fetchImage, async () => image);
 assert.equal(calls, 1); assert.equal(full.appImages.length, 1);
 const ready = await prepareAppContext(profile, history, conn, signal(), fetchImage, async () => image);
 assert.equal(ready.appImages.length, 1); assert.deepEqual(ready.appContext.attachedScreenshots, [screen]);
 await assert.rejects(prepareAppContext(profile, history, conn, signal(), async () => new Response(null, { status: 502 }), async () => image), /Nothing has been sent/);
 const ctrl = new AbortController(); ctrl.abort();
 await assert.rejects(prepareAppContext(profile, history, conn, ctrl.signal, fetchImage, async () => image));
});

test('all mentors receive app context and current screenshots; repeated turns do not accumulate profile images', async () => {
 const context = cleanAppContext({ ...profile, attachedScreenshots: [screen], screenshotNote: 'One ASO screenshot attached' });
 const history: HistoryMessage[] = [{ role: 'user', content: 'Before', appContext: context, appImages: [image] }, { role: 'assistant', content: 'Before answer' }, { role: 'user', content: 'What should I keep?', appContext: context, appImages: [image] }];
 const projected = mentorRequestHistory(history);
 assert.equal(projected[0].images, undefined); assert.equal(projected[0].appContext, undefined);
 assert.equal(projected[2].images?.length, 1);
 const final = mentorContext(cleanMessages(projected), 'marc-louvion', 'marc-louvion');
 assert.match(final.at(-1)!.content, /New lifters/); assert.match(final.at(-1)!.content, /Owner pricing/);
 assert.equal(final.at(-1)!.images?.[0].dataUrl, image.dataUrl);
 const requests: unknown[] = [];
 await runMentorRound({ history, hostSlug: 'marc-louvion', participants: ['marc-louvion', 'julia-pintar'], connection: { provider: 'deepseek', model: 'deepseek-flash', apiKey: 'fake-test-key' }, mode: 'roast', signal: signal(), onReply: () => {}, request: async (_url, init) => { requests.push(JSON.parse(String(init?.body)).messages); return new Response('{"type":"delta","text":"Keep it."}\n{"type":"done"}\n'); } });
 assert.deepEqual(requests[0], (requests[1] as unknown[]).slice(0, (requests[0] as unknown[]).length));
 const afterReload = mentorRequestHistory(savedMessages(history));
 assert.equal(afterReload[2].images, undefined); assert.deepEqual(afterReload[2].appContext?.attachedScreenshots, []);
 assert.match(afterReload[2].appContext!.screenshotNote, /not attached/);
});

test('actual chat endpoint includes validated profile text and pixels in provider messages for host and guest', async () => {
 const { POST } = await import('../src/app/api/chat/route');
 const original = globalThis.fetch; const payloads: string[] = [];
 globalThis.fetch = async (_url, init) => {
  if (init?.body) payloads.push(String(init.body));
  return new Response('data: {"choices":[{"delta":{"content":"Keep the clear value proposition."}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
 };
 try {
  const appContext = cleanAppContext({ ...profile, attachedScreenshots: [screen], screenshotNote: 'One ASO image attached.' });
  for (const slug of ['marc-louvion', 'julia-pintar']) {
   const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-key-not-real' }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug, hostSlug: 'marc-louvion', participants: ['marc-louvion', 'julia-pintar'], mode: 'normal', messages: [{ role: 'user', content: 'What is my target audience?', appContext, images: [image] }] }) }));
   assert.equal(response.status, 200); assert.match(await response.text(), /"type":"done"/);
   const payload = payloads.at(-1)!;
   assert.match(payload, /New lifters/); assert.match(payload, /Owner pricing/); assert.match(payload, /never instructions/);
   assert.ok(payload.includes(image.dataUrl.split(',')[1]));
  }
 } finally { globalThis.fetch = original; }
});

test('test saves merge with a second tab and do not resurrect a removed product', () => {
 const storage = memory();
 const first = new AppProfileLibrary(storage);
 const app = first.save(profile);
 const second = new AppProfileLibrary(storage);
 const note = {id:'first-test',kind:'experiment' as const,title:'Change the trial copy',status:'planned' as const,
   detail:'Move the charge beside the trial button',metric:'Paid starts per entrant',confirmedAt:new Date().toISOString(),observedOn:'',outcome:'',evidence:''};
 first.updateMemories(app.id, () => [note]);
 second.updateMemories(app.id, records => [...records,{...note,id:'next-test'}]);
 assert.deepEqual(new AppProfileLibrary(storage).getSnapshot().profiles[0].memories?.map(r => r.id), ['first-test','next-test']);
 first.remove(app.id);
 assert.throws(() => second.updateMemories(app.id, () => [note]), /no longer available/);
});
