import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assess, appendHistory, markdownReport, readHistory, snapshotSchema, type Snapshot } from '../src/lib/knowledge-health/report';

const arg = (name: string) => {
  const index = process.argv.indexOf(name);
  if (index < 0) return undefined;
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`${name} requires a value`);
  return value;
};
const output = arg('--output') || 'output/knowledge-health';
const previousFile = arg('--previous');
const historyStatusFile = arg('--history-status');
let history: Snapshot[] = [];
let historyStatus = 'No previous report supplied';
if (historyStatusFile) {
  const status = readFileSync(historyStatusFile, 'utf8').trim();
  if (!['loaded', 'first_run', 'unavailable'].includes(status)) throw new Error('Invalid history status');
  historyStatus = status;
}
if (previousFile && historyStatus !== 'first_run' && historyStatus !== 'unavailable') {
  history = readHistory(JSON.parse(readFileSync(previousFile, 'utf8')));
  historyStatus = 'loaded';
}
const benchmark = JSON.parse(execFileSync(process.execPath,
  ['--conditions=react-server', '--import', 'tsx', fileURLToPath(new URL('./knowledge-health/benchmark.mts', import.meta.url))], {
    // A hang guard, not a speed threshold: the measured times are judged in assess(). The full
    // benchmark took about 150 s locally on 21 November with 82 mentors and ~4,000 passages.
    encoding: 'utf8', timeout: 360_000, maxBuffer: 2 * 1024 * 1024,
    env: { PATH: process.env.PATH, TMPDIR: process.env.TMPDIR, NODE_ENV: 'production', SAUCE_KNOWLEDGE_HEALTH: 'disabled' },
  }));
const current = snapshotSchema.parse({ at: new Date().toISOString(),
  sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), cohort: benchmark.cohort, metrics: benchmark.metrics });
const { findings, previous, baselineRuns } = assess(current, history);
const report = { version: 1, current, historyStatus, previous: previous ?? null, baselineRuns, findings,
  samplesPerMentor: benchmark.samplesPerMentor, warmupPerMentor: benchmark.warmupPerMentor,
  mentors: benchmark.mentors, history: appendHistory(history, current) };
const markdown = markdownReport(current, history, findings, historyStatus);
mkdirSync(output, { recursive: true });
writeFileSync(`${output}/report.json`, JSON.stringify(report, null, 2) + '\n');
writeFileSync(`${output}/report.md`, markdown);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
if (process.env.GITHUB_ACTIONS === 'true') {
  for (const finding of findings) console.log(`::${finding.severity === 'critical' ? 'error' : 'warning'}::Knowledge health: ${finding.metric}: ${finding.reason}`);
  if (historyStatus === 'unavailable') console.log('::warning::Previous knowledge-health history could not be loaded; this run has no trend baseline.');
}
console.log(JSON.stringify({ output, sha: current.sha, metrics: current.metrics, findings, historyStatus }, null, 2));
if (findings.some(f => f.severity === 'critical') || historyStatus === 'unavailable') process.exitCode = 1;
