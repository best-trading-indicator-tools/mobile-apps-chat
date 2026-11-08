import test from 'node:test';
import assert from 'node:assert/strict';
import { chatRespondents, callRespondents } from '../src/lib/call-routing';
import { mentorRequestHistory, mentorRetryContext, runMentorRound } from '../src/lib/mentor-round';
import { turnStoreMedia, resolveStorePreview } from '../src/lib/turn-store-media';
import { prepareProductTurn, restoreProductMedia } from '../src/lib/prepare-product-turn';
import { emptyAppProfile, type AppProfile } from '../src/lib/app-profile';
import type { HistoryMessage } from '../src/lib/chat-history';

const team = [
  { name: 'Jesse Venticinque', slug: 'jesse-venticinque', handle: '' },
  { name: 'Rahul Vohra', slug: 'rahul-vohra', handle: '' },
  { name: 'Jake Mor', slug: 'jake-mor', handle: '' },
];
const [jesse, rahul, jake] = team.map(p => p.slug);
const everyone = [jesse, rahul, jake];
const routing: [string, string[], string[]?][] = [
  ['jesse thanks man', [jesse]], ['Jesse THANK YOU!', [jesse]], ['merci Jesse', [jesse]],
  ['Jesse merci mec', [jesse]], ['Thanks, Rahul!', [rahul]], ['thanks Jake', [jake]],
  ['Jesse and Rahul thanks', [jesse, rahul]], ['Jake & Jesse, what do you think?', [jake, jesse]],
  ['Rahul, what should I measure?', [rahul]], ['Jesse Venticinque thanks', [jesse]],
  ['My cofounder liked Jesse’s idea.', everyone, [jake]], ['Jesse said installs doubled. Thoughts?', everyone, [jake]],
  ['What should we try next?', everyone, [jake]], ['Everyone, please review my funnel.', everyone],
];
for (const [prompt, speakers, voice = speakers] of routing) {
  test('chat routing / '+prompt, () => assert.deepEqual(chatRespondents(prompt, team), speakers));
  test('call routing / '+prompt, () => assert.deepEqual(callRespondents(prompt, team, jake, 'auto'), voice));
}
test('one named speaker overrides Whole team for this turn', () => {
  assert.deepEqual(callRespondents('jesse thanks man', team, jake, 'team'), [jesse]);
  assert.deepEqual(callRespondents('And pricing?', team, jake, 'team'), everyone);
});
test('an explicit tag can appear inside a question', () => assert.deepEqual(chatRespondents('My question is for @rahul-vohra today', team), [rahul]));
test('shared first names do not randomly pick a mentor', () => {
  const same = [team[0], { name: 'Jesse Smith', slug: 'jesse-smith', handle: '' }];
  assert.deepEqual(chatRespondents('Jesse thanks', same), same.map(p => p.slug));
  assert.deepEqual(chatRespondents('Jesse Smith thanks', same), ['jesse-smith']);
});

const selection: [string, boolean, boolean][] = [
  ['jesse thanks man', false, false], ['People try my product but few pay.', false, false],
  ['What makes good ASO screenshots?', false, false], ['Should I use the app preview?', false, false],
  ['Does it send the ASO screenshots every time?', false, false], ['Review my ASO screenshots', true, false],
  ['Include the 9 ASO images', true, false], ['Watch my app preview video', false, true],
  ['use the store screenshots and the app preview', true, true],
  ['Skip the screenshots and use the app preview', false, true],
  ['Use the screenshots, but don’t include the app preview', true, false],
  ['Review the app preview without screenshots', false, true],
  ['Do not include the screenshots or the app preview', false, false],
  ['Use ASO screenshots. Actually skip the screenshots.', false, false],
  ['Use screenshots and the preview. Text only.', false, false],
  ['Analyse mes captures d’écran', true, false], ['Regarde la vidéo de présentation sans les captures d’écran', false, true],
  ['ASO screenshots only', true, false], ['Only the app preview', false, true],
];
for (const [prompt, screenshots, preview] of selection) {
  test('product media / '+prompt, () => assert.deepEqual(turnStoreMedia(prompt), { screenshots, preview }));
}
test('composer choices can override either inferred attachment independently', () => {
  assert.deepEqual(turnStoreMedia('Review my ASO screenshots', { screenshots: false, preview: true }), { screenshots: false, preview: true });
});
const shot = { id: 'store-1', name: 'ASO 1', mediaType: 'image/jpeg' as const, dataUrl: 'data:image/jpeg;base64,AAAA' };
const preview = { url: 'https://apptrailers.itunes.apple.com/itunes-assets/clip.mp4', label: 'Preview 1', mediaUrl: 'https://apptrailers.itunes.apple.com/itunes-assets/clip.mp4' };
const listing = { platform: 'apple', appId: '123456789', url: 'https://apps.apple.com/us/app/pup/id123456789', country: 'us', name: 'PUP AI', fetchedAt: '2026-10-31T12:00:00.000Z', screenshots: ['https://is1-ssl.mzstatic.com/image.png'], previews: [preview] };
const profile = { ...emptyAppProfile(), name: 'PUP AI', listings: [listing], selectedScreenshots: listing.screenshots } as AppProfile;
const earlier: HistoryMessage = { role: 'user', content: 'Review both', appImages: [shot], appContext: { ...profile, attachedScreenshots: listing.screenshots, screenshotNote: 'Attached' },
  video: { id: 'video-1', name: 'Listing preview', duration: 1, times: [0], frames: [shot], width: 100, height: 100, transcript: '', transcriptSource: 'none', reviewType: 'aso', storePreviewUrl: preview.url } };
const connection = { provider: 'openai' as const, model: 'gpt-6.1-sol', apiKey: 'test' };
const signal = new AbortController().signal;
const progress = () => {};
test('a plain follow-up keeps written context and transmits zero saved pixels after a visual review', async () => {
  const user = await prepareProductTurn({ text: 'jesse thanks man', history: [earlier], profile, connection, signal, progress });
  assert.equal(user.appContext?.name, 'PUP AI'); assert.deepEqual(user.appContext?.attachedScreenshots, []);
  const turns = mentorRequestHistory([earlier, user]);
  assert.ok(turns.every(m => !m.images?.length && !m.video));
  assert.equal(mentorRequestHistory([earlier])[0].video?.frames.length, 1);
  assert.equal(mentorRequestHistory([earlier])[0].images?.length, 1);
});
test('a manual upload survives on a later turn while the earlier store preview stays out', () => {
  const sent = mentorRequestHistory([{ ...earlier, images: [shot] }, { role: 'user', content: 'Follow up' }]);
  assert.deepEqual(sent[0].images, [shot]); assert.equal(sent[0].video, undefined);
});
test('an older stored text-only turn retries with zero screenshots despite a populated selection', async () => {
  const user = { ...earlier, appContext: { ...earlier.appContext!, attachedScreenshots: [] }, appImages: undefined, video: undefined };
  assert.equal(await restoreProductMedia(user, [], connection, signal, progress), user);
});
test('an explicit vision request on a text-only connection returns an actionable error', async () => {
  await assert.rejects(prepareProductTurn({ text: 'Use my ASO screenshots', profile, history: [], signal, progress, connection: { provider: 'deepseek', model: 'text-only', apiKey: 'test' } }), /vision-capable/);
});
test('one preview resolves, multiple previews require a choice, and a link-only preview requires upload', () => {
  assert.equal(resolveStorePreview(profile).url, preview.url);
  const other = { label: 'Other', url: 'https://youtu.be/abcdefghijk' };
  const multiple = { ...profile, listings: [{ ...profile.listings[0], previews: [preview, other] }] };
  assert.throws(() => resolveStorePreview(multiple), /Choose which/);
  assert.equal(resolveStorePreview(multiple, preview.url).url, preview.url);
  assert.throws(() => resolveStorePreview(multiple, other.url), /Upload the video/);
});
test('Jesse alone starts a fresh paired round after a stopped group; retry keeps Jesse and the original assets', async () => {
  const history: HistoryMessage[] = [earlier, { role: 'assistant', content: 'Earlier answer', personaSlug: jesse, replyStatus: 'complete' }, { role: 'assistant', content: '', personaSlug: jake, replyStatus: 'stopped' }, { role: 'user', content: 'jesse thanks man' }];
  const requests: string[] = [], started: string[] = [];
  await runMentorRound({ history, hostSlug: jesse, participants: everyone, respondents: chatRespondents(history.at(-1)!.content, team), mode: 'normal', signal, connection: { ...connection, device: { provider: 'openai', model: 'Codex', token: 'a'.repeat(64), client: 'mac', capabilities: { images: true, web: true } } }, onReply: (slug, m) => { if (m.replyStatus === 'pending') started.push(slug); },
    request: async (url, init) => {
      requests.push(String(url)); const body = JSON.parse(String(init?.body));
      if (String(url) === '/api/chat/device') { assert.equal(body.slug, jesse); assert.deepEqual(body.round.respondents, [jesse]); assert.ok(body.messages.every((m: HistoryMessage) => !m.images?.length && !m.video)); return Response.json({ prompt: 'brief', question: history.at(-1)!.content }); }
      assert.equal(body.images, undefined); return Response.json({ text: 'Anytime.' });
    } });
  assert.deepEqual(requests, ['/api/chat/device', 'http://127.0.0.1:48766/reply']); assert.deepEqual([...new Set(started)], [jesse]);
  const retry = mentorRetryContext([...history, { role: 'assistant', content: '', personaSlug: jesse, replyStatus: 'error' }], 4, jesse)!;
  assert.deepEqual(retry.round.respondents, [jesse]); assert.equal(retry.userIndex, 3);
});
