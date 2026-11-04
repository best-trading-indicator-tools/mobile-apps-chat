import test from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../src/app/api/source-post/[id]/route';
import { parseSourcePost } from '../src/lib/source-post';

const id = '2083151437337333914';
const raw = {
  __typename: 'Tweet', id_str: id, text: 'A workflow &amp; a useful result.', created_at: '2026-07-31T13:23:00.000Z',
  user: { name: 'Short Form Savages', screen_name: 'shortformsavage', profile_image_url_https: 'https://pbs.twimg.com/profile_images/avatar.jpg' },
  mediaDetails: [
    { type: 'photo', media_url_https: 'https://pbs.twimg.com/media/example.jpg', original_info: { width: 1080, height: 1920 } },
    { type: 'video', media_url_https: 'https://pbs.twimg.com/media/poster.jpg', original_info: { width: 1080, height: 1920 },
      video_info: { variants: [
        { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/playlist.m3u8' },
        { content_type: 'video/mp4', bitrate: 256000, url: 'https://video.twimg.com/low.mp4' },
        { content_type: 'video/mp4', bitrate: 2176000, url: 'https://video.twimg.com/original.mp4' },
        { content_type: 'video/mp4', bitrate: 9999999, url: 'https://evil.example/track.mp4' },
      ] } },
  ],
};
const request = new Request(`https://gimmethesauce.com/api/source-post/${id}`, {
  headers: { Authorization: 'Bearer private-test-value', Cookie: 'private-test-cookie', 'X-Provider-Key': 'private-test-key' },
});

test('native post data preserves authorship, photos and the best public MP4 without unknown fields', () => {
  const post = parseSourcePost({ ...raw, privateMetadata: 'not-for-display' }, id)!;
  assert.equal(post.url, `https://x.com/shortformsavage/status/${id}`);
  assert.equal(post.text, 'A workflow & a useful result.');
  assert.deepEqual(post.media.map(item => item.type), ['photo', 'video']);
  assert.equal(post.media[1].url, 'https://video.twimg.com/original.mp4');
  assert.equal(post.media[1].width, 1080);
  assert.equal(post.truncated, false);
  assert.ok(!JSON.stringify(post).includes('privateMetadata'));
  assert.equal(parseSourcePost({ ...raw, note_tweet: { id: '123' } }, id)?.truncated, true);
  for (const value of [{ ...raw, id_str: '20' }, { ...raw, possibly_sensitive: true }, { ...raw, created_at: 'invalid' }, { ...raw, __typename: 'TweetTombstone' }, { text: '<script>bad</script>' }]) {
    assert.equal(parseSourcePost(value, id), null);
  }
  const unsafe = parseSourcePost({ ...raw, user: { ...raw.user, profile_image_url_https: 'https://localhost/a' }, mediaDetails: [{ ...raw.mediaDetails[0], media_url_https: 'https://pbs.twimg.com.evil.example/a.jpg' }] }, id)!;
  assert.equal(unsafe.author.avatar, undefined);
  assert.deepEqual(unsafe.media, []);
});

test('post API requests a fixed public provider without forwarding any user credentials or context', async () => {
  const original = globalThis.fetch;
  const calls: { url: string; options?: RequestInit }[] = [];
  globalThis.fetch = async (input, options) => {
    calls.push({ url: String(input), options });
    return Response.json(raw);
  };
  try {
    const response = await GET(request, { params: Promise.resolve({ id }) });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Cache-Control')!, /s-maxage=300/);
    assert.deepEqual((await response.json()).post, parseSourcePost(raw, id));
    assert.equal(calls.length, 1);
    assert.equal(new URL(calls[0].url).origin, 'https://cdn.syndication.twimg.com');
    assert.equal(new URL(calls[0].url).searchParams.get('id'), id);
    assert.equal(calls[0].options?.credentials, 'omit');
    assert.equal(calls[0].options?.redirect, 'error');
    assert.equal(calls[0].options?.headers, undefined);
    assert.equal(calls[0].options?.body, undefined);
    assert.ok(!JSON.stringify(calls).includes('private-test'));
    for (const invalid of ['../private', 'https://localhost/a', '20?url=secret', '1'.repeat(21)]) {
      assert.equal((await GET(request, { params: Promise.resolve({ id: invalid }) })).status, 400);
    }
    assert.equal(calls.length, 1);
  } finally { globalThis.fetch = original; }
});

test('deleted, protected, mismatched and failed source responses are not cached or served as stale posts', async () => {
  const original = globalThis.fetch;
  try {
    for (const body of [{}, { __typename: 'TweetTombstone' }, { ...raw, id_str: '20' }, { ...raw, possibly_sensitive: true }]) {
      globalThis.fetch = async () => Response.json(body);
      const response = await GET(request, { params: Promise.resolve({ id }) });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
      assert.ok(!(await response.json()).post);
    }
    globalThis.fetch = async () => { throw new Error('Provider timeout'); };
    const response = await GET(request, { params: Promise.resolve({ id }) });
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
  } finally { globalThis.fetch = original; }
});
