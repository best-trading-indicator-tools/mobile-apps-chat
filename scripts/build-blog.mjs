import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { load, JSON_SCHEMA } from 'js-yaml';
import { z } from 'zod';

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
}).strict();
const posts = [];
const dates = new Map();
// One article per Paris day from November 27, 2026 (SEO overhaul B1). Earlier dates kept their two articles.
const ONE_PER_DAY_FROM = '2026-11-27';
// Keyword-first title rule (docs/blog-editorial.md) applies to articles written after the overhaul.
const TITLE_RULE_FROM = '2026-12-03';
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
console.log('Validated ' + posts.length + ' articles and their mentor links.');
