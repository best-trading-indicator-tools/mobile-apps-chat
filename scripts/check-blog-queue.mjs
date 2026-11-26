import { readFile } from 'node:fs/promises';

const posts = JSON.parse(await readFile(new URL('../src/data/blog.generated.json', import.meta.url), 'utf8'));
const parisDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
const cursor = new Date(parisDate + 'T00:00:00Z');

for (let offset = 0; offset <= 4; offset++) {
  const date = cursor.toISOString().slice(0, 10);
  const edition = posts.filter(post => post.date === date);
  // One article per Paris day since November 27, 2026 (docs/seo-overhaul.md, B1).
  const target = date >= '2026-11-27' ? 1 : 2;
  console.log(date + '   ' + edition.length + '/' + target + '   ' + edition.map(post => post.slug).join(', '));
  if (edition.length !== target) process.exitCode = 1;
  cursor.setUTCDate(cursor.getUTCDate() + 1);
}
