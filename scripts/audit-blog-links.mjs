import { readFile } from 'node:fs/promises';
import { markdownLinks, internalLinkError } from './lib/blog-links.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const [posts, topics, staticPaths, guidePaths] = await Promise.all([read('../src/data/blog.generated.json'), read('../content/blog-topics.json'), read('../src/data/search-paths.generated.json'), read('../src/data/guide-paths.generated.json')]);
const paths = [...staticPaths, ...guidePaths];
const dateArg = process.argv.indexOf('--date');
const today = dateArg < 0 ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date()) : process.argv[dateArg + 1];
if (!/^\d{4}-\d{2}-\d{2}$/.test(today || '') || new Date(today).toISOString().slice(0, 10) !== today) throw new Error('Use --date YYYY-MM-DD');
const published = posts.filter(post => post.date <= today);
const incoming = new Map(published.map(post => [post.slug, new Set()]));
const relatedIncoming = new Map(published.map(post => [post.slug, new Set()]));
const errors = [];
let withheld = 0;
for (const post of posts) {
  for (const href of markdownLinks(post.body)) {
    const error = internalLinkError(href, post, { posts, topics, paths });
    if (error) errors.push(`${post.slug}: ${href} — ${error}`);
    if (post.date > today || !href.startsWith('/blog/')) continue;
    const slug = href.split('#')[0].slice('/blog/'.length);
    if (incoming.has(slug)) incoming.get(slug).add(post.slug);
    else if (slug.startsWith('topics/')) {
      if (published.filter(post => post.section === slug.slice(7)).length < 2) withheld++;
    } else withheld++;
  }
  if (post.date <= today) for (const slug of post.related) relatedIncoming.get(slug)?.add(post.slug);
}
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Internal links valid across ${posts.length} articles. Paris edition: ${today}; ${published.length} published; ${withheld} future body links withheld.`);
for (const post of published) console.log(`${post.slug}: ${incoming.get(post.slug).size} incoming body / ${relatedIncoming.get(post.slug).size} related / ${post.mentors.length} mentor page(s)`);
const review = published.filter(post => incoming.get(post.slug).size === 0).map(post => post.slug);
console.log('Review for a useful contextual incoming link (not a link quota): ' + (review.join(', ') || 'none'));
console.log('Active topic guides: ' + (topics.filter(topic => published.filter(post => post.section === topic.slug).length >= 2).map(topic => topic.slug).join(', ') || 'none'));
