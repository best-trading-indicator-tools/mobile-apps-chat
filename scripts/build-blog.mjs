import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { load, JSON_SCHEMA } from 'js-yaml';
import { z } from 'zod';
import { clearsBar, searches } from './keyword-demand.mjs';

const root = new URL('../content/blog/', import.meta.url);
const art = new URL('../public/blog-art/', import.meta.url);
await mkdir(new URL('small/', art), { recursive: true });
const roster = JSON.parse(await readFile(new URL('../content/roster.json', import.meta.url), 'utf8'));
const mentors = new Set(roster.map(person => person.slug));
const topics = JSON.parse(await readFile(new URL('../content/blog-topics.json', import.meta.url), 'utf8'));
const sections = new Set(topics.map(topic => topic.slug));
const schema = z.object({
  title: z.string().trim().min(10),
  summary: z.string().trim().min(30),
  date: z.iso.date(),
  updated: z.iso.date().optional(),
  audience: z.enum(['App makers', 'SaaS makers', 'App and SaaS makers']),
  topic: z.string().trim().min(3),
  section: z.string().refine(slug => sections.has(slug), 'Unknown topic guide'),
  guideNote: z.string().trim().min(30),
  imageAlt: z.string().trim().min(12),
  imageCaption: z.string().trim().min(20),
  related: z.array(z.string()).max(2).default([]),
  mentors: z.array(z.string().refine(slug => mentors.has(slug), 'Unknown mentor')).min(1).max(2),
  cta: z.string().trim().min(8),
  prompt: z.string().trim().min(40),
  // Optional reader questions answered in the article; rendered as a visible FAQ and FAQPage data.
  faq: z.array(z.object({ question: z.string().trim().min(8).max(160), answer: z.string().trim().min(20).max(600) }).strict()).max(6).optional(),
  // The measured search query the article is written for, from content/seo-keywords.json.
  keyword: z.string().trim().min(3).optional(),
}).strict();
const posts = [];
const dates = new Map();
// One article per Paris day from November 27, 2026 (SEO overhaul B1). Earlier dates kept their two articles.
const ONE_PER_DAY_FROM = '2026-11-27';
// Keyword-first title rule (docs/blog-editorial.md) applies to articles written after the overhaul.
const TITLE_RULE_FROM = '2026-12-03';
// Demand rule (docs/blog-editorial.md, "Demand first"). On December 4, 2026, 42 of the 60 queries the
// published articles aimed at had no measurable searches and the rest averaged under 100 a month, so
// 56 articles earned 41 Google impressions in 28 days. Later articles must name a measured keyword.
const KEYWORD_RULE_FROM = '2026-12-05';
const demand = JSON.parse(await readFile(new URL('../content/seo-keywords.json', import.meta.url), 'utf8'));
const words = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
function checkKeyword(file, slug, data) {
  const fix = ' Pick an open "article" keyword with `npm run blog:keywords`, or measure a new one (docs/blog-editorial.md, "Demand first").';
  if (!data.keyword) throw new Error(file + ': articles dated ' + KEYWORD_RULE_FROM + ' or later need `keyword` in the front matter.' + fix);
  const entry = demand.keywords.find(item => item.keyword === data.keyword.toLowerCase());
  if (!entry) throw new Error(file + ': keyword "' + data.keyword + '" is not in content/seo-keywords.json.' + fix);
  if (!clearsBar(entry, demand)) {
    throw new Error(file + ': "' + entry.keyword + '" has ' + searches(entry) + ' searches a month at difficulty ' + entry.difficulty + '; an article needs at least ' + demand.minVolume + ' searches and a difficulty of ' + demand.maxDifficulty + ' or less.' + fix);
  }
  if (entry.target && entry.target !== '/blog/' + slug) {
    throw new Error(file + ': "' + entry.keyword + '" already belongs to ' + entry.target + '. Improve that page instead of writing a second one for the same search.' + fix);
  }
  if (entry.kind !== 'article') throw new Error(file + ': "' + entry.keyword + '" is kept for a ' + entry.kind + ' page, not an article.' + fix);
  if (!entry.target) {
    throw new Error(file + ': in content/seo-keywords.json, set "status": "live" and "target": "/blog/' + slug + '" on "' + entry.keyword + '" in the same commit, so no second article takes it.');
  }
  const title = words(data.title);
  const missing = words(entry.keyword).filter(word => !title.includes(word) && !title.includes(word + 's'));
  if (missing.length) throw new Error(file + ': the title must contain the keyword "' + entry.keyword + '" (missing: ' + missing.join(', ') + ').');
}
for (const file of (await readdir(root)).filter(f => f.endsWith('.md')).sort()) {
  const slug = file.slice(0, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid article slug: ' + slug);
  const raw = (await readFile(new URL(file, root), 'utf8')).replaceAll('\r\n', '\n');
  const parts = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(raw);
  if (!parts) throw new Error('Missing article metadata: ' + file);
  const meta = schema.safeParse(load(parts[1], { schema: JSON_SCHEMA }));
  if (!meta.success) throw new Error(file + ': ' + meta.error.message);
  const data = meta.data;
  if (data.updated && data.updated < data.date) throw new Error('Update predates publication: ' + file);
  const body = parts[2].trim();
  if (!/^## /m.test(body) || !/\]\(https:\/\//.test(body)) throw new Error('Missing article sections or source link: ' + file);
  if (new Set(data.mentors).size !== data.mentors.length) throw new Error('Duplicate mentor: ' + file);
  if (posts.some(post => post.title.toLowerCase() === data.title.toLowerCase())) throw new Error('Duplicate article title: ' + file);
  const count = (dates.get(data.date) || 0) + 1;
  const limit = data.date >= ONE_PER_DAY_FROM ? 1 : 2;
  if (count > limit) throw new Error('More than ' + limit + ' article(s) scheduled for ' + data.date);
  if (data.date >= TITLE_RULE_FROM && (data.title.length > 62 || data.title.trim().endsWith('?'))) {
    throw new Error('Title must start with the target query, stay under ~60 characters and not be a question: ' + file);
  }
  if (data.date >= KEYWORD_RULE_FROM) checkKeyword(file, slug, data);
  dates.set(data.date, count);
  const cover = fileURLToPath(new URL(slug + '.webp', art));
  const { width, height, format } = await sharp(cover).metadata();
  if (format !== 'webp' || width < 1200 || width * 9 !== height * 16 || (await stat(cover)).size > 400000) {
    throw new Error('Cover must be 16:9 WebP, at least 1200px wide, and under 400 KB: ' + slug);
  }
  await sharp(cover).resize(640).webp({ quality: 80 }).toFile(fileURLToPath(new URL('small/' + slug + '.webp', art)));
  posts.push({ slug, ...data, body, image: { src: '/blog-art/' + slug + '.webp', small: '/blog-art/small/' + slug + '.webp', width, height } });
}
for (const post of posts) {
  if (post.related.some(slug => slug === post.slug || !posts.some(other => other.slug === slug)) || new Set(post.related).size !== post.related.length) {
    throw new Error('Invalid related article: ' + post.slug);
  }
}
posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
await writeFile(new URL('../src/data/blog.generated.json', import.meta.url), JSON.stringify(posts) + '\n');
const calendar = Object.fromEntries(posts.map(post => [post.slug, post.date]));
for (const topic of topics) {
  const dates = posts.filter(post => post.section === topic.slug).map(post => post.date).sort();
  if (dates.length >= 2) calendar['topics/' + topic.slug] = dates[1];
}
await writeFile(new URL('../src/data/blog-calendar.generated.json', import.meta.url), JSON.stringify(calendar) + '\n');
// A keyword marked as used by an article must point at an article that exists.
for (const entry of demand.keywords) {
  if (entry.target?.startsWith('/blog/') && !posts.some(post => '/blog/' + post.slug === entry.target)) {
    throw new Error('content/seo-keywords.json: "' + entry.keyword + '" points at ' + entry.target + ', which is not an article.');
  }
}
console.log('Validated ' + posts.length + ' articles and their mentor links.');
