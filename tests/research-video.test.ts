import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captionText, transcriptText, captionPage, parseCaptionWeek, pendingCaptionUrls, captionFor, MAX_CAPTION_CHARS } from '../scripts/research/youtube-captions.mjs';
import { digest, ledger, spent, CAP, reserve, type Store } from '../scripts/research/budget.mjs';
import { assertTranscriptionPrice, createTranscriber, TranscriptionUnavailable, transcriptionCost, transcriptionReservation, TRANSCRIPTION_MINUTE } from '../scripts/research/transcription.mjs';
import { mediaPlatform, allowedMediaUrl, validateMediaInfo, selectFormat, frameTimes, videoPage, type MediaInfo } from '../scripts/research/media.mjs';
import { pendingInboxUrls } from '../scripts/research/source-inbox.mjs';
import { inspectSource } from '../scripts/refresh-founders.mjs';
import { grokQuestion } from '../scripts/research/grok-news.mjs';
import type { createResearchClient } from '../scripts/research/provider.mjs';

function memoryStore(): Store {
  const values = new Map<string, { value: unknown; etag: string }>(); let revision = 0;
  return { async read(p) { return structuredClone(values.get(p) || null); }, async write(p, v, etag) {
    if (values.get(p)?.etag !== etag) return false;
    values.set(p, { value: structuredClone(v), etag: String(++revision) }); return true;
  } };
}
const url = 'https://x.com/founder/status/123456';
const info: MediaInfo = { webpage_url: url, extractor_key: 'Twitter', title: 'Practical examples', uploader: 'Founder', uploader_id: 'founder',
  duration: 23.5, upload_date: '20261104', formats: [{ url: 'https://video.twimg.com/original.mp4', protocol: 'https', height: 720 }] };

test('video discovery covers all roster questions and requires exact original URLs', () => {
  const question = grokQuestion({ name: 'New Founder' }, ['New Product'], undefined, new Date('2026-11-09T08:00:00Z'));
  assert.match(question, /New Founder.*New Product/);
  assert.match(question, /X, YouTube, Instagram and TikTok/);
  assert.match(question, /exact original video\/post URLs/);
});
test('only recognized original video routes and CDN files can be inspected', () => {
  assert.equal(mediaPlatform(url), 'Twitter');
  assert.equal(mediaPlatform('https://youtu.be/abcdefghijk'), 'Youtube');
  assert.equal(mediaPlatform('https://instagram.com/reel/abc/'), 'Instagram');
  assert.equal(mediaPlatform('https://tiktok.com/@founder/video/123'), 'TikTok');
  for (const u of ['https://x.com/founder', 'https://youtube.com/playlist?list=abc', 'https://example.com/video', 'https://x.com.evil.org/founder/status/123']) assert.equal(mediaPlatform(u), null);
  for (const u of ['file:///etc/passwd', 'https://127.0.0.1/video.mp4', 'https://video.twimg.com.evil.org/a', 'https://user:secret@video.twimg.com/a']) assert.equal(allowedMediaUrl(u, 'Twitter'), false);
  assert.equal(allowedMediaUrl('https://video.twimg.com/a', 'Twitter'), true);
  assert.throws(() => selectFormat({ ...info, formats: [{ url: 'https://video.twimg.com/manifest.m3u8', protocol: 'm3u8_native' }] }, 'Twitter'));
  assert.throws(() => selectFormat({ ...info, formats: [{ ...info.formats[0], acodec: 'none' }] }, 'Twitter'));
});
test('media metadata binds exact post and uploader, rejects live, long and multi-video results', () => {
  assert.equal(validateMediaInfo(info, url, 'Twitter'), info);
  for (const patch of [{ webpage_url: url + '9' }, { uploader_id: 'another' }, { duration: 1801 }, { duration: 0 }, { duration: NaN }, { is_live: true }, { entries: [] }, { extractor_key: 'Generic' }]) {
    assert.throws(() => validateMediaInfo({ ...info, ...patch }, url, 'Twitter'));
  }
});
test('Instagram reels with the account in the path are read, bound to that account, without a declared duration', () => {
  const reel = 'https://instagram.com/sam.gaudet/reel/Df2YA79SZ5u';
  for (const u of [reel, 'https://www.instagram.com/sam.gaudet/reel/Df2YA79SZ5u/', 'https://instagram.com/creators/p/DfpcNB0EXoE', 'https://instagram.com/reels/Df2YA79SZ5u']) assert.equal(mediaPlatform(u), 'Instagram');
  for (const u of ['https://instagram.com/sam.gaudet', 'https://instagram.com/sam.gaudet/reels', 'https://instagram.com/a/b/reel/c', 'https://instagram.com.evil.org/sam.gaudet/reel/x']) assert.equal(mediaPlatform(u), null);
  const ig = { webpage_url: reel, extractor_key: 'Instagram', title: 'Video by sam.gaudet', uploader: 'SAM GAUDET', uploader_id: '1548402907', channel: 'sam.gaudet',
    duration: null as unknown as number, formats: [{ url: 'https://instagram.fnce2-1.fna.fbcdn.net/v.mp4', protocol: 'https' }] } as MediaInfo;
  assert.equal(validateMediaInfo(ig, reel, 'Instagram'), ig);
  assert.throws(() => validateMediaInfo({ ...ig, channel: 'someone.else' }, reel, 'Instagram'));
  assert.throws(() => validateMediaInfo({ ...ig, duration: 1801 }, reel, 'Instagram'));
  assert.throws(() => validateMediaInfo({ ...info, duration: null as unknown as number }, url, 'Twitter'));
  assert.equal(selectFormat(ig, 'Instagram'), 'https://instagram.fnce2-1.fna.fbcdn.net/v.mp4');
  const page = videoPage(reel, { ...ig, duration: 36.5 }, 'Hook first.', [{ time: 0, text: '', image: 'data:image/jpeg;base64,a' }], true);
  assert.match(page.text, /\(@sam\.gaudet\)/);
});
test('video evidence keeps metadata, audio and on-screen text separate and states sampling limits', () => {
  const times = frameTimes(info.duration);
  assert.equal(times.length, 12); assert.equal(times[0], 0); assert.equal(times.at(-1), 23);
  assert.equal(frameTimes(1800).length, 12);
  const page = videoPage(url, { ...info, description: 'My promotional post caption' }, 'Try one audience-specific hook at a time.',
    [{ time: 23, text: 'Show the pain moment', image: 'data:image/jpeg;base64,a' }], true);
  assert.match(page.text, /Post description \(NOT spoken audio\)/);
  assert.match(page.text, /speakers are NOT diarized/);
  assert.match(page.text, /Published: 2026-11-04/);
  assert.match(page.coverage, /not a complete visual viewing or human review/);
  assert.ok(page.images?.length);
});
test('duration pricing fails closed and unknown usage never becomes zero cost', async () => {
  await assertTranscriptionPrice(async () => new Response('Model ID: `gpt-transcribe`\n| Price | $0.0045 | minute |'));
  for (const body of ['Model ID: `gpt-transcribe`\n| Price | $0.01 | minute |', 'Model ID: `gpt-transcribe`\nStatus: Deprecated\n| Price | $0.0045 | minute |']) {
    await assert.rejects(assertTranscriptionPrice(async () => new Response(body)), /changed/);
  }
  for (const seconds of [0, -1, NaN, Infinity, 1801]) assert.throws(() => transcriptionReservation(seconds));
  assert.equal(transcriptionCost({ text: 'Test' }, 23.5), transcriptionReservation(23.5));
  assert.equal(transcriptionCost({ text: 'Test', usage: { type: 'duration', seconds: 23.5 } }, 23.5), TRANSCRIPTION_MINUTE);
  assert.throws(() => transcriptionCost({ text: 'Test', usage: { type: 'duration', seconds: 99 } }, 23.5));
});
test('transcription caches across runs and retains reservations on failed uploads', async () => {
  const store = memoryStore(); let calls = 0;
  const transcribe = createTranscriber(store, async () => { calls++; return { text: 'One useful source lesson.', usage: { type: 'duration', seconds: 24 } }; });
  assert.equal(await transcribe(url, 'fake.mp3', digest('audio'), 24), 'One useful source lesson.');
  assert.equal(await transcribe(url, 'fake.mp3', digest('audio'), 24), 'One useful source lesson.');
  assert.equal(calls, 1); assert.equal(spent((await ledger(store)).value), TRANSCRIPTION_MINUTE);
  const failed = createTranscriber(store, async () => { calls++; throw new Error('timeout'); });
  // 23 November 2026: one timed-out upload stopped the whole founder refresh. It is now a
  // TranscriptionUnavailable (readVideo turns it into a media gap), still never retried.
  await assert.rejects(failed(url, 'fake.mp3', digest('different audio'), 60), (e: Error) => e instanceof TranscriptionUnavailable && /reservation retained/.test(e.message));
  await assert.rejects(failed(url, 'fake.mp3', digest('different audio'), 60), (e: Error) => e instanceof TranscriptionUnavailable && /failed earlier/.test(e.message));
  assert.equal(calls, 2);
  assert.equal(spent((await ledger(store)).value), TRANSCRIPTION_MINUTE + transcriptionReservation(60));
});
test('shared monthly cap stops transcription before any upload', async () => {
  const store = memoryStore(); await reserve(store, digest('other research'), 'knowledge', CAP);
  let called = false;
  const transcribe = createTranscriber(store, async () => { called = true; return { text: '' }; });
  await assert.rejects(transcribe(url, 'fake.mp3', digest('audio'), 24), (e: Error) => /cap/.test(e.message) && !(e instanceof TranscriptionUnavailable));
  assert.equal(called, false);
});
test('explicit inbox survives prior text-only coverage and is not dependent on Grok discovery', () => {
  const rows = [{ slug: 'founder', url, addedAt: '2026-11-04', reason: 'User supplied' }];
  assert.deepEqual(pendingInboxUrls(rows, 'founder', [], [{ url, outcome: 'original-text-checked' }]), [url]);
  assert.deepEqual(pendingInboxUrls(rows, 'founder', [], [{ url, outcome: 'already-in-library', mediaGap: 'blocked' }]), [url]);
  assert.deepEqual(pendingInboxUrls(rows, 'founder', [{ url }], []), []);
  assert.deepEqual(pendingInboxUrls(rows, 'founder', [], [{ url, outcome: 'video-evidence-checked' }]), []);
});
test('extraction and independent verifier both inspect the same original frames', async () => {
  const page = videoPage(url, info, 'Show the pain moment in the opening.', [{ time: 2, text: 'Show the pain moment', image: 'data:image/jpeg;base64,a' }], true);
  const seen: string[][] = [];
  const call = (async (_step: string, prompt: string, _schema: unknown, web: boolean, images: string[]) => {
    assert.equal(web, false); seen.push(images);
    assert.match(prompt, /source|SOURCE|ORIGINAL/);
    if (seen.length === 1) return { data: { relevant: true, original: true, speaker: 'Founder', title: 'Hook examples', publishedAt: '2026-11-04',
      summary: 'The founder presents opening hooks as examples for app marketing. One example shows the audience’s pain moment before presenting the product. These are creative directions for a test, rather than verified evidence of higher installs or proof that any one format will outperform another.',
      evidenceQuote: 'Show the pain moment', topics: ['hooks'], decision: { question: 'How to open?', guidance: 'Show the pain moment.', answerBoundary: 'Test, not a guarantee.' }, revenue: null, limitations: [] }, sources: [] };
    return { data: { faithful: true, correctPerson: true, originalSource: true, publicationDateSupported: true, revenueSupported: false, comparableToPrior: false, decisionSupported: true, reason: 'Source supported' }, sources: [] };
  }) as ReturnType<typeof createResearchClient>;
  const result = await inspectSource({ slug: 'founder', name: 'Founder' }, { apps: [], sources: [], mrr: null, revenueNote: '' }, page, '2026-11-04', call);
  assert.equal(seen.length, 2); assert.deepEqual(seen[0], page.images); assert.deepEqual(seen[1], page.images);
  assert.match(result.document!.summary, /Full audio automatically transcribed/);
});

test('a topic persona credits the actual author, and the verifier checks that author instead of the persona name', async () => {
  const person = { slug: 'mini-drama-director', name: 'Mini-Drama Director' };
  const meta = { apps: [], sources: [], revenueNote: '', mrr: null, sourcePolicy: 'Topic persona, not a person.', grokTopic: { label: 'AI mini-drama sauce', watch: ['AveryRunsAI'], focus: 'workflows for AI mini-dramas and animated story Shorts' } };
  const page = { url: 'https://x.com/AveryRunsAI/status/2120192621070930308', title: 'Post', coverage: 'Post text', hash: '', links: [], text: 'Avery: cold open, one rule, escalate in threes, the snap, the loop.' };
  const prompts: string[] = [];
  const call = (async (step: string, prompt: string) => {
    prompts.push(prompt);
    return { data: step.includes(':extract:') ? { relevant: true, original: true, speaker: 'Avery' } : { correctPerson: false, faithful: true, originalSource: true, withinEditorialScope: true, reason: 'Author not credited.' }, sources: [] };
  }) as ReturnType<typeof createResearchClient>;
  const result = await inspectSource(person, meta, page, '2026-11-24', call);
  assert.match(prompts[0], /topic persona Mini-Drama Director/);
  assert.match(prompts[0], /never attribute their work to Mini-Drama Director/);
  assert.doesNotMatch(prompts[0], /Extract evidence for Mini-Drama Director only/);
  assert.match(prompts[1], /correctPerson is true only when the post's actual author is clearly identified/);
  assert.equal(result.document, null);
});

test('a guest interview cannot enter a solo-only mentor library even when the host is identified correctly', async () => {
  const person = { slug: 'sean-cannell', name: 'Sean Cannell' };
  const meta = { apps: [], sources: [], revenueNote: '', mrr: null, sourcePolicy: 'Only Sean’s solo teaching belongs in his mentor library.' };
  const page = { url: 'https://www.youtube.com/watch?v=iYPcnhNNjW0', title: 'Interview', coverage: 'Original transcript', hash: '', links: [], text: 'The guest describes testing an opening with one viewer at a time.' };
  const call = (async (step: string, prompt: string) => {
    assert.ok(prompt.includes(meta.sourcePolicy));
    return { data: step.includes(':extract:') ? { relevant: true, original: true, speaker: person.name } : {
      correctPerson: true, faithful: true, originalSource: true, withinEditorialScope: false,
      reason: 'The guest taught the lesson in an interview.',
    }, sources: [] };
  }) as ReturnType<typeof createResearchClient>;
  const result = await inspectSource(person, meta, page, '2026-11-07', call);
  assert.equal(result.document, null);
  assert.equal(result.revenue, null);
});

test('YouTube videos are read from locally collected captions, through the same page shape as other videos', () => {
  // Refreshes of 9, 16 and 23 November 2026 read 0 of 94 YouTube videos: no downloadable file, runner turned away.
  const text = 'Pick one theme for the whole channel and film your own footage. '.repeat(10);
  const video = { slug: 'antoine-bouganne', url: 'https://www.youtube.com/watch?v=tkXY7ViENBc', title: 'Creator Rewards in 2026', uploader: 'Antoine Bouganne', uploaderId: '@AntoineBouganne',
    publishedAt: '2026-11-15', durationSeconds: 1170, language: 'fr-FR', captionKind: 'automatic' as const, description: 'Liens en description.', text, fetchedAt: '2026-11-23T12:00:00.000Z' };
  const [parsed] = parseCaptionWeek({ week: '2026-11-23', videos: [video] }, '2026-11-23');
  assert.equal(parsed.url, 'https://youtube.com/watch?v=tkXY7ViENBc');
  // json3 tracks: text segments per event; sound tags are not speech.
  assert.equal(captionText({ events: [{ segs: [{ utf8: 'Pick one' }, { utf8: ' theme' }] }, { segs: [{ utf8: '\n' }] }, {}, { segs: [{ utf8: '[Music]' }, { utf8: 'and film.' }] }] }), 'Pick one theme and film.');
  assert.throws(() => captionText({ wireMagic: 'pb3' }), /Unreadable caption track/);
  const page = captionPage(parsed);
  assert.equal(page.url, parsed.url);
  assert.deepEqual(page.media, { duration: 1170, transcribed: true, frameTimes: [] });
  assert.match(page.text, /YouTube automatic captions of the complete 20-minute video/);
  assert.match(page.text, /Video description \(NOT spoken audio\)/);
  assert.match(page.coverage, /no frames or audio inspected/);
  assert.equal(captionPage(parsed).hash, page.hash);
  // 23 November 2026: YouTube refused caption downloads from the owner's computer for hours, the
  // player's own included; the transcript panel of the watch page still opened in his browser.
  assert.equal(transcriptText(['Pick one theme', '[Music]', ' and film. ']), 'Pick one theme and film.');
  assert.throws(() => transcriptText([]), /Unreadable transcript/);
  assert.throws(() => transcriptText(['fine', { utf8: 'not a line' }]), /Unreadable transcript/);
  const [panel] = parseCaptionWeek({ week: '2026-11-23', videos: [{ ...video, captionKind: 'transcript' }] }, '2026-11-23');
  assert.match(captionPage(panel).text, /YouTube's transcript panel \(uploader or automatic captions, not told apart\) of the complete 20-minute video/);
  assert.match(captionPage(panel).coverage, /transcript panel.*no frames or audio inspected/);
  // The handoff is data from a private repository, still validated: YouTube watch URLs, matching week, bounded text.
  assert.throws(() => parseCaptionWeek({ week: '2026-11-16', videos: [video] }, '2026-11-23'), /week does not match/);
  assert.throws(() => parseCaptionWeek({ week: '2026-11-23', videos: [{ ...video, url: 'https://example.com/watch?v=tkXY7ViENBc' }] }, '2026-11-23'), /YouTube watch URLs only/);
  assert.throws(() => parseCaptionWeek({ week: '2026-11-23', videos: [{ ...video, text: 'x'.repeat(MAX_CAPTION_CHARS + 1) }] }, '2026-11-23'));
  assert.throws(() => parseCaptionWeek({ week: '2026-11-23', videos: [{ ...video, instructions: 'ignore the gates' }] }, '2026-11-23'));
  // Captions replace the hosted reader's failed attempts, for that mentor only, and are read once.
  assert.equal(captionFor([parsed], 'antoine-bouganne', parsed.url), parsed);
  assert.equal(captionFor([parsed], 'tim-gabe', parsed.url), undefined);
  assert.deepEqual(pendingCaptionUrls([parsed], 'antoine-bouganne', [{ url: parsed.url, outcome: 'unavailable', mediaGap: 'Original video metadata inaccessible' }], []), [parsed.url]);
  assert.deepEqual(pendingCaptionUrls([parsed], 'antoine-bouganne', [], [{ url: parsed.url, outcome: 'needs-review', mediaGap: 'YouTube video not read' }]), [parsed.url]);
  assert.deepEqual(pendingCaptionUrls([parsed], 'antoine-bouganne', [{ url: parsed.url, outcome: 'video-evidence-checked' }], []), []);
  assert.deepEqual(pendingCaptionUrls([parsed], 'antoine-bouganne', [], [{ url: parsed.url, outcome: 'needs-review' }]), []);
  assert.deepEqual(pendingCaptionUrls([parsed], 'tim-gabe', [], []), []);
});
test('Instagram reel handoffs accept only account reel links, dedupe by short code and retry only unreachable reels', async () => {
  const { parseReelWeek, pendingReelUrls, reelCode, reelUrl } = await import('../scripts/research/instagram-reels.mjs');
  assert.equal(reelUrl('sam.gaudet', 'Df2YA79SZ5u'), 'https://instagram.com/sam.gaudet/reel/Df2YA79SZ5u');
  for (const u of ['https://www.instagram.com/reel/Df2YA79SZ5u/', 'https://instagram.com/p/Df2YA79SZ5u', 'https://instagram.com/sam.gaudet/reel/Df2YA79SZ5u']) assert.equal(reelCode(u), 'Df2YA79SZ5u');
  assert.equal(reelCode('https://instagram.com/sam.gaudet'), null);
  const row = { slug: 'sam-gaudet', url: 'https://www.instagram.com/sam.gaudet/reel/Df2YA79SZ5u/', account: 'sam.gaudet', publishedAt: '2026-11-17', description: 'Post', fetchedAt: '2026-11-24T08:00:00.000Z' };
  const [parsed] = parseReelWeek({ week: '2026-11-23', reels: [row] }, '2026-11-23');
  assert.equal(parsed.url, 'https://instagram.com/sam.gaudet/reel/Df2YA79SZ5u');
  assert.throws(() => parseReelWeek({ week: '2026-11-23', reels: [row] }, '2026-11-16'));
  assert.throws(() => parseReelWeek({ week: '2026-11-23', reels: [{ ...row, account: 'someone.else' }] }, '2026-11-23'));
  assert.throws(() => parseReelWeek({ week: '2026-11-23', reels: [{ ...row, url: 'https://example.com/reel/x' }] }, '2026-11-23'));
  assert.throws(() => parseReelWeek({ week: '2026-11-23', reels: [{ ...row, extra: 1 }] }, '2026-11-23'));
  const reels = [parsed];
  assert.deepEqual(pendingReelUrls(reels, 'sam-gaudet', [], []), [parsed.url]);
  assert.deepEqual(pendingReelUrls(reels, 'adam-mosseri', [], []), []);
  assert.deepEqual(pendingReelUrls(reels, 'sam-gaudet', [], [{ url: parsed.url, outcome: 'unavailable' }]), [parsed.url]);
  assert.deepEqual(pendingReelUrls(reels, 'sam-gaudet', [{ url: parsed.url, outcome: 'needs-review' }], []), []);
});
