// Runs in the founder refresh between "apply checked notes" and "validate". No paid call.
// If a mentor's reviewed decision scenarios stop retrieving their evidence because of this
// run's new notes, undo that mentor's notes (held for review) so the rest can publish.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, appendFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mentorsToHold, restoreBaselineEntry, withHeld, type Held } from './research/hold.mjs';

const BASELINE = 'content/research/mentor-quality-baseline.json', REPORT = 'output/founder-refresh/report.json';
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64_000_000 });
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const save = (path: string, value: unknown) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');

type Report = { mode: string; changed: string[]; held?: Held[]; people: { slug: string; proposals: { document: { url: string } }[] }[] };
let report = read(REPORT) as Report;

// The audit loads the generated founder modules and the blog catalog, so it runs in a fresh
// process after each rebuild. A crash leaves no file and stops this step, as validation would.
function scenarioFailures(): string[] {
  execFileSync('node', ['scripts/build-founders.mjs'], { stdio: 'inherit' });
  const output = join(mkdtempSync(join(tmpdir(), 'mentor-quality-')), 'report.json');
  spawnSync('node', ['--conditions=react-server', '--import', 'tsx', 'scripts/mentor-quality.mts', '--output', output], { stdio: ['ignore', 'ignore', 'inherit'] });
  return (read(output) as { failures: string[] }).failures;
}

execFileSync('node', ['scripts/build-blog.mjs'], { stdio: 'inherit' });
const held: Held[] = [];
// Holding one mentor cannot break another (each mentor is audited on its own library), so one
// round is normally enough; the bound only guards against a loop.
for (let round = 0; round < 3; round++) {
  const failures = scenarioFailures();
  const slugs = mentorsToHold(failures, report.changed.filter(slug => !held.some(h => h.slug === slug)));
  if (!slugs.length) break;
  const committed = JSON.parse(git('show', `HEAD:${BASELINE}`));
  for (const slug of slugs) {
    git('checkout', 'HEAD', '--', `content/founders/${slug}`);
    save(BASELINE, restoreBaselineEntry(read(BASELINE), committed, slug));
    held.push({ slug, reasons: failures.filter(f => f.startsWith(`${slug} #`)),
      urls: (report.people.find(p => p.slug === slug)?.proposals || []).map(p => p.document.url) });
  }
}

if (held.length) {
  report = withHeld(report, held);
  save(REPORT, report);
  // The dated copy is what gets committed. Keep it in step, or drop it when nothing is left to publish.
  const dated = git('status', '--porcelain', '--', 'content/research').split('\n').map(line => ({ status: line.slice(0, 2), path: line.slice(3) }))
    .filter(f => new RegExp(`^content/research/automated-${report.mode}-\\d{4}-\\d{2}-\\d{2}\\.json$`).test(f.path));
  for (const file of dated) {
    if (report.changed.length) save(file.path, report);
    else if (file.status === '??') rmSync(file.path);
    else git('checkout', 'HEAD', '--', file.path);
  }
  execFileSync('node', ['scripts/build-founders.mjs'], { stdio: 'inherit' });
}

const summary = held.length
  ? `\n## New notes held for review\n\n${held.map(h => `- ${h.slug}: ${h.urls.length} new note(s) held. ${h.reasons.join('; ')}`).join('\n')}\n\nThese notes outranked the mentor's reviewed evidence. The other ${report.changed.length} changed mentor(s) continue to validation.\n`
  : '\nNo new note displaced a mentor\'s reviewed evidence.\n';
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `held=${held.length}\n`);
console.log(summary);
