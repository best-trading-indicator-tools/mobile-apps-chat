import { createHash } from 'node:crypto';
import { BlobNotFoundError, get, head, put } from '@vercel/blob';
import { load } from 'cheerio';

const origin = 'https://gimmethesauce.com';
const key = '5d25e5adcc62f242bb4a1dbd84caef97';
const checkpoint = 'seo/indexnow-submitted-v1.json';
// Bing gates the checkpoint. IndexNow engines are meant to share submissions,
// but a direct POST to each one gives its own receipt in the job log. Those are
// best effort: a failure is logged and never blocks the Bing submission.
const otherEngines = {
  Yandex: 'https://yandex.com/indexnow',
  Seznam: 'https://search.seznam.cz/indexnow',
  Naver: 'https://searchadvisor.naver.com/indexnow',
  Yep: 'https://indexnow.yep.com/indexnow',
};
const keyLocation = `${origin}/${key}.txt`;
function submit(endpoint, urlList) {
  return fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }), signal: AbortSignal.timeout(30000),
  });
}

async function getLive(url) {
  const response = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { 'User-Agent': 'GimmeTheSauce-SearchCheck/1.0' },
  });
  if (response.status !== 200) throw new Error(`${url} returned HTTP ${response.status}`);
  return response.text();
}

const xml = load(await getLive(origin + '/sitemap.xml'), { xmlMode: true });
const urls = xml('urlset > url > loc').map((_, node) => xml(node).text()).get();
if (!urls.includes(origin + '/') || new Set(urls).size !== urls.length) throw new Error('Invalid production sitemap.');
for (const url of urls) {
  const parsed = new URL(url);
  if (parsed.origin !== origin || parsed.search || parsed.hash || parsed.username || parsed.password) {
    throw new Error('Unexpected URL in production sitemap.');
  }
}
if ((await getLive(origin + '/' + key + '.txt')).trim() !== key) throw new Error('Live IndexNow key mismatch.');

// Use the storage API's version for conditional writes. A CDN response can carry a representation-specific ETag.
const version = await head(checkpoint).catch(error => {
  if (error instanceof BlobNotFoundError) return null;
  throw error;
});
const saved = version ? await get(checkpoint, { access: 'private', useCache: false }) : null;
if (version && saved?.statusCode !== 200) throw new Error('Could not read the previous submission.');
const previous = saved ? await new Response(saved.stream).json() : {};
const current = {};
async function fingerprint(url) {
  const $ = load(await getLive(url));
  const canonical = $('link[rel="canonical"]').attr('href');
  if (!canonical || new URL(canonical, origin).href !== url || /\b(?:noindex|none)\b/i.test($('meta[name="robots" i]').attr('content') || '')) {
    throw new Error(`Sitemap page is no longer indexable: ${url}`);
  }
  const structuredData = $('script[type="application/ld+json"]').map((_, el) => $(el).text()).get();
  // [data-search-ignore] marks blocks that change on every page when one page is released (the
  // three newest articles beside the newsletter form). Counting them resubmitted every article
  // each night: 14.2K IndexNow URLs in a month for a 500-URL site, and Bing crawled none of them.
  $('script, style, template, noscript, [role="dialog"], [data-search-ignore]').remove();
  const body = $('main').length ? $('main') : $('body');
  const content = [ $('title').text(), $('meta[name="description" i]').attr('content'),
    body.text().replace(/\s+/g, ' ').trim(), body.find('a[href]').map((_, el) => $(el).attr('href')).get(), structuredData ];
  current[url] = createHash('sha256').update(JSON.stringify(content)).digest('hex');
}
for (let start = 0; start < urls.length; start += 4) {
  await Promise.all(urls.slice(start, start + 4).map(fingerprint));
}
const changes = [...new Set([...urls, ...Object.keys(previous)])].filter(url => current[url] !== previous[url]);
if (!changes.length) {
  console.log(`Checked ${urls.length} live pages. No changes to submit.`);
} else {
  for (let start = 0; start < changes.length; start += 10000) {
    const urlList = changes.slice(start, start + 10000);
    const [response, ...others] = await Promise.allSettled([
      submit('https://www.bing.com/indexnow', urlList),
      ...Object.values(otherEngines).map(endpoint => submit(endpoint, urlList)),
    ]);
    Object.keys(otherEngines).forEach((name, index) => {
      const result = others[index];
      console.log(result.status === 'fulfilled'
        ? `${name} IndexNow returned HTTP ${result.value.status} for ${urlList.length} URLs.`
        : `${name} IndexNow unavailable: ${result.reason?.message || result.reason}`);
    });
    if (response.status === 'rejected') throw response.reason;
    console.log(`Bing IndexNow returned HTTP ${response.value.status} for ${urlList.length} URLs.`);
    if (response.value.status === 202) {
      console.log('URL batch received. Key verification pending. The next run will retry.');
      process.exit(0);
    }
    if (response.value.status !== 200) throw new Error('IndexNow submission failed. The previous checkpoint is intact.');
  }
  await put(checkpoint, JSON.stringify(current), {
    access: 'private', addRandomSuffix: false, allowOverwrite: !!saved,
    ...(version ? { ifMatch: version.etag } : {}), contentType: 'application/json',
  });
  console.log(`Saved the accepted submission. ${changes.filter(url => new URL(url).pathname.startsWith('/blog/')).length} changed article URLs.`);
}
