import { normalizeStoreTrack } from '../src/lib/store-preview-mp4';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanListing, cleanAppProfile, withStoreListing, emptyAppProfile, cleanAppContext, appContextText } from '../src/lib/app-profile';
import { applePageMedia, googlePagePreviews, mergeStoreScreenshots } from '../src/lib/store-page-media';
import { cleanStorePreviews, storeVideoUrl } from '../src/lib/store-preview-types';
import { resolveStorePreview, streamStorePreview } from '../src/lib/store-preview-fetch';
import { prepareAppContext } from '../src/lib/app-profile-media';
import { cleanMessages, cleanVideo } from '../src/lib/chat-validation';
import { mentorRequestHistory } from '../src/lib/mentor-round';
import { videoEvidence, videoForRequest } from '../src/lib/video-types';
import { savedMessages } from '../src/lib/chat-history';
import { prepareStorePreview } from '../src/lib/store-preview-client';

const signal = () => new AbortController().signal;
const base = 'https://apptrailers.itunes.apple.com/itunes-assets/PurpleVideo/test/';
const listing = cleanListing({ platform: 'apple', appId: '123456789', url: 'https://apps.apple.com/us/app/id123456789', fetchedAt: '2026-10-29T10:00:00Z', name: 'Example', screenshots: Array.from({ length: 24 }, (_, i) => `https://is1-ssl.mzstatic.com/image/shot-${i}.png`) });
const profile = cleanAppProfile(withStoreListing(emptyAppProfile(), listing));
const image = { id: 'screen', name: 'screen.png', mediaType: 'image/png' as const, dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
const conn = { provider: 'deepseek', model: 'deepseek-flash' };
const video = { id: 'video', name: 'Preview', duration: 2, width: 100, height: 100, times: [0, 1], frames: [image, image, image], transcript: '', transcriptSource: 'none' as const, reviewType: 'aso' as const, storePreviewUrl: base + 'main.m3u8' };

test('all store screenshots survive import, default selection, serialization, and optional deselection in store order', () => {
 assert.equal(profile.listings[0].screenshots.length, 24); assert.deepEqual(profile.selectedScreenshots, listing.screenshots);
 const roundtrip = cleanAppProfile(JSON.parse(JSON.stringify(profile))); assert.equal(roundtrip.selectedScreenshots.length, 24);
 const custom = { ...profile, selectedScreenshots: [listing.screenshots[6], listing.screenshots[1]] };
 assert.deepEqual(cleanAppProfile(custom).selectedScreenshots, [listing.screenshots[1], listing.screenshots[6]]);
 const refreshed = withStoreListing(custom, { ...listing, screenshots: [...listing.screenshots, 'https://is1-ssl.mzstatic.com/image/new.png'] });
 assert.deepEqual(refreshed.selectedScreenshots, [listing.screenshots[1], listing.screenshots[6], 'https://is1-ssl.mzstatic.com/image/new.png']);
 const google = cleanListing({ ...listing, platform: 'google', appId: 'com.example.app', url: 'https://play.google.com/store/apps/details?id=com.example.app', screenshots: ['https://play-lh.googleusercontent.com/new'] });
 assert.equal(withStoreListing(profile, google).selectedScreenshots.length, 25);
 assert.equal(withStoreListing({ ...profile, selectedScreenshots: [] }, listing).selectedScreenshots.length, 0);
});

test('all 24 selected screenshots reach the provider request alongside uploads and video, with a bounded compression budget', async () => {
 const history = [{ role: 'user' as const, content: 'Review', images: [image, image, image, image], video }];
 const budgets: number[] = [];
 const ready = await prepareAppContext(profile, history, conn, signal(), async () => new Response(new Uint8Array([1]), { headers: { 'content-type': 'image/png' } }), async (file, options) => { budgets.push(options!.maxBytes!); return { ...image, name: file.name }; });
 assert.equal(ready.appImages.length, 24); assert.deepEqual(ready.appContext.attachedScreenshots, listing.screenshots);
 assert.ok(budgets.every(n => n > 12000 && n <= 450000)); assert.match(ready.appContext.screenshotNote, /All 24/);
 const projected = mentorRequestHistory([{ ...history[0], ...ready }]);
 assert.equal(cleanMessages(projected)[0].images?.length, 28); assert.equal(projected[0].images?.[27].name, 'Example - store screenshot 24');
 assert.ok(new Blob([JSON.stringify(projected)]).size < 4_000_000);
 await assert.rejects(prepareAppContext(profile, history, conn, signal(), async () => new Response(null, { status: 404 }), async () => image), /Nothing has been sent/);
 const heavy = { ...image, dataUrl: 'data:image/png;base64,' + 'A'.repeat(3_190_000) };
 await assert.rejects(prepareAppContext(profile, [{ ...history[0], images: [heavy] }], conn, signal()), /enough room/);
 const aborted = new AbortController(); aborted.abort(); await assert.rejects(prepareAppContext(profile, history, conn, aborted.signal));
});

test('Apple media only comes from the current product media shelves, preserving all devices and excluding editorial videos', () => {
 const art = (id: string) => ({ template: `https://is1-ssl.mzstatic.com/image/thumb/${id}/{w}x{h}{c}.{f}`, width: 1000, height: 2000 });
 const item = { video: { videoUrl: base + 'main.m3u8', preview: art('poster') } };
 const html = `<script id="serialized-server-data">${JSON.stringify({ data: [{ intent: { id: '123456789' }, data: { shelfMapping: { product_media_phone_: { items: [{ screenshot: art('phone') }] }, product_media_pad_: { items: [{ screenshot: art('pad') }] }, videos: { items: [item] }, recommendations: { items: [{ video: { videoUrl: base + 'wrong.m3u8' } }] } } } }, { intent: { id: '999999999' }, data: { shelfMapping: { videos: { items: [item] } } } }] })}</script>`;
 const media = applePageMedia(html, '123456789'); assert.equal(media.screenshots.length, 2); assert.equal(media.previews.length, 1); assert.equal(media.previews[0].mediaUrl, base + 'main.m3u8');
 assert.deepEqual(applePageMedia(html, '000000000'), { screenshots: [], previews: [] });
 assert.equal(mergeStoreScreenshots(media.screenshots, ['https://is1-ssl.mzstatic.com/image/thumb/phone/400x800bb.jpg']).length, 2);
});

test('Play imports the visible primary trailer and only its matching direct rendition; YouTube-only links stay linked', () => {
 const url = 'https://www.youtube.com/embed/abcdefghijk?rel=0';
 const html = `<script>"https://www.youtube.com/embed/WRONGxxxxxx"</script><button data-trailer-url="${url}"></button><video><source type="video/mp4" src="https://play-games.googleusercontent.com/vp/mp4/1280x720/abcdefghijk.mp4"></video>`;
 const previews = googlePagePreviews(html); assert.equal(previews.length, 1); assert.match(previews[0].mediaUrl!, /abcdefghijk.mp4$/);
 assert.equal(googlePagePreviews(`<button data-trailer-url="${url}"></button>`)[0].mediaUrl, undefined);
 assert.deepEqual(googlePagePreviews('<script>"https://www.youtube.com/embed/abcdefghijk"</script>'), []);
 assert.equal(cleanStorePreviews([{ url, mediaUrl: 'https://play-games.googleusercontent.com/vp/mp4/1280x720/WRONGxxxxxx.mp4' }], 'google')[0].mediaUrl, undefined);
 for (const bad of ['https://127.0.0.1/movie.mp4', 'https://apptrailers.itunes.apple.com.evil.test/itunes-assets/video.mp4', 'http://apptrailers.itunes.apple.com/itunes-assets/video.mp4', 'https://user:pass@apptrailers.itunes.apple.com/itunes-assets/video.mp4']) assert.equal(storeVideoUrl(bad), '');
});

const master = '#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",DEFAULT=YES,URI="audio.m3u8"\n#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=1280x720,CODECS="avc1.4d401f,mp4a.40.2",AUDIO="audio"\nvideo.m3u8';
const track = (name: string) => `#EXTM3U\n#EXT-X-MAP:URI="${name}.mp4",BYTERANGE="100@0"\n#EXTINF:30,\n#EXT-X-BYTERANGE:2000@100\n${name}.mp4\n#EXT-X-ENDLIST`;
test('Apple HLS resolves actual MP4 track URLs and separate audio without guessing filenames', async () => {
 const request: typeof fetch = async input => new Response(String(input).endsWith('main.m3u8') ? master : track(String(input).endsWith('audio.m3u8') ? 'audio' : 'video'));
 assert.deepEqual(await resolveStorePreview(base + 'main.m3u8', signal(), request), { videoUrl: base + 'video.mp4', audioUrl: base + 'audio.mp4' });
 await assert.rejects(resolveStorePreview(base + 'main.m3u8', signal(), async () => new Response('#EXTM3U\n#EXT-X-KEY:METHOD=AES-128')), /requires a video file/);
 await assert.rejects(resolveStorePreview(base + 'main.m3u8', signal(), async () => new Response(track('https://127.0.0.1/private'))), /unsupported stream/);
 await assert.rejects(resolveStorePreview(base + 'main.m3u8', signal(), async () => new Response(track('video').replace('30,', '301,'))), /five minutes/);
});

test('video streaming rejects redirects outside stores, oversized payloads and fake MP4s', async () => {
 let calls = 0;
 await assert.rejects(streamStorePreview(base + 'video.mp4', signal(), async () => { calls++; return new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/private' } }); }), /Unsupported/); assert.equal(calls, 1);
 await assert.rejects(streamStorePreview(base + 'video.mp4', signal(), async () => new Response('bad', { headers: { 'content-length': '250000001' } })), /250 MB/);
 await assert.rejects(streamStorePreview(base + 'video.mp4', signal(), async () => new Response('<html>not a movie</html>')), /MP4/);
 const bytes = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypisom0000')]);
 const stream = await streamStorePreview(base + 'video.mp4', signal(), async () => new Response(bytes)); assert.deepEqual(Buffer.from(await new Response(stream).arrayBuffer()), bytes);
});

test('imported video uses the existing sampling pipeline, preserves separate audio, and never sends local files', async () => {
 const file = new File(['movie'], 'preview.mp4', { type: 'video/mp4' });
 const clip = await prepareStorePreview({ url: base + 'main.m3u8', mediaUrl: base + 'video.mp4', label: 'App Store preview' }, 'Example', signal(), () => {}, async input => String(input) === '/api/app-profile/preview' ? Response.json({ videoUrl: base + 'video.mp4', audioUrl: base + 'audio.mp4' }) : new Response('movie'), async () => ({ ...video, file, previewUrl: 'blob:test' }));
 assert.equal(clip.reviewType, 'aso'); assert.ok(clip.audioFile instanceof File); assert.equal(clip.storePreviewUrl, base + 'main.m3u8');
 const projected = videoForRequest(clip); assert.equal('audioFile' in projected, false); assert.equal('file' in projected, false); assert.equal('previewUrl' in projected, false); assert.equal(cleanVideo(projected).storePreviewUrl, clip.storePreviewUrl);
 assert.equal(savedMessages([{ role: 'user', content: 'Review', video: clip }])[0].videoSourceUrl, clip.storePreviewUrl);
 assert.match(appContextText(cleanAppContext({ ...profile, attachedScreenshots: [], screenshotNote: '' })), /not analyzed video/);
 await assert.rejects(prepareStorePreview({ url: 'https://www.youtube.com/watch?v=abcdefghijk', label: 'Play preview' }, 'Example', signal(), () => {}), /linked only/);
});


test('Apple fragmented MP4 clocks start at zero without changing encoded frames or byte offsets', () => {
 const box = (type: string, data: Buffer) => { const b = Buffer.alloc(data.length + 8); b.writeUInt32BE(b.length); b.write(type, 4); data.copy(b, 8); return b; };
 const clock = (value: bigint) => { const b = Buffer.alloc(12); b[0] = 1; b.writeBigUInt64BE(value, 4); return box('tfdt', b); };
 const payload = Buffer.from('unchanged encoded movie data');
 const mp4 = Buffer.concat([box('ftyp', Buffer.from('isom0000')), box('moov', box('trak', Buffer.alloc(0))), box('moof', box('traf', clock(BigInt(300000)))), box('mdat', payload), box('moof', box('traf', clock(BigInt(900000)))), box('mdat', payload)]);
 const normalized = Buffer.from(normalizeStoreTrack(Uint8Array.from(mp4).buffer));
 assert.equal(normalized.length, mp4.length);
 const first = normalized.indexOf('tfdt') + 8, second = normalized.indexOf('tfdt', first) + 8;
 assert.equal(normalized.readBigUInt64BE(first), BigInt(0)); assert.equal(normalized.readBigUInt64BE(second), BigInt(600000));
 assert.equal(mp4.readBigUInt64BE(first), BigInt(300000)); assert.ok(normalized.includes(payload));
 assert.throws(() => normalizeStoreTrack(Uint8Array.from(mp4.subarray(0, mp4.length - 2)).buffer), /Invalid/);
});


test('Google store clips are never represented as the full linked YouTube video', () => {
 const excerpt = { ...video, storePreviewUrl: 'https://www.youtube.com/watch?v=abcdefghijk', duration: 6.2 };
 assert.match(videoEvidence(excerpt), /NOT the complete linked YouTube video/);
 assert.match(videoEvidence(excerpt), /Review only this clip/);
});
