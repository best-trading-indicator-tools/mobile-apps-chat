import test from 'node:test';
import assert from 'node:assert/strict';
import { socialIntent, cleanLiveSocial, liveSocialText } from '../src/lib/live-social';

test('live social intent catches "best videos in my niche this week" questions', () => {
  assert.deepEqual(socialIntent('what are the best tiktok videos in my app niche this week', { name: 'Cal AI', category: 'Health & Fitness' }),
    { query: 'Health & Fitness Cal AI', platforms: ['tiktok'], days: 7 });
  assert.deepEqual(socialIntent('top viral youtube shorts about calorie tracking this month'), { query: 'calorie tracking', platforms: ['youtube'], days: 30 });
  assert.equal(socialIntent('how should I price my annual plan?'), null);
  assert.equal(socialIntent('what is the best paywall layout?'), null);
});

test('live social results are validated before reaching mentors', () => {
  const ok = cleanLiveSocial({ status: 'found', checkedAt: '2026-12-08T08:00:00Z', query: 'calorie app', platforms: ['tiktok'], days: 7,
    posts: [{ platform: 'tiktok', url: 'https://www.tiktok.com/@a/video/1', author: 'a', text: 'hook', views: 1200, likes: 30, postedAt: '2026-12-06T10:00:00Z' }] });
  assert.ok(ok);
  assert.match(liveSocialText(ok!), /LIVE SOCIAL LOOKUP: found/);
  assert.equal(cleanLiveSocial({ ...ok, posts: [{ ...ok!.posts[0], url: 'https://evil.example/x' }] }), undefined);
});

test('a quota-exhausted lookup keeps its reason so the visitor can add their own Monid key', async () => {
  const { isMonidKey } = await import('../src/lib/live-social');
  assert.ok(isMonidKey('monid_live_Abc123def456'));
  assert.equal(isMonidKey('sk-123'), false);
  const quota = cleanLiveSocial({ status: 'unavailable', checkedAt: '2026-12-08T08:00:00Z', query: 'q', platforms: ['tiktok'], days: 7, posts: [], reason: 'quota', note: 'used up' });
  assert.equal(quota?.reason, 'quota');
});
