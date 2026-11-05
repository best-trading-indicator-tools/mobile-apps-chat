export type TrialBenchmark = { category: string; region: string; plan: string; median: number; p25: number; p75: number; p90: number };
export const BENCHMARK_SOURCE = 'https://adapty.io/state-of-paywalls/';
export const BENCHMARK_PERIOD = 'October 2025–September 2026';
export type InstallBenchmark = { category: string; value: number };
export const SUBSCRIPTIONS_SOURCE = 'https://adapty.io/state-of-in-app-subscriptions-report/';

export function parseInstallBenchmarks(skill: string): InstallBenchmark[] {
  const section = skill.split('### Install LTV (12-month, global median)')[1]?.split('### Trial impact')[0];
  if (!section) throw new Error('Canonical install LTV table is missing.');
  const rows = [...section.matchAll(/^\| ([^|]+) \| \$([\d.]+) \|$/gm)].map(match => ({ category: match[1].trim(), value: Number(match[2]) }));
  if (rows.length !== 8 || rows.some(row => !Number.isFinite(row.value) || row.value <= 0)) throw new Error('Invalid install LTV benchmarks.');
  return rows;
}

// Read the same canonical report as the subscription mentor; no copied numeric table.
export function parseTrialBenchmarks(skill: string): TrialBenchmark[] {
  const start = skill.indexOf('### C. Trial → paid conversion');
  const end = skill.indexOf('### D.', start);
  if (start < 0 || end < 0) throw new Error('The canonical trial benchmark table is missing.');
  let plan = 'All plans';
  const regions = ['US', 'Europe', 'APAC', 'LATAM', 'MEA', 'All'];
  const rows: TrialBenchmark[] = [];
  for (const line of skill.slice(start, end).split('\n')) {
    const heading = line.match(/^\*\*(All plans|Weekly|Monthly|Annual)\*\*$/);
    if (heading) plan = heading[1];
    if (!line.startsWith('| ') || line.startsWith('| Category')) continue;
    const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
    if (cells.length !== 7) continue;
    for (let i = 1; i < cells.length; i++) {
      if (cells[i] === '—') continue;
      const values = cells[i].match(/^([\d.]+) \(([\d.]+)–([\d.]+); p90 ([\d.]+)\)$/);
      if (!values) throw new Error('Unexpected canonical trial benchmark format.');
      const [median, p25, p75, p90] = values.slice(1).map(Number);
      if (![p25, median, p75, p90].every(Number.isFinite) || !(0 <= p25 && p25 <= median && median <= p75 && p75 <= p90 && p90 <= 100)) throw new Error('Invalid benchmark percentiles.');
      rows.push({ category: cells[0], region: regions[i - 1], plan, median, p25, p75, p90 });
    }
  }
  if (rows.length < 200) throw new Error('Incomplete canonical trial benchmark table.');
  return rows;
}

export function benchmarkCategory(category: string, supported: string[]) {
  const normalize = (value: string) => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');
  const key = normalize(category);
  const alias: Record<string, string> = { artanddesign: 'Graphics & Design', photography: 'Photo & Video', videoplayersandeditors: 'Photo & Video' };
  return supported.find(item => normalize(item) === key) || alias[key] || '';
}

export function benchmarkPosition(value: number, b: TrialBenchmark) {
  return value < b.p25 ? 'Below the 25th percentile' : value < b.median ? 'Below the median' : value < b.p75 ? 'Between the median and 75th percentile' : value < b.p90 ? 'Between the 75th and 90th percentiles' : 'At or above the 90th percentile';
}
