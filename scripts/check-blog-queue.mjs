import { readFile } from 'node:fs/promises';

const posts = JSON.parse(await readFile(new URL('../src/data/blog.generated.json', import.meta.url), 'utf8'));
const parisDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
const cursor = new Date(parisDate + 'T00:00:00Z');

for (let offset = 0; offset <= 4; offset++) {
  const date = cursor.toISOString().slice(0, 10);
  const edition = posts.filter(post => post.date === date);
  console.log(date + '   ' + edition.length + '/2   ' + edition.map(post => post.slug).join(', '));
  if (edition.length !== 2) process.exitCode = 1;
  cursor.setUTCDate(cursor.getUTCDate() + 1);
}
