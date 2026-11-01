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
export type Page = { url: string; title: string; text: string; hash: string; coverage: string; links: string[] };
async function download(value: string): Promise<{ url: string; html: string; type: string }> {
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
    if (result.status !== 200 || !/text\/html|application\/xhtml\+xml|text\/plain|(?:rss|atom)\+xml/i.test(result.type)) throw new Error(`Source inaccessible (${result.status})`);
    return { url, html: result.html, type: result.type };
  }
  throw new Error('Too many source redirects');
}
export function extractPage(url: string, html: string): Page {
  const $ = load(html), title = $('title').first().text().trim();
  const links = [...new Set($('a[href]').map((_, a) => {
    try { return canonical(new URL($(a).attr('href')!, url).href); } catch { return ''; }
  }).get().filter(Boolean))].slice(0, 200);
  $('script,style,nav,footer,header,aside,form,noscript,svg').remove();
  const root = $('article').first().length ? $('article').first() : $('main').first().length ? $('main').first() : $('body');
  root.find('p,div,li,h1,h2,h3,br,tr').append('\n');
  const full = root.text().replace(/[\t\r ]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
  if (full.length < 180 || /^(?:enable javascript|just a moment|access denied)/i.test(title)) throw new Error('No readable source body');
  // Never claim full transcript inspection after truncation. Fetch bytes stay in
  // memory only; the repository and durable cache retain paraphrases and hashes.
  const text = full.slice(0, 70000);
  return { url: canonical(url), title, text, hash: digest(full), links,
    coverage: full.length > text.length ? `First ${text.length} of ${full.length} extracted characters; partial text, no video watched.` : 'Extracted public page text; no audio or video watched; scripts and navigation excluded.' };
}
export async function fetchPage(url: string) { const result = await download(url); return extractPage(result.url, result.html); }
