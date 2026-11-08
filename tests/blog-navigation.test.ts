import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { readPublishedArticles } from '../src/lib/blog-catalog';
import { articleTopics, isReleasedBlogLink, mentorFieldNotes } from '../src/lib/blog-navigation';
import { publicationDay } from '../src/lib/blog-calendar';
import { proxy } from '../src/proxy';
import { personaContext } from '../src/lib/integrations/context';
import { markdownLinks, internalLinkError } from '../scripts/lib/blog-links.mjs';

test('Paris release boundaries keep queued articles, mentor guides and thin topics private', () => {
  const before = readPublishedArticles(publicationDay(new Date('2026-11-04T22:59:59Z')));
  const after = readPublishedArticles(publicationDay(new Date('2026-11-04T23:00:00Z')));
  assert.deepEqual(articleTopics(before).map(topic => topic.slug), ['acquisition']);
  assert.deepEqual(articleTopics(after).map(topic => topic.slug), ['acquisition', 'activation']);
  assert.equal(isReleasedBlogLink('/blog/reminder-permission-denominator#example', before), false);
  assert.equal(isReleasedBlogLink('/blog/reminder-permission-denominator', after), true);
  assert.equal(isReleasedBlogLink('/blog/topics/activation', before), false);
  assert.equal(isReleasedBlogLink('/blog/topics/activation', after), true);
  assert.equal(isReleasedBlogLink('/blog/unknown', after), false);
  assert.deepEqual(mentorFieldNotes(before, 'jesse-venticinque'), []);
  assert.equal(mentorFieldNotes(after, 'jesse-venticinque').length, 1);
  assert.equal(isReleasedBlogLink('/blog/topics/app-review', readPublishedArticles('2026-11-07')), false);
  assert.equal(isReleasedBlogLink('/blog/topics/app-review', readPublishedArticles('2026-11-08')), true);
});

test('integration context returns canonical URLs for released mentor guides', () => {
  const expected = mentorFieldNotes(readPublishedArticles(), 'adapty-subscriptions');
  const context = personaContext({ slug: 'adapty-subscriptions', question: 'trial conversion', mode: 'normal' });
  assert.deepEqual(context.fieldNotes, expected);
  assert.ok(expected.every(note => note.url.startsWith('https://gimmethesauce.com/blog/')));
});

test('unreleased topic, article and cover requests return non-cacheable 404s', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-04T12:00:00Z') });
  for (const path of ['/blog/topics/activation', '/blog/topics/app-review', '/blog/topics/unknown', '/blog/reminder-permission-denominator', '/blog-art/small/reminder-permission-denominator.webp']) {
    const response = proxy(new NextRequest('https://localhost' + path), { waitUntil() {} } as never);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
  }
  assert.equal(proxy(new NextRequest('https://localhost/blog/topics/acquisition'), { waitUntil() {} } as never).headers.get('x-middleware-next'), '1');
});

test('link audit resolves reference links, skips code, and rejects unsafe canonical variants', () => {
  assert.deepEqual(markdownLinks('[Guide][g]\n\n[g]: /blog/real\n\n`[fake](/blog/typo)`\n\n![cover](/image.webp)'), ['/blog/real']);
  const post = { slug: 'source', mentors: ['mentor'] };
  const catalog = { posts: [{ slug: 'real' }], topics: [], paths: ['/blog'] };
  assert.equal(internalLinkError('/blog/real', post, catalog), null);
  for (const href of ['/blog/typo', '/blog/real/', '/blog/real?draft=1', 'https://gimmethesauce.com/blog/real', '/chat/wrong', '/blog/topics/empty']) {
    assert.ok(internalLinkError(href, post, catalog), href);
  }
});
