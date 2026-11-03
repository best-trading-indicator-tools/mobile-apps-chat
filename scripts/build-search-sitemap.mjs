import { readFile, writeFile } from 'node:fs/promises';
import { load } from 'cheerio';

const origin = 'https://gimmethesauce.com';
const { routes } = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
const urls = [];
for (const [path, page] of Object.entries(routes)) {
  if (page.routeType !== 'page' || (page.initialStatus ?? 200) !== 200 || path.startsWith('/_')) continue;
  const file = path === '/' ? 'index' : path.slice(1);
  const $ = load(await readFile(`.next/server/app/${file}.html`, 'utf8'));
  const robots = $('meta[name="robots" i], meta[name="googlebot" i], meta[name="bingbot" i]')
    .map((_, tag) => $(tag).attr('content')).get().join(',');
  if (/\b(?:noindex|none)\b/i.test(robots)) continue;
  const url = new URL(path, origin);
  const canonical = $('link[rel="canonical"]').attr('href');
  if (!canonical) throw new Error(`Missing canonical URL for ${path}`);
  if (new URL(canonical, origin).href === url.href) urls.push(url.href);
}
if (!urls.includes(origin + '/')) throw new Error('The homepage is missing from the sitemap.');
const xml = load('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>', { xmlMode: true });
for (const url of urls.sort()) xml('urlset').append(xml('<url/>').append(xml('<loc/>').text(url)));
await writeFile('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' + xml.xml() + '\n');
console.log(`Generated a sitemap with ${urls.length} public pages.`);
