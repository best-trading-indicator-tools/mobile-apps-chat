import 'server-only';
import { load } from 'cheerio';
import dashboards from '@/data/mentor-revenue-sources.json';
import type { RevenueLast30Days } from './founders';

type Reading = Pick<RevenueLast30Days, 'amount' | 'asOf'>;
type Dashboard = { source: string; scope: string; handle?: string; snapshot: Reading };
const sources: Readonly<Partial<Record<string, Dashboard>>> = dashboards;
const day = 86_400_000;

function recent(reading: Reading | null, now: number): reading is Reading {
  if (!reading || !Number.isFinite(reading.amount)) return false;
  const age = now - Date.parse(reading.asOf + 'T00:00:00Z');
  return age >= 0 && age < 2 * day;
}

function trustReading(markdown: string, dashboard: Dashboard): Reading | null {
  const handle = markdown.match(/^- Founder: \[[^\]\n]+\]\(https:\/\/trustmrr\.com\/founder\/([\w-]+)\)$/im)?.[1];
  if (handle?.toLowerCase() !== dashboard.handle) return null;
  const verified = markdown.split(/^## Verification Sources\s*$/m)[1]?.split(/^## /m)[0];
  const synced = verified?.match(/^- Revenue last synced: (\d{4}-\d{2}-\d{2})T/im)?.[1];
  const revenue = markdown.split(/^## Revenue\s*$/m)[1]?.split(/^#/m)[0];
  const amount = revenue?.match(/^\| Last 30 days \| \$(\d[\d,]*(?:\.\d{2})?) \|$/m)?.[1];
  return synced && amount ? { amount: Number(amount.replaceAll(',', '')), asOf: synced } : null;
}

function marcReading(html: string, asOf: string): Reading | null {
  const $ = load(html);
  // Marc groups startups that publish sales in their own list. The other list
  // includes exits, inactive projects and startups without published amounts.
  const cards = $('#startups ul').first().children('li');
  if (!cards.length) return null;
  const products = new Set<string>();
  let total = 0;
  for (const card of cards) {
    const name = $(card).find('h3').first().text().trim();
    const amount = $(card).text().match(/\$(\d[\d,]*(?:\.\d{2})?)\s*\/mo\s+in the last 30 days/i)?.[1];
    if (!name || products.has(name) || !amount) return null;
    products.add(name);
    total += Number(amount.replaceAll(',', ''));
  }
  return { amount: total, asOf };
}

// Only fetch the reviewed dashboard URLs. Never send chat text, keys or cookies.
export async function readMentorRevenue(slug: string, now = Date.now(), fetcher = fetch): Promise<RevenueLast30Days | null> {
  if (!Object.hasOwn(sources, slug)) return null;
  const dashboard = sources[slug]!;
  let reading: Reading | null = null;
  try {
    const response = await fetcher(dashboard.source + (dashboard.handle ? '.md' : ''), {
      redirect: 'error', next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500),
    });
    if (response.ok) {
      const body = await response.text();
      const observed = response.headers.get('date');
      const observedAt = observed ? Date.parse(observed) : now;
      reading = dashboard.handle ? trustReading(body, dashboard)
        : marcReading(body, new Date(observedAt).toISOString().slice(0, 10));
      if (!reading) return null;
    }
  } catch { /* A dated snapshot can cover a brief source outage. */ }
  if (!recent(reading, now) || reading.asOf < dashboard.snapshot.asOf) reading = dashboard.snapshot;
  return recent(reading, now) ? { ...reading, scope: dashboard.scope, source: dashboard.source } : null;
}
