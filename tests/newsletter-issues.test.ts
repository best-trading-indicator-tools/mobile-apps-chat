import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import archive from '../content/newsletter/issues.json';
import { NextRequest } from 'next/server';
import { adjacentIssues, issueWebHtml, sentIssues } from '../src/lib/newsletter-issues';
import { proxy } from '../src/proxy';

const file = (number: number) => `content/newsletter/issues/${String(number).padStart(3, '0')}.html`;

test('the web version drops email-only parts, fills merge tags and keeps links on the site', () => {
  const raw = '<p>Hey {{first_name|there}},</p><div data-html-block="">&lt;table data-email-only="" role="presentation"&gt;&lt;tr&gt;&lt;td&gt;Quick favor: reply &amp;ldquo;sauce&amp;rdquo;&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;</div>'
    + '<div data-html-block="">&lt;a href="https://gimmethesauce.com/chat/marc-louvion" style="color:#ffffff"&gt;Ask&lt;/a&gt;</div><p data-email-only="">P.S. Hit reply.</p><p>{{unsubscribe_url}}</p>';
  const html = issueWebHtml(raw);
  assert.equal(html, '<p>Hey there,</p><a href="/chat/marc-louvion" style="color:#ffffff">Ask</a><p></p>');
});

test('only issues whose send time has passed are public', () => {
  const now = Date.now();
  for (const issue of sentIssues(now)) assert.ok(issue.sentAt && Date.parse(issue.sentAt) <= now);
  assert.equal(sentIssues(0).length, 0);
});

test('every archived issue has a safe body that links only to GimmeTheSauce', () => {
  const roster = JSON.parse(readFileSync('content/roster.json', 'utf8')) as { slug: string }[];
  const numbers = archive.issues.map(issue => issue.number);
  assert.equal(new Set(numbers).size, numbers.length);
  for (const issue of archive.issues) {
    assert.ok(existsSync(file(issue.number)), file(issue.number));
    assert.ok(issue.sentAt === null || !Number.isNaN(Date.parse(issue.sentAt)), `issue ${issue.number} sentAt`);
    for (const slug of issue.mentors) assert.ok(roster.some(persona => persona.slug === slug) && existsSync(`public/avatars/${slug}.jpg`), slug);
    const html = issueWebHtml(readFileSync(file(issue.number), 'utf8'));
    assert.doesNotMatch(html, /<script|<iframe|\son\w+=|javascript:/i, `issue ${issue.number} has active content`);
    assert.doesNotMatch(html, /\{\{|data-email-only|Quick favor/, `issue ${issue.number} leaks email-only text`);
    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) assert.match(href, /^\//, `issue ${issue.number} links off-site: ${href}`);
    assert.doesNotMatch(html, /darkugc|revenuecat/i);
  }
});

test('unsent or unknown issue URLs get a real 404 before Next streams a page', () => {
  const visit = (path: string) => proxy(new NextRequest('https://localhost' + path), { waitUntil() {} } as never);
  const unsent = archive.issues.filter(issue => !sentIssues().some(sent => sent.number === issue.number));
  for (const path of ['/newsletter/999', '/newsletter/abc', ...unsent.map(issue => '/newsletter/' + issue.number)]) {
    const response = visit(path);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
  }
  for (const issue of sentIssues()) assert.equal(visit('/newsletter/' + issue.number).headers.get('x-middleware-next'), '1');
  assert.equal(visit('/newsletter').headers.get('x-middleware-next'), '1');
});

test('every sent issue links to a neighbour, so no issue is reachable only from /newsletter', () => {
  const now = Date.now();
  const sent = sentIssues(now);
  for (const issue of sent) {
    const { older, newer } = adjacentIssues(issue.number, now);
    if (sent.length > 1) assert.ok(older || newer, `issue ${issue.number} has no neighbour`);
    if (older) assert.ok(older.number < issue.number && sent.includes(older));
    if (newer) assert.ok(newer.number > issue.number && sent.includes(newer));
  }
  const all = sentIssues(Number.MAX_SAFE_INTEGER);
  if (all.length > 1) {
    const [newest, next] = all;
    assert.equal(adjacentIssues(newest.number, Number.MAX_SAFE_INTEGER).older?.number, next.number);
    assert.equal(adjacentIssues(next.number, Number.MAX_SAFE_INTEGER).newer?.number, newest.number);
  }
});
