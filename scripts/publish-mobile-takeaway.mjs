// Commits new Mobile Takeaway issues from the weekday workflow, then dispatches the
// knowledge index (GITHUB_TOKEN pushes do not trigger other push workflows).
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REF !== 'refs/heads/main') throw new Error('Publishing is restricted to Actions on main');
const FILE = 'content/research/mobile-takeaway-daily.json';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
git('add', FILE);
const staged = git('diff', '--cached', '--name-only');
if (!staged) { console.log('No new issues to publish'); process.exit(0); }
if (staged !== FILE) throw new Error(`Unexpected staged path: ${staged}`);
git('config', 'user.name', 'github-actions[bot]'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
// Read from disk: it matches the staged copy after `git add`, and the file is past execFileSync's 1 MB output buffer.
const issues = JSON.parse(readFileSync(FILE, 'utf8')).issues;
git('commit', '-m', `Add The Mobile Takeaway issue of ${issues.at(-1).date} to shared knowledge`);
// Only this workflow writes the file, so replaying the commit on a newer main is safe. Never force-push.
for (let attempt = 1; ; attempt++) {
  try { git('pull', '--rebase', 'origin', 'main'); git('push', 'origin', 'HEAD:main'); break; }
  catch (error) { if (attempt >= 3) throw error; }
}
execFileSync('gh', ['workflow', 'run', 'knowledge-index.yml', '--ref', 'main'], { stdio: 'inherit' });
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\nCommitted as ${git('rev-parse', 'HEAD')}. The Update knowledge index workflow was dispatched; it embeds the new notes and deploys.\n`);
