import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { load } from 'cheerio';

const origin = 'https://gimmethesauce.com';
const roster = JSON.parse(await readFile('content/roster.json', 'utf8'));
const paths = new Set();

// Match the public App Router tree before Next packages it for the host.
// Private groups and segments with explicit noindex metadata stay out.
async function discover(directory, segments) {
  const entries = await readdir(directory, { withFileTypes: true });
  let publicPage = false;
  for (const entry of entries.filter(e => /^(layout|page)\.tsx?$/.test(e.name))) {
    const source = await readFile(join(directory, entry.name), 'utf8');
    if (/\brobots\s*:\s*(?:\{[^}]*\bindex\s*:\s*false\b|['"][^'"]*\bnoindex\b)/s.test(source)) {
      if (entry.name.startsWith('layout.')) return;
      continue;
    }
    if (entry.name.startsWith('page.')) publicPage = true;
  }
  const route = '/' + segments.join('/');
  if (publicPage && route === '/chat/[slug]') {
    for (const person of roster) paths.add('/chat/' + person.slug);
  } else if (publicPage) paths.add(route);
  for (const entry of entries.filter(e => e.isDirectory())) {
    const name = entry.name;
    if (name === '[slug]' && route === '/chat') {
      await discover(join(directory, name), [...segments, name]);
      continue;
    }
    if (name === 'api' || name === 'mcp' || name === '(private)' || /^[\[_@.]/.test(name) || name.startsWith('(.')) continue;
    await discover(join(directory, name), name.startsWith('(') ? segments : [...segments, name]);
  }
}
await discover('src/app', []);
if (!paths.has('/')) throw new Error('The homepage is missing from the sitemap.');
const xml = load('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>', { xmlMode: true });
for (const path of [...paths].sort()) {
  xml('urlset').append(xml('<url/>').append(xml('<loc/>').text(new URL(path, origin).href)));
}
await writeFile('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' + xml.xml() + '\n');
console.log(`Generated a sitemap with ${paths.size} public pages.`);
