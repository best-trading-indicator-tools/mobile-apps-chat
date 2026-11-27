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

// Research source notes are static pages under public/research. Private community summaries carry
// <meta name="robots" content="noindex"> and stay out; the others join the sitemap with the review
// date they print ("Reviewed 4 November 2026").
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const notes = [];
for (const entry of await readdir('public/research', { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const html = await readFile(join('public/research', entry.name, 'source-notes.html'), 'utf8').catch(() => null);
  if (!html || /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
  const reviewed = /reviewed\s+(\d{1,2})\s+([a-z]+)\s+(\d{4})/i.exec(html);
  const month = reviewed ? MONTHS.indexOf(reviewed[2].toLowerCase()) : -1;
  if (month < 0) throw new Error(`public/research/${entry.name}/source-notes.html is indexable but prints no "Reviewed <day> <month> <year>" date for the sitemap.`);
  notes.push({ path: `/research/${entry.name}/source-notes.html`, lastModified: `${reviewed[3]}-${String(month + 1).padStart(2, '0')}-${reviewed[1].padStart(2, '0')}` });
}
await writeFile('src/data/source-notes.generated.json', JSON.stringify(notes.sort((a, b) => a.path.localeCompare(b.path))) + '\n');
await rm('public/sitemap.xml', { force: true }); // Clean the previous static sitemap in existing checkouts.
console.log(`Prepared ${paths.size} public page paths for the sitemap.`);
