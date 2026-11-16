// Free live crawl of every sitemap URL: the errors Google Search Console and Bing
// Webmaster Tools report, found before they do. No paid call, no search-engine API.
//   npm run seo:health                 live site
//   npm run seo:health -- --base http://localhost:3000   a local production build
//   npm run seo:health -- --json       machine-readable report
// Exit code 1 when an error (not a warning) is found.

const ORIGIN = 'https://gimmethesauce.com';
const arg = name => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const base = (arg('--base') ?? ORIGIN).replace(/\/$/, '');
const asJson = process.argv.includes('--json');
const local = url => url.replace(ORIGIN, base);
const UA = 'Mozilla/5.0 (compatible; SauceSeoHealth/1.0; +https://gimmethesauce.com/about)';

const errors = [];
const warnings = [];
const notes = []; // length hints: Google and Bing still index these pages, so no automatic rewrite
const err = (url, issue) => errors.push({ url, issue });
const warn = (url, issue) => warnings.push({ url, issue });
const note = (url, issue) => notes.push({ url, issue });

async function get(url, method = 'GET') {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(local(url), { method, redirect: 'manual', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30_000) });
      const body = method === 'GET' && (res.headers.get('content-type') ?? '').includes('html') ? await res.text() : '';
      if (res.status >= 500 && attempt < 2) continue;
      return { status: res.status, headers: res.headers, body };
    } catch (e) {
      if (attempt === 2) return { status: 0, headers: new Headers(), body: '', error: String(e.cause?.code ?? e.message) };
    }
  }
}

async function pool(items, size, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (next < items.length) await fn(items[next++]); }));
}

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))?.slice(2).find(v => v !== undefined);
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const head = html => html.split(/<\/head>/i)[0];

// 1. robots.txt and the sitemap itself.
const robots = await get(ORIGIN + '/robots.txt');
if (robots.status !== 200) err(ORIGIN + '/robots.txt', `robots.txt returned ${robots.status}`);
const robotsText = robots.status === 200 ? await (await fetch(local(ORIGIN + '/robots.txt'))).text() : '';
const disallow = [];
for (const block of robotsText.split(/\n\s*\n/)) {
  if (!/user-agent:\s*\*/i.test(block)) continue;
  for (const m of block.matchAll(/^disallow:\s*(\S+)/gim)) disallow.push(m[1]);
}
const blocked = path => disallow.some(rule => rule.endsWith('$') ? path === rule.slice(0, -1) : path.startsWith(rule));
if (!/^sitemap:\s*https:\/\/gimmethesauce\.com\/sitemap\.xml\s*$/im.test(robotsText)) warn(ORIGIN + '/robots.txt', 'robots.txt does not declare the sitemap');

const sitemapRes = await fetch(local(ORIGIN + '/sitemap.xml'), { headers: { 'user-agent': UA } });
const sitemap = await sitemapRes.text();
if (sitemapRes.status !== 200 || !sitemap.includes('<urlset')) {
  err(ORIGIN + '/sitemap.xml', `sitemap returned ${sitemapRes.status} or is not a urlset`);
}
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1].trim()));
const pages = [...new Set(locs.filter(u => !/\.(webp|png|jpe?g|gif|svg)$/i.test(u)))];
const pageSet = new Set(pages);
if (pages.length > 50_000) err(ORIGIN + '/sitemap.xml', `${pages.length} URLs, over the 50,000 limit`);
if (Buffer.byteLength(sitemap) > 50 * 1024 * 1024) err(ORIGIN + '/sitemap.xml', 'sitemap over 50 MB');
const urlEntries = sitemap.split('<url>').slice(1).map(u => decode(u.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? ''));
const dupes = urlEntries.filter((u, i) => urlEntries.indexOf(u) !== i);
for (const u of new Set(dupes)) err(u, 'listed twice in the sitemap');
for (const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  if (Number.isNaN(Date.parse(m[1])) || Date.parse(m[1]) > Date.now() + 86_400_000) err(ORIGIN + '/sitemap.xml', `invalid or future lastmod ${m[1]}`);
}

// 2. Every sitemap page: status, indexability, canonical, title, description, h1.
const titles = new Map();
const descriptions = new Map();
const links = new Map(); // internal href -> first page that links to it
await pool(pages, 8, async url => {
  const u = new URL(url);
  if (u.origin !== ORIGIN) return err(url, `sitemap URL outside ${ORIGIN}`);
  if (u.search || u.hash) warn(url, 'sitemap URL has a query string or fragment');
  if (blocked(u.pathname)) err(url, 'in the sitemap but blocked by robots.txt');
  const res = await get(url);
  if (res.status === 0) return err(url, `fetch failed (${res.error})`);
  if (res.status >= 300 && res.status < 400) return err(url, `in the sitemap but redirects (${res.status}) to ${res.headers.get('location')}`);
  if (res.status !== 200) return err(url, `in the sitemap but returns ${res.status}`);
  if (/noindex/i.test(res.headers.get('x-robots-tag') ?? '')) err(url, 'in the sitemap but X-Robots-Tag noindex');
  if (!res.body) return;
  const h = head(res.body);
  for (const tag of h.match(/<meta[^>]+>/gi) ?? []) {
    const name = (attr(tag, 'name') ?? '').toLowerCase();
    if ((name === 'robots' || name === 'googlebot' || name === 'bingbot') && /noindex/i.test(attr(tag, 'content') ?? '')) err(url, `in the sitemap but <meta name="${name}"> noindex`);
    if (name === 'description') {
      const d = decode(attr(tag, 'content') ?? '').trim();
      if (!d) warn(url, 'empty meta description');
      else {
        if (d.length < 50) note(url, `meta description short (${d.length} chars)`);
        if (d.length > 165) note(url, `meta description long (${d.length} chars)`);
        descriptions.set(d, [...(descriptions.get(d) ?? []), url]);
      }
    }
  }
  if (!/<meta[^>]+name=["']description["']/i.test(h)) warn(url, 'no meta description');
  const canon = (h.match(/<link[^>]+rel=["']canonical["'][^>]*>/gi) ?? []).map(t => attr(t, 'href'));
  if (canon.length === 0) warn(url, 'no canonical link');
  else if (canon.length > 1) err(url, `${canon.length} canonical links`);
  else {
    const c = new URL(decode(canon[0]), ORIGIN).href.replace(/\/$/, '');
    if (c !== url.replace(/\/$/, '')) err(url, `canonical points elsewhere: ${c}`);
  }
  const title = decode(h.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim();
  if (!title) err(url, 'no <title>');
  else {
    if (title.length > 70) note(url, `title long (${title.length} chars)`);
    titles.set(title, [...(titles.get(title) ?? []), url]);
  }
  const h1 = (res.body.match(/<h1[\s>]/gi) ?? []).length;
  if (h1 === 0) warn(url, 'no <h1>');
  if (/<html[^>]*>/i.test(res.body) && !/<html[^>]+lang=/i.test(res.body)) warn(url, 'no lang on <html>');
  for (const m of res.body.matchAll(/<a\s[^>]*href=["']([^"'#]+)/gi)) {
    let href;
    try { href = new URL(decode(m[1]), url); } catch { continue; }
    if (href.origin !== ORIGIN && href.origin !== base) continue;
    if (/^\/(api|mcp|_next)\b/.test(href.pathname) || /\.(webp|png|jpe?g|gif|svg|txt|json|csv|xml|mjs|zip|pdf|mp4|mp3|html)$/i.test(href.pathname)) continue;
    const clean = ORIGIN + href.pathname.replace(/\/$/, '') || ORIGIN + '/';
    if (!links.has(clean)) links.set(clean, url);
  }
});
for (const [t, urls] of titles) if (urls.length > 1) warn(urls[0], `title shared by ${urls.length} pages: "${t.slice(0, 60)}" (${urls.slice(1, 4).map(u => u.replace(ORIGIN, '')).join(', ')})`);
for (const [, urls] of descriptions) if (urls.length > 1) warn(urls[0], `meta description shared by ${urls.length} pages (${urls.slice(1, 4).map(u => u.replace(ORIGIN, '')).join(', ')})`);

// 3. Internal links that are not in the sitemap: broken or redirecting links Google crawls anyway.
const extra = [...links.keys()].filter(l => !pageSet.has(l) && !pageSet.has(l + '/') && l !== ORIGIN && !blocked(new URL(l).pathname));
await pool(extra, 8, async link => {
  const res = await get(link);
  const from = links.get(link);
  if (res.status === 404 || res.status === 410) err(link, `broken internal link (${res.status}), linked from ${from.replace(ORIGIN, '') || '/'}`);
  else if (res.status >= 500 || res.status === 0) err(link, `internal link fails (${res.status || res.error}), linked from ${from.replace(ORIGIN, '') || '/'}`);
  else if (res.status >= 300 && res.status < 400) warn(link, `internal link redirects to ${res.headers.get('location')}, linked from ${from.replace(ORIGIN, '') || '/'}`);
  else if (res.status === 200 && !/noindex/i.test(res.headers.get('x-robots-tag') ?? '') && !/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(head(res.body))) warn(link, `indexable page linked from ${from.replace(ORIGIN, '') || '/'} but missing from the sitemap`);
});

const report = { checkedAt: new Date().toISOString(), base, sitemapUrls: pages.length, internalLinksOutsideSitemap: extra.length, errors, warnings, notes };
if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`SEO health ${base}: ${pages.length} sitemap URLs, ${extra.length} other internal links checked.`);
  console.log(`${errors.length} error(s), ${warnings.length} warning(s), ${notes.length} length note(s).`);
  const group = list => Object.entries(list.reduce((g, x) => { const k = x.issue.replace(/\(.*?\)|".*?"|\d+|https?:\S+|\/\S*/g, '…').trim(); (g[k] ??= []).push(x); return g; }, {}));
  for (const [label, list] of [['ERRORS', errors], ['WARNINGS', warnings]]) {
    if (!list.length) continue;
    console.log(`\n${label}`);
    for (const [kind, items] of group(list)) {
      console.log(`- ${kind}: ${items.length}`);
      for (const x of items.slice(0, 8)) console.log(`    ${x.url.replace(ORIGIN, '') || '/'}  ${x.issue}`);
      if (items.length > 8) console.log(`    … ${items.length - 8} more (use --json)`);
    }
  }
  if (notes.length) console.log(`\nNOTES (length only, no action unless Bing lists it): ${group(notes).map(([k, v]) => `${k} ${v.length}`).join('; ')}`);
}
process.exitCode = errors.length ? 1 : 0;
