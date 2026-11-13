// Daily editorial review: where blog and tool visitors come from, per DataFast.
// Usage: node scripts/blog-performance.mjs [days=28]
// Needs a DataFast account token in DATAFAST_TOKEN. In the cloud editorial session the
// network proxy injects it, so any placeholder value works there.
// Prints aggregate counts only: no visitor IDs, query text or message content.
import { readFile } from 'node:fs/promises';

const days = Number(process.argv[2] || 28);
const token = process.env.DATAFAST_TOKEN || 'dft_proxy';
const api = 'https://datafa.st/api/v1';
const searchSources = ['Google', 'Bing', 'DuckDuckGo', 'Yahoo', 'Ecosia', 'Brave', 'ChatGPT', 'Perplexity', 'Claude', 'Gemini', 'Copilot'];

async function get(path, params = {}) {
  const url = new URL(api + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(30000) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.status === 'error') throw new Error(`${path} failed: ${body.error?.message || response.status}`);
  return body.data;
}

const [site] = await get('/admin/websites').then(list => list.filter(w => w.domain === 'gimmethesauce.com'));
if (!site) throw new Error('gimmethesauce.com is not in this DataFast account.');
const parisDay = offset => {
  const date = new Date(Date.now() - offset * 86400000);
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(date);
};
const window = (span) => ({ websiteId: site._id || site.id, startAt: parisDay(span), endAt: parisDay(0), timezone: 'Europe/Paris' });

const posts = JSON.parse(await readFile(new URL('../src/data/blog.generated.json', import.meta.url), 'utf8'));
const released = posts.filter(post => post.date <= parisDay(0));
const isContent = path => path.startsWith('/blog') || path.startsWith('/tools');

for (const span of [days, 7]) {
  const range = window(span);
  console.log(`\n## Last ${span} days (${range.startAt} to ${range.endAt}, Paris)`);
  const [overview] = await get('/analytics/overview', { ...range, fields: 'visitors,sessions,bounce_rate' });
  const referrers = await get('/analytics/referrers', { ...range, fields: 'referrer,visitors', limit: 20 });
  console.log(`Site visitors: ${overview.visitors}, sessions ${overview.sessions}, bounce ${overview.bounce_rate}%`);
  console.log('Top sources: ' + referrers.slice(0, 8).map(r => `${r.referrer} ${r.visitors}`).join(' · '));

  const contentPages = (await get('/analytics/pages', { ...range, fields: 'path,visitors', limit: 1000 })).filter(r => isContent(r.path));
  console.log(`Blog and tool pages with visitors: ${contentPages.length}; visitors on those pages: ${contentPages.reduce((s, r) => s + r.visitors, 0)}`);
  for (const row of contentPages.slice(0, 15)) console.log(`  ${row.visitors}\t${row.path}`);

  console.log('Search and AI-assistant sources landing on blog or tool pages:');
  let searchTotal = 0;
  for (const source of searchSources) {
    const rows = (await get('/analytics/pages', { ...range, filter_referrer: source, fields: 'path,visitors', limit: 200 })).filter(r => isContent(r.path));
    const total = rows.reduce((s, r) => s + r.visitors, 0);
    searchTotal += total;
    if (total) console.log(`  ${source}: ${total} (${rows.slice(0, 5).map(r => `${r.path} ${r.visitors}`).join(', ')})`);
  }
  if (!searchTotal) console.log('  none');

  const goals = await get('/analytics/goals', { ...range, limit: 50 });
  const pick = name => goals.find(g => g.goal === name) || { completions: 0, visitors: 0 };
  console.log(['article_view', 'content_mentor_click', 'tool_interacted', 'chat_started']
    .map(name => `${name} ${pick(name).completions} (${pick(name).visitors} visitors)`).join(' · '));
}

const ages = released.map(post => Math.round((Date.parse(parisDay(0)) - Date.parse(post.date)) / 86400000));
console.log(`\nReleased articles: ${released.length}; median age ${ages.sort((a, b) => a - b)[Math.floor(ages.length / 2)] ?? 0} days; queued: ${posts.length - released.length}`);
