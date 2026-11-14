import test from 'node:test';
import assert from 'node:assert/strict';
import daily from '../content/research/mobile-takeaway-daily.json';
import { canonicalUrl, issueLinks, issueNotes, parseIssue, NEWS_SCOPE } from '../scripts/research/mobile-takeaway.mjs';
import { isPlatformNewsQuestion, retrieveMarketingKnowledge, sharedMarketingDocuments } from '../src/lib/marketing-knowledge';

const ISSUE = 'https://themobiletakeaway.com/i/2026-11-13-the-mobile-takeaway';
// Shortened copies of the three layouts the newsletter has used since August 2026.
const current = `<title>Apple opens subscription bundles — The Mobile Takeaway</title>
<p>Apple is accepting early access requests.</p>
<h2>Platform</h2><table><tr><td width="16">&#8226; </td><td valign="top"><strong>Google replaces Gemini Flash with Gemini 4 Hydrogen</strong> <a href="https://9to5google.com/2026/11/12/gemini/?utm_source=rss">9to5Google</a><br>Google dropped the Flash branding.</td></tr></table>
<h2>Business</h2><table><tr><td width="16">&#8226; </td><td valign="top"><strong>PetMira leads September growth</strong><br>ScreensDesign reports PetMira revenue jumped 400%.<div><div>Risers chart</div><span>affiliate</span></div></td></tr></table>
<div style="background:#f8fafc;border-left:3px solid #cbd5e1;padding:12px"><table><tr><td><a href="https://www.youtube.com/watch?v=cU9uOHRWDmE"><img src="https://img.youtube.com/vi/cU9uOHRWDmE/mqdefault.jpg"></a></td><td><span>▶ YouTube</span><span> · 71 min</span><div style="font-size:12px;color:#64748b;margin-top:5px">David Senra</div><div style="font-size:13px;font-weight:700"><a href="https://www.youtube.com/watch?v=cU9uOHRWDmE">Vlad Tenev on the $500M phone call that saved Robinhood</a></div></td></tr></table>
<div><strong>Key takeaway:</strong> Robinhood’s survival hinged on a $500 million investment from Ribbit Capital.</div>
<div>&#8226; Robinhood’s revenue grew from $200 million in 2019.</div>
<div><em>Why it matters:</em> Founders need pre-negotiated emergency levers.</div>
<div><strong>Worth it:</strong> Yes.</div><div><a href="https://www.youtube.com/watch?v=cU9uOHRWDmE">Watch on YouTube →</a></div></div>
<h2>The next issue, in your inbox.</h2><table><tr><td width="16">&#8226; </td><td><strong>Signup</strong> ignored</td></tr></table>`;
const august = `<h2>Monetization</h2><ul><li><strong>Apple drops per-install fees in revised EU rules</strong> <a href="https://mobiledevmemo.com/eu-rules/">Mobile Dev Memo</a><br>
The Core Technology Fee is replaced by a 5% commission.</li></ul>
<div style="background:#fff5f5;border-left:3px solid #dc2626;"><table><tr><td><a href="https://www.youtube.com/watch?v=vZXn_BSi5AE"><img src="https://img.youtube.com/vi/vZXn_BSi5AE/mqdefault.jpg"></a></td>
<td><div><span>&#9654; YouTube</span> <span>App Masters</span></div><div style="font-size:13px;font-weight:700;">We’ve Tested 100s of Paywalls. Here’s What Actually Converts.</div></td></tr></table>
<div><strong>Key takeaway:</strong> Steve P. Young increased trial activations by moving the paywall before sign-up.
<div><div>&#8226; 94% of users saw the paywall after the flip.</div></div></div></div>`;
const september = `<h2>Business</h2><div style="border-left:3px solid #cbd5e1"><table><tr><td><img src="https://img.youtube.com/vi/TAHAlGH_DK0/mqdefault.jpg"></td><td><span>▶ YouTube</span><span> · 60 min</span><div style="margin-top:5px">My First Million</div><div style="font-weight:700">How I launched a marketplace with no buyers</div></td></tr></table><div><strong>Key takeaway:</strong> Whatnot pivoted to live-streamed collectibles.</div></div>`;

test('parses the current, September and August issue layouts', () => {
  const issue = parseIssue(current, ISSUE);
  assert.equal(issue.date, '2026-11-13');
  assert.equal(issue.subject, 'Apple opens subscription bundles');
  assert.deepEqual(issue.news.map(n => [n.section, n.headline, n.source]), [
    ['Platform', 'Google replaces Gemini Flash with Gemini 4 Hydrogen', '9to5Google'],
    ['Business', 'PetMira leads September growth', 'The Mobile Takeaway'],
  ]);
  assert.equal(issue.news[0].url, 'https://9to5google.com/2026/11/12/gemini/', 'tracking parameters are removed');
  assert.equal(issue.news[1].summary, 'ScreensDesign reports PetMira revenue jumped 400%.', 'nested promotional charts are not part of the summary');
  const [video] = issue.media;
  assert.deepEqual([video.channel, video.duration, video.kind, video.title], ['David Senra', '71 min', 'video', 'Vlad Tenev on the $500M phone call that saved Robinhood']);
  assert.match(video.keyTakeaway!, /Ribbit Capital/);
  assert.deepEqual(video.bullets, ['Robinhood’s revenue grew from $200 million in 2019.']);
  assert.equal(video.whyItMatters, 'Founders need pre-negotiated emergency levers.');

  const old = parseIssue(august, 'https://themobiletakeaway.com/i/2026-08-20-the-mobile-takeaway');
  assert.equal(old.news[0].headline, 'Apple drops per-install fees in revised EU rules');
  assert.equal(old.media[0].channel, 'App Masters');
  assert.equal(old.media[0].url, 'https://www.youtube.com/watch?v=vZXn_BSi5AE');
  assert.deepEqual(old.media[0].bullets, ['94% of users saw the paywall after the flip.']);

  const mid = parseIssue(september, 'https://themobiletakeaway.com/i/2026-09-22-the-mobile-takeaway');
  assert.equal(mid.media[0].url, 'https://www.youtube.com/watch?v=TAHAlGH_DK0', 'thumbnail id is the fallback link');
  assert.equal(mid.media[0].channel, 'My First Million');
});

test('notes are attributed, curated and scoped; archive links are issue pages only', () => {
  const notes = issueNotes(parseIssue(current, ISSUE), '2026-11-14');
  const video = notes.find(n => n.type === 'youtube')!;
  assert.equal(video.evidence, 'curated');
  assert.match(video.author, /David Senra; summarized by The Mobile Takeaway/);
  assert.match(video.coverage, /did not watch or hear/);
  assert.equal(video.activationScope, undefined);
  assert.ok(['robinhood', 'ribbit', 'senra'].every(name => video.activationTopics.includes(name)));
  const news = notes.filter(n => n.activationScope === NEWS_SCOPE);
  assert.equal(news.length, 2);
  assert.equal(news[1].url, `${ISSUE}#petmira-leads-september-growth`, 'an item without a link cites the issue');
  assert.equal(canonicalUrl('https://a.com/x?utm_source=rss&id=2#top'), 'https://a.com/x?id=2');
  assert.deepEqual(issueLinks('<a href="/i/2026-11-13-the-mobile-takeaway">x</a><a href="https://themobiletakeaway.com/archive">a</a><a href="https://evil.com/i/2026-11-13-the-mobile-takeaway">e</a>'), [ISSUE]);
});

test('the backfilled store covers the archive with unique, valid notes', () => {
  assert.ok(daily.issues.length >= 67 && daily.issues[0].date === '2026-08-13');
  const ids = new Set(daily.documents.map(n => n.id)), urls = new Set(daily.documents.map(n => n.url));
  assert.equal(ids.size, daily.documents.length);
  assert.equal(urls.size, daily.documents.length);
  for (const note of daily.documents) {
    assert.ok(note.url.startsWith('https://') && note.summary.length > 40 && /^\d{4}-\d{2}-\d{2}$/.test(note.publishedAt), note.id);
    assert.equal(note.evidence, 'curated');
  }
  const shared = new Set(sharedMarketingDocuments().map(n => n.id));
  assert.ok(daily.documents.every(n => shared.has(n.id)), 'daily notes join the shared library and its semantic index');
});

test('dated news answers "what is new" questions and stays out of how-to answers', () => {
  assert.ok(isPlatformNewsQuestion('What is new from Apple this week?'));
  assert.ok(isPlatformNewsQuestion('Any recent news about Google Play fees?'));
  assert.ok(!isPlatformNewsQuestion('How do I run Apple Search Ads?'));
  for (const question of ['How do I run Apple Search Ads?', 'How should I price my subscription?', 'Should I use a hard paywall?']) {
    assert.ok(retrieveMarketingKnowledge(question).every(n => n.activationScope !== NEWS_SCOPE), question);
  }
  const fees = retrieveMarketingKnowledge('Any recent news about Google Play fees?');
  assert.ok(fees.slice(0, 2).every(n => n.activationScope === NEWS_SCOPE && /google play|android/i.test(n.title + n.summary)));
  const apple = retrieveMarketingKnowledge('What is new from Apple this week?').filter(n => n.activationScope === NEWS_SCOPE);
  assert.ok(apple.length >= 2);
  assert.ok(apple[0].publishedAt! >= apple[1].publishedAt!, 'newest relevant news first');
});

test('a podcast summary is an extra note that never displaces reviewed research', () => {
  const gleam = retrieveMarketingKnowledge('How did Gleam AI grow?');
  assert.ok(gleam.some(n => n.id.startsWith('mobile-takeaway-') && /Gleam AI/.test(n.title)));
  for (const question of ['How can my SaaS go viral?', 'How should I price my subscription?', 'How do I find UGC creators for my app?']) {
    const notes = retrieveMarketingKnowledge(question);
    assert.ok(notes.filter(n => n.id.startsWith('mobile-takeaway-')).length <= 1, question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  assert.deepEqual(retrieveMarketingKnowledge('Write a TypeScript interface'), []);
});
