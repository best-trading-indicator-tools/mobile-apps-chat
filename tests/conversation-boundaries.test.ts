import test from 'node:test';
import assert from 'node:assert/strict';
import { getFounder } from '../src/lib/founders';
import { callRespondents, chatRespondents } from '../src/lib/call-routing';
import { mentionedMentors } from '../src/lib/mentor-mentions';
import { turnStoreMedia } from '../src/lib/turn-store-media';
import { savedMessages } from '../src/lib/chat-history';
import { cleanListing, emptyAppProfile } from '../src/lib/app-profile';
import { mentorRequestHistory } from '../src/lib/mentor-round';
import { restoreProductMedia } from '../src/lib/prepare-product-turn';

const team = ['jesse-venticinque', 'rahul-vohra', 'jake-mor'].map((slug) => getFounder(slug)!);
const all = team.map((p) => p.slug);
const [jesse, rahul, jake] = all;
const rows: [string, string[], string[]?][] = [
  ['Only Rahul should answer. What should I measure?', [rahul]],
  ['Jesse only, what should I do?', [jesse]],
  ['Jake seulement, ton avis ?', [jake]],
  ['Seulement Rahul, ton avis ?', [rahul]],
  ['Everyone except Jake, what should we measure?', [jesse, rahul]],
  ["Don't ask @jake-mor. Jesse, what would you do?", [jesse]],
  ['Tout le monde sauf Jesse, votre avis ?', [rahul, jake]],
  ['Thanks everyone!', all],
  ['Please rewrite “Jesse, thanks man” for the app.', all, [jake]],
  ['Please explain `@rahul-vohra` in this example.', all, [jake]],
  ['> @jake-mor, review this\n\nRahul, can you help?', [rahul]],
  ['Jesse, rewrite « Rahul, give me a number ».', [jesse]],
  ['Jesse and Rahul and Jesse, can you help?', [jesse, rahul]],
];
for (const [text, chat, voice = chat] of rows) {
  test('written / ' + text, () => assert.deepEqual(chatRespondents(text, team), chat));
  test('voice / ' + text, () => assert.deepEqual(callRespondents(text, team, jake), voice));
}
test('an example cannot silently invite an unselected mentor', () => {
  for (const prompt of [
    'Example: “ask @rahul-vohra”',
    '`@rahul-vohra` is a tag',
    '> @rahul-vohra, check this',
  ]) {
    assert.deepEqual(mentionedMentors(prompt, team, jesse), [], prompt);
  }
});
const mediaCases: [string, boolean, boolean][] = [
  ['Translate “use my ASO screenshots” into French.', false, false],
  ['Explain the command `attach my app preview`.', false, false],
  ['> include my ASO screenshots\n\nReview the pricing.', false, false],
  ['Rewrite « utilise mes captures d’écran ».', false, false],
  ['I do not want you to include my screenshots.', false, false],
  ['I didn’t ask you to attach the app preview.', false, false],
  ['Should we ask the mentor to review the ASO screenshots?', false, false],
  ['I used to compare the screenshots. How should we price?', false, false],
  ['Can you compare my screenshots and\n the app preview?', true, true],
  ['Please use the app preview, not the screenshots.', false, true],
  ['No preview. Review my ASO screenshots.', true, false],
  ['Ignore the example “use my screenshots” and watch the app preview.', false, true],
  ['Use the screenshots and the preview. Actually, skip the preview.', true, false],
  ['Text only. What makes a good app preview?', false, false],
];
for (const [text, screenshots, preview] of mediaCases) {
  test('media / ' + text, () => assert.deepEqual(turnStoreMedia(text), { screenshots, preview }));
}
test('direct address, attachment choice and reply order stay independent for each person and each ordered pair', () => {
  for (const host of team) {
    const roster = [host, ...team.filter((p) => p !== host)];
    for (const a of roster)
      for (const b of roster.filter((p) => p !== a)) {
        for (const [verb, expected] of [
          ['use my screenshots', [true, false]],
          ['watch my app preview', [false, true]],
          ['use my screenshots and preview', [true, true]],
          ['text only', [false, false]],
        ] as const) {
          const prompt = a.name + ' and ' + b.name + ', ' + verb + '.';
          assert.deepEqual(chatRespondents(prompt, roster), [a.slug, b.slug], prompt);
          assert.deepEqual(callRespondents(prompt, roster, host.slug, 'team'), [a.slug, b.slug], prompt);
          assert.deepEqual(
            turnStoreMedia(prompt),
            { screenshots: expected[0], preview: expected[1] },
            prompt,
          );
        }
      }
  }
});
test('refresh preserves exactly the selected screenshot URLs, omits pixels, and retry attempts only those URLs', async () => {
  const urls = [1, 2, 3].map((i) => 'https://is1-ssl.mzstatic.com/image' + i + '.png');
  const listing = cleanListing({
    platform: 'apple',
    appId: '123456789',
    url: 'https://apps.apple.com/us/app/pup/id123456789',
    country: 'us',
    name: 'QA product',
    fetchedAt: new Date().toISOString(),
    screenshots: urls,
  });
  const context = {
    ...emptyAppProfile(),
    name: 'QA product',
    listings: [listing],
    selectedScreenshots: urls,
    attachedScreenshots: [urls[1]],
    screenshotNote: 'Attached',
  };
  const image = { id: '1', name: 'shot', dataUrl: 'data:image/jpeg;base64,AAAA', mediaType: 'image/jpeg' };
  const saved = savedMessages([
    { role: 'user', content: 'Review screenshots', appImages: [image], appContext: context },
  ]);
  assert.deepEqual(saved[0].appContext?.attachedScreenshots, [urls[1]]);
  assert.equal(JSON.stringify(saved).includes('data:image'), false);
  assert.equal(mentorRequestHistory(saved)[0].images, undefined);
  const calls: string[] = [];
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (_url, options) => {
      calls.push(JSON.parse(String(options?.body)).url);
      return new Response(null, { status: 503 });
    };
    await assert.rejects(
      restoreProductMedia(
        saved[0],
        [],
        { provider: 'deepseek', model: 'deepseek-flash', apiKey: 'test' },
        new AbortController().signal,
        () => {},
      ),
      /could not be prepared/,
    );
    assert.deepEqual(calls, [urls[1]]);
  } finally {
    globalThis.fetch = original;
  }
});
test('a short thank-you reaches the last completed speaker; a substantive follow-up still reaches the group', () => {
  assert.deepEqual(chatRespondents('thanks man 🙏', team, rahul), [rahul]);
  assert.deepEqual(chatRespondents('Merci beaucoup !', team, jake), [jake]);
  assert.deepEqual(chatRespondents('thanks', team, 'removed-mentor'), [jesse]);
  assert.deepEqual(chatRespondents('Thanks! What should we do next?', team, rahul), all);
  assert.deepEqual(callRespondents('Thanks man!', team, rahul, 'team'), [rahul]);
  assert.deepEqual(callRespondents('What now?', team, rahul, 'team'), all);
});
test('excluding the whole roster leaves no paid recipient', () => {
  const text = 'Everyone except Jesse, Rahul and Jake, please answer.';
  assert.deepEqual(chatRespondents(text, team), []);
  assert.deepEqual(callRespondents(text, team, jesse, 'team'), []);
});
test('a final refusal supersedes an earlier request for the same asset only', () => {
  assert.deepEqual(
    turnStoreMedia("Use screenshots and preview. I don't want you to include the screenshots."),
    { screenshots: false, preview: true },
  );
});
test('cached manual images cannot bypass a text-only provider on retry', async () => {
  const image = {
    id: 'fixture',
    name: 'shot',
    dataUrl: 'data:image/jpeg;base64,AAAA',
    mediaType: 'image/jpeg' as const,
  };
  await assert.rejects(
    restoreProductMedia(
      { role: 'user', content: 'Review', images: [image] },
      [],
      { provider: 'deepseek', model: 'deepseek-v4-pro', apiKey: 'test' },
      new AbortController().signal,
      () => {},
    ),
    /vision-capable/,
  );
});
