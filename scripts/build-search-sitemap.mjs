import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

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
// The sitemap route adds articles whose Paris publication date has arrived.
await writeFile('src/data/search-paths.generated.json', JSON.stringify([...paths].sort()) + '\n');
await rm('public/sitemap.xml', { force: true }); // Clean the previous static sitemap in existing checkouts.
console.log(`Prepared ${paths.size} public page paths for the sitemap.`);
