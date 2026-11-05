import { lookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import { BlockList, isIP } from 'node:net';
import { load } from 'cheerio';
import { digest } from './budget.mjs';

const blocked = new BlockList();
for (const [address, prefix] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]] as const) blocked.addSubnet(address, prefix, 'ipv4');
export function publicAddress(address: string) {
  return isIP(address) === 4 ? !blocked.check(address, 'ipv4') : /^[23][0-9a-f]{3}:/i.test(address) && !/^2001:db8:/i.test(address);
}
export function canonical(value: string) {
  const u = new URL(value);
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443') || isIP(u.hostname.replace(/[\[\]]/g, ''))
    || !u.hostname.includes('.') || /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(u.hostname) || /[\s“”‘’]/u.test(value)) throw new Error('Unsupported public source URL');
  u.hash = '';
  u.hostname = u.hostname.toLowerCase().replace(/^www\./, '');
  if (u.hostname === 'twitter.com') u.hostname = 'x.com';
  if (u.hostname === 'youtu.be') { const id = u.pathname.slice(1); u.hostname = 'youtube.com'; u.pathname = '/watch'; u.search = ''; u.searchParams.set('v', id); }
  for (const key of [...u.searchParams.keys()]) if (/^(utm_|ref$|s$|t$|si$|fbclid$|gclid$)/i.test(key)) u.searchParams.delete(key);
  if (u.hostname === 'x.com') u.search = '';
  return u.href.replace(/\/$/, '');
}
export type Page = { url: string; title: string; text: string; hash: string; coverage: string; links: string[];
  media?: { duration: number; transcribed: boolean; frameTimes: number[] }; images?: string[] };
async function download(value: string, allowJson = false, allowXml = false): Promise<{ url: string; html: string; type: string }> {
  let url = value;
  for (let redirects = 0; redirects < 5; redirects++) {
    canonical(url); // Validate without changing a publisher's routing/query.
    const u = new URL(url), addresses = await lookup(u.hostname, { all: true });
    if (!addresses.length || addresses.some(a => !publicAddress(a.address))) throw new Error('Source resolved to a non-public address');
    const address = addresses.find(a => a.family === 4) || addresses[0];
    const result = await new Promise<{ status: number; location?: string; html: string; type: string }>((resolve, reject) => {
      const req = httpsRequest(u, { headers: { 'User-Agent': 'SauceResearch/1.0 (+https://gimmethesauce.com)', Accept: 'text/html,application/xhtml+xml,text/plain,application/rss+xml,application/atom+xml' },
        // Pin the vetted DNS result through redirects to prevent rebinding.
        lookup: (_host, options, callback) => options.all ? callback(null, [address]) : callback(null, address.address, address.family),
      }, res => {
        const chunks: Buffer[] = []; let size = 0;
        res.on('data', (data: Buffer) => { size += data.length; if (size > 2_000_000) req.destroy(new Error('Source exceeds 2 MB')); else chunks.push(data); });
        res.on('end', () => resolve({ status: res.statusCode || 0, location: res.headers.location, html: Buffer.concat(chunks).toString('utf8'), type: res.headers['content-type'] || '' }));
        res.on('error', reject);
      });
      const timer = setTimeout(() => req.destroy(new Error('Source timeout')), 20000);
      req.on('error', reject); req.on('close', () => clearTimeout(timer)); req.end();
    });
    if ([301, 302, 303, 307, 308].includes(result.status) && result.location) { url = new URL(result.location, url).href; continue; }
    if (result.status !== 200 || !(/text\/html|application\/xhtml\+xml|text\/plain|(?:rss|atom)\+xml/i.test(result.type) || (allowJson && /application\/json/i.test(result.type)) || (allowXml && /(?:text|application)\/xml/i.test(result.type)))) throw new Error(`Source inaccessible (${result.status})`);
    return { url, html: result.html, type: result.type };
  }
  throw new Error('Too many source redirects');
}
export function extractSitemap(url: string, xml: string) {
  const $ = load(xml, { xml: true });
  // A changed sitemap layout must surface as a coverage gap, not zero new posts.
  if (!$.root().children().first().is('urlset') || $('sitemapindex').length) throw new Error('Expected a flat URL sitemap');
  const locations = $('urlset > url > loc').map((_, element) => $(element).text().trim()).get();
  if (!locations.length || locations.length > 2000) throw new Error('Unexpected sitemap size');
  const urls = [...new Set(locations.map(canonical))];
  return { url: canonical(url), urls, hash: digest(xml) };
}
export async function fetchSitemap(url: string) {
  const result = await download(url, false, true);
  return extractSitemap(result.url, result.html);
}
export function extractPage(url: string, html: string): Page {
  const $ = load(html), title = $('title').first().text().trim();
  const links = [...new Set($('a[href]').map((_, a) => {
    try { return canonical(new URL($(a).attr('href')!, url).href); } catch { return ''; }
  }).get().filter(Boolean))].slice(0, 200);
  // Publishers often put bylines/dates outside <article>. Preserve only explicit
  // page metadata; do not use the crawl date or dates from related-post lists.
  const metadata = [
    title ? `Page title: ${title}` : '',
    $('meta[name="author"]').attr('content') ? `Page author: ${$('meta[name="author"]').attr('content')}` : '',
    $('meta[property="article:published_time"]').attr('content') ? `Page published: ${$('meta[property="article:published_time"]').attr('content')}` : '',
  ].filter(Boolean).join('\n');
  $('script,style,nav,footer,header,aside,form,noscript,svg').remove();
  const root = $('article').first().length ? $('article').first() : $('main').first().length ? $('main').first() : $('body');
  root.find('p,div,li,h1,h2,h3,br,tr').append('\n');
  const body = root.text().replace(/[\t\r ]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
  if (body.length < 180 || /^(?:enable javascript|just a moment|access denied)/i.test(title)) throw new Error('No readable source body');
  // Never claim full transcript inspection after truncation. Fetch bytes stay in
  // memory only; the repository and durable cache retain paraphrases and hashes.
  const full = [metadata, body].filter(Boolean).join('\n');
  const text = full.slice(0, 70000);
  return { url: canonical(url), title, text, hash: digest(full), links,
    coverage: full.length > text.length ? `First ${text.length} of ${full.length} extracted characters; partial text, no video watched.` : 'Extracted public page text; no audio or video watched; scripts and navigation excluded.' };
}
export function extractPostEmbed(url: string, value: unknown): Page {
  const source = canonical(url), data = value as { url?: string; html?: string; author_name?: string; author_url?: string };
  const match = /^https:\/\/x\.com\/([a-z0-9_]+)\/status\/\d+$/i.exec(source);
  if (!match || typeof data?.html !== 'string' || !data.author_name || !data.author_url || !data.url
    || canonical(data.url).toLowerCase() !== source.toLowerCase()
    || canonical(data.author_url).toLowerCase() !== `https://x.com/${match[1].toLowerCase()}`) throw new Error('Post embed identity mismatch');
  const $ = load(data.html); $('script,style').remove();
  const block = $('blockquote').first(); block.find('p,br').append('\n');
  const body = block.text().replace(/[\t\r ]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
  if (body.length < 30) throw new Error('Empty original post embed');
  const text = `Author: ${data.author_name} (${data.author_url})\n${body}`.slice(0, 70000);
  return { url: source, title: `${data.author_name}: original public X post`, text, hash: digest(text), links: [],
    coverage: 'Official X public embedded post text only; may be truncated. Linked articles, media, threads and replies were not read.' };
}
export async function fetchPage(url: string) {
  const source = canonical(url);
  if (/^https:\/\/x\.com\/[a-z0-9_]+\/status\/\d+$/i.test(source)) {
    // Official public embed endpoint; no cookies, guest tokens or paid X API.
    // Useful for original text when the main page requires JavaScript/login.
    try {
      const endpoint = `https://publish.twitter.com/oembed?url=${encodeURIComponent(source.replace('https://x.com/', 'https://twitter.com/'))}&omit_script=true`;
      const result = await download(endpoint, true);
      return extractPostEmbed(source, JSON.parse(result.html));
    } catch { /* Public embed unavailable: try the ordinary public page. */ }
  }
  const result = await download(url); return extractPage(result.url, result.html);
}
