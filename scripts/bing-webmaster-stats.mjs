// Prints Bing Webmaster Tools search stats for gimmethesauce.com in the job log.
// Runs after the IndexNow submission. Without BING_WEBMASTER_API_KEY it does nothing.
// Never fails the workflow: a stats outage must not block URL submission.
const key = process.env.BING_WEBMASTER_API_KEY;
const site = 'https://gimmethesauce.com/';
if (!key) {
  console.log('Bing Webmaster stats skipped: add the BING_WEBMASTER_API_KEY secret to enable them.');
  process.exit(0);
}

async function call(method) {
  const url = new URL(`https://ssl.bing.com/webmaster/api.svc/json/${method}`);
  url.searchParams.set('siteUrl', site);
  url.searchParams.set('apikey', key);
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${method} returned HTTP ${response.status}`);
  return (await response.json()).d || [];
}
const date = value => new Date(Number(String(value).match(/\d+/)?.[0] || 0)).toISOString().slice(0, 10);
const cutoff = Date.now() - 28 * 86400000;
const recent = rows => rows.filter(row => Number(String(row.Date).match(/\d+/)?.[0] || 0) >= cutoff);

async function section(title, run) {
  try {
    console.log(`\n## ${title}`);
    await run();
  } catch (error) {
    console.log(`Unavailable: ${error.message}`);
  }
}

await section('Traffic, last 28 days', async () => {
  const rows = recent(await call('GetRankAndTrafficStats'));
  const clicks = rows.reduce((sum, row) => sum + (row.Clicks || 0), 0);
  const impressions = rows.reduce((sum, row) => sum + (row.Impressions || 0), 0);
  console.log(`Clicks ${clicks}, impressions ${impressions}, days with data ${rows.length}`);
});

for (const [method, label] of [['GetPageStats', 'Pages'], ['GetQueryStats', 'Queries']]) {
  await section(`${label} by impressions, last 28 days (top 10)`, async () => {
    const totals = new Map();
    for (const row of recent(await call(method))) {
      const entry = totals.get(row.Query) || { impressions: 0, clicks: 0 };
      entry.impressions += row.Impressions || 0;
      entry.clicks += row.Clicks || 0;
      totals.set(row.Query, entry);
    }
    const top = [...totals].sort((a, b) => b[1].impressions - a[1].impressions).slice(0, 10);
    if (!top.length) console.log('none yet');
    for (const [name, t] of top) console.log(`${t.impressions}\t${t.clicks}\t${name}`);
  });
}

await section('Crawl and index, latest day', async () => {
  const rows = await call('GetCrawlStats');
  const last = rows.at(-1);
  if (!last) return console.log('none yet');
  console.log(`${date(last.Date)}: in index ${last.InIndex ?? 'n/a'}, crawled pages ${last.CrawledPages ?? 'n/a'}, crawl errors ${last.CrawlErrors ?? 'n/a'}`);
});
