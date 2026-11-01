import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REF !== 'refs/heads/main') throw new Error('Publishing is restricted to Actions on main');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
git('fetch', 'origin', 'main');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) throw new Error('Main advanced during research. Results are checkpointed; rerun on current main. No force-push.');
const paths = ['content/founders', 'content/research/mentor-quality-baseline.json', 'src/data/founders.generated.ts', 'src/data/knowledge.generated.ts', 'src/data/personas.generated.ts'];
const reports = git('ls-files', '--cached', '--others', '--exclude-standard', 'content/research').split('\n').filter(p => /^content\/research\/automated-(knowledge|revenue)-\d{4}-\d{2}-\d{2}\.json$/.test(p));
git('add', ...paths, ...reports);
if (!git('diff', '--cached', '--name-only')) { console.log('No content changes to publish'); process.exit(0); }
for (const path of git('diff', '--cached', '--name-only').split('\n')) {
  if (!/^content\/founders\/[a-z0-9-]+\/(meta\.json|library\.json|persona\.md)$/.test(path)
    && !/^content\/research\/(mentor-quality-baseline\.json|automated-(knowledge|revenue)-\d{4}-\d{2}-\d{2}\.json)$/.test(path)
    && !/^src\/data\/(founders|knowledge|personas)\.generated\.ts$/.test(path)) throw new Error('Unexpected staged path');
}
git('config', 'user.name', 'github-actions[bot]'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
git('commit', '-m', 'Refresh founder evidence from checked original sources');
git('push', 'origin', 'HEAD:main');
// GITHUB_TOKEN pushes do not trigger other push workflows. Dispatch explicitly;
// the existing index workflow owns all embedding, deployment and promotion.
execFileSync('gh', ['workflow', 'run', 'knowledge-index.yml', '--ref', 'main'], { stdio: 'inherit' });
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\nValidated evidence committed as ${git('rev-parse', 'HEAD')}. The Update knowledge index workflow was dispatched; deployment status belongs to that run.\n`);
