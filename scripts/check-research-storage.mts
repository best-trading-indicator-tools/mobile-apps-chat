import { get, head, put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { fetchPage } from './research/sources.mjs';
if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('Storage check runs in Actions');
const hash = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 12);
for (const path of ['research-progress/v1/revenue/2026-11.json', 'research-history/v1/revenue.json', 'research-budget/v1/2026-11.json']) {
  const metadata = await head(path);
  for (const identity of [false, true]) {
    const result = await get(path, { access: 'private', useCache: false, ...(identity ? { headers: { 'accept-encoding': 'identity' } } : {}) });
    if (!result || result.statusCode !== 200) throw new Error('Missing diagnostic state');
    const body = await new Response(result.stream).text();
    console.log(JSON.stringify({ path, identity, matchesHead: result.blob.etag === metadata.etag, getEtag: result.blob.etag, headEtag: metadata.etag, encoding: result.headers.get('content-encoding'), contentHash: hash(body), bytes: body.length }));
  }
}
const path = `research-storage-tests/${process.env.GITHUB_RUN_ID}.json`;
const initial = JSON.stringify({ sample: 'Public diagnostic data. '.repeat(300), revision: 1 });
await put(path, initial, { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' });
const read = await get(path, { access: 'private', useCache: false, headers: { 'accept-encoding': 'identity' } });
if (!read || read.statusCode !== 200) throw new Error('Probe read failed');
await read.stream.cancel();
await put(path, initial.replace('"revision":1', '"revision":2'), { access: 'private', addRandomSuffix: false, allowOverwrite: true, ifMatch: read.blob.etag, contentType: 'application/json' });
console.log('Conditional overwrite with identity encoding succeeded. No model/search calls.');
const post = await fetchPage('https://x.com/marclou/status/2105247559690416317');
console.log(JSON.stringify({ publicPost: post.url, characters: post.text.length, coverage: post.coverage }));
