import test from 'node:test';
import assert from 'node:assert/strict';
import { sharePunchline, shareLink, sharePostText, shareHeading } from '../src/lib/share-card';

test('share punchline keeps the opening sentences without markdown or cut-off prices', () => {
  const reply = 'Your paywall makes the close button do a **three-second loading screen**. The calories aren’t the only thing being tracked at $6.99 a week.\n\nKeep the two-plan choice. Change the delay.';
  assert.equal(sharePunchline(reply), 'Your paywall makes the close button do a three-second loading screen. The calories aren’t the only thing being tracked at $6.99 a week.');
  assert.equal(sharePunchline('# Verdict\n\n[Cal AI](https://example.com) had 21 onboarding steps in February 2026. Four screens is not a flex.'), 'Cal AI had 21 onboarding steps in February 2026. Four screens is not a flex.');
});

test('share punchline skips short headings and caps long openings at a word boundary', () => {
  const long = `${'word '.repeat(80)}end.`;
  const quote = sharePunchline(`### Keep\n\n${long}`, 60);
  assert.ok(quote.length <= 60 && quote.endsWith('…') && !quote.includes('#'));
});

test('share links and post text carry the persona, roast mode and campaign tags only', () => {
  assert.equal(shareLink('zach-yadegari', 'roast', 'x'), 'https://gimmethesauce.com/chat/zach-yadegari?mode=roast&utm_source=share&utm_medium=x');
  assert.equal(shareLink('jack-friks', 'normal', 'download'), 'https://gimmethesauce.com/chat/jack-friks?utm_source=share&utm_medium=download');
  assert.match(sharePostText('Zach Yadegari', 'roast'), /roasted my product/);
  assert.equal(shareHeading('deep'), 'ADVICE FROM');
});
