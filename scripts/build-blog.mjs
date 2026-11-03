import { readFile, readdir, writeFile } from 'node:fs/promises';
import { load, JSON_SCHEMA } from 'js-yaml';
import { z } from 'zod';

const root = new URL('../content/blog/', import.meta.url);
const roster = JSON.parse(await readFile(new URL('../content/roster.json', import.meta.url), 'utf8'));
const mentors = new Set(roster.map(person => person.slug));
const schema = z.object({
  title: z.string().trim().min(10),
  summary: z.string().trim().min(30),
  date: z.iso.date(),
  audience: z.enum(['App makers', 'SaaS makers', 'App and SaaS makers']),
  topic: z.string().trim().min(3),
  mentors: z.array(z.string().refine(slug => mentors.has(slug), 'Unknown mentor')).min(1).max(2),
  cta: z.string().trim().min(8),
  prompt: z.string().trim().min(40),
}).strict();
const posts = [];
const dates = new Map();
for (const file of (await readdir(root)).filter(f => f.endsWith('.md')).sort()) {
  const slug = file.slice(0, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid article slug: ' + slug);
  const raw = (await readFile(new URL(file, root), 'utf8')).replaceAll('\r\n', '\n');
  const parts = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(raw);
  if (!parts) throw new Error('Missing article metadata: ' + file);
  const meta = schema.safeParse(load(parts[1], { schema: JSON_SCHEMA }));
  if (!meta.success) throw new Error(file + ': ' + meta.error.message);
  const data = meta.data;
  const body = parts[2].trim();
  if (!/^## /m.test(body) || !/\]\(https:\/\//.test(body)) throw new Error('Missing article sections or source link: ' + file);
  if (new Set(data.mentors).size !== data.mentors.length) throw new Error('Duplicate mentor: ' + file);
  if (posts.some(post => post.title.toLowerCase() === data.title.toLowerCase())) throw new Error('Duplicate article title: ' + file);
  const count = (dates.get(data.date) || 0) + 1;
  if (count > 2) throw new Error('More than two articles scheduled for ' + data.date);
  dates.set(data.date, count);
  posts.push({ slug, ...data, body });
}
posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
await writeFile(new URL('../src/data/blog.generated.json', import.meta.url), JSON.stringify(posts) + '\n');
const calendar = Object.fromEntries(posts.map(post => [post.slug, post.date]));
await writeFile(new URL('../src/data/blog-calendar.generated.json', import.meta.url), JSON.stringify(calendar) + '\n');
console.log('Validated ' + posts.length + ' articles and their mentor links.');
