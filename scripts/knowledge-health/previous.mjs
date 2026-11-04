// Only read artifacts from this private repository's main-branch health job.
// No external storage, messages or write permissions are needed.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const directory = 'output/knowledge-health-previous';
mkdirSync(directory, { recursive: true });
const gh = args => execFileSync('gh', args, { encoding: 'utf8', timeout: 30_000, maxBuffer: 2 * 1024 * 1024 });
const api = path => JSON.parse(gh(['api', path]));
try {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('Invalid repository');
  const runs = api(`repos/${repo}/actions/workflows/knowledge-health.yml/runs?branch=main&status=completed&per_page=30`).workflow_runs;
  let found = false;
  for (const run of runs) {
    if (String(run.id) === process.env.GITHUB_RUN_ID || run.head_repository?.full_name !== repo || !['success', 'failure'].includes(run.conclusion)) continue;
    const artifacts = api(`repos/${repo}/actions/runs/${run.id}/artifacts`).artifacts;
    if (!artifacts.some(a => a.name === 'knowledge-health' && !a.expired)) continue;
    gh(['run', 'download', String(run.id), '--repo', repo, '--name', 'knowledge-health', '--dir', directory]);
    found = true; break;
  }
  writeFileSync(`${directory}/status.txt`, found ? 'loaded' : 'first_run');
  console.log(found ? 'Loaded previous private health report.' : 'No retained report; establishing a baseline.');
} catch {
  // Do not mask a broken history pipeline as a healthy first run. Still run
  // today's benchmark and upload its report before failing the job.
  writeFileSync(`${directory}/status.txt`, 'unavailable');
  console.log('::warning::Health history was unavailable. Current measurements will still run.');
}
