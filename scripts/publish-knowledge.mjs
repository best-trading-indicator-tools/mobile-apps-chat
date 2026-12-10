// This workflow deploys an immutable checkout, never the local developer tree.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { appendFile } from 'node:fs/promises';
import { neutralOnly } from './deploy-guard.mjs';
const exec = promisify(execFile);
if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REF !== 'refs/heads/main') throw new Error('CI publishing is restricted to main.');
for (const name of ['VERCEL_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_ORG_ID']) if (!process.env[name]) throw new Error(`Missing ${name}`);

async function run(command, args) {
  try {
    const result = await exec(command, args, { maxBuffer: 8 * 1024 * 1024 });
    return result.stdout.trim();
  } catch (error) {
    // Subprocess output can include deployment credentials, so only a redacted tail is shown.
    const detail = String(error.stderr || '').split(process.env.VERCEL_TOKEN).join('***').trim().split('\n').slice(-8).join('\n');
    throw new Error(`${command} ${args.join(' ')} failed. Existing production is unchanged until promotion succeeds.\n${detail}`);
  }
}
const git = (...args) => run('git', args);
class SupersededPublication extends Error {
  constructor(stage, revision, current) {
    super(`Main advanced ${stage}. Publication skipped; this run will not overwrite or promote an older revision.`);
    this.revision = revision;
    this.current = current;
  }
}
// A newer main that only adds docs or tests never deploys on its own push, so skipping for it
// would leave this revision unpublished (22 November 2026: /newsletter stayed a 404 that way).
// Such a gap still counts as current: the site built from this revision is identical.
async function neutralGap(revision, current) {
  try {
    if (await git('rev-parse', '--is-shallow-repository') === 'true') await git('fetch', '--deepen=200', 'origin', 'main');
    await git('merge-base', '--is-ancestor', revision, current);
    return neutralOnly((await git('diff', '--name-only', revision, current)).split('\n').filter(Boolean));
  } catch {
    return false;
  }
}
async function assertCurrent(stage, allowNeutral = true) {
  await git('fetch', 'origin', 'main');
  const revision = await git('rev-parse', 'HEAD');
  const current = await git('rev-parse', 'origin/main');
  if (revision !== current && !(allowNeutral && await neutralGap(revision, current))) {
    throw new SupersededPublication(stage, revision, current);
  }
}
async function output(status) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `status=${status}\npublished=${status === 'published'}\n`);
}

// Every kept deployment is billed function and deployment storage (December 2026: 96 kept
// deployments made storage over half the Vercel bill, and the project's retention policy never
// removed the older ones). Keep the newest KEEP ready production deployments for rollback, plus the
// live one, and delete the rest. Failures are only reported: pruning never fails a publication.
const KEEP = 10;
async function pruneOldDeployments(liveId) {
  try {
    const url = `https://api.vercel.com/v6/deployments?projectId=${process.env.VERCEL_PROJECT_ID}&teamId=${process.env.VERCEL_ORG_ID}&limit=100`;
    const headers = { Authorization: `Bearer ${process.env.VERCEL_TOKEN}` };
    const { deployments = [] } = await (await fetch(url, { headers })).json();
    const keep = new Set([liveId, ...deployments.filter(d => d.state === 'READY').slice(0, KEEP).map(d => d.uid)]);
    const old = deployments.filter(d => !keep.has(d.uid) && !['BUILDING', 'QUEUED', 'INITIALIZING'].includes(d.state));
    let removed = 0;
    for (const d of old) {
      const response = await fetch(`https://api.vercel.com/v13/deployments/${d.uid}?teamId=${process.env.VERCEL_ORG_ID}`, { method: 'DELETE', headers });
      if (response.ok) removed++;
    }
    if (old.length) console.log(`Pruned ${removed} of ${old.length} old deployments (keeping the newest ${KEEP}).`);
  } catch (error) {
    console.log(`::warning title=Deployment pruning skipped::${error.message}`);
  }
}

async function publish() {
  // Blog editions use the same current-main check and guarded promotion.
  const siteOnly = process.argv.includes('--site-only');
  // Knowledge runs push derived files on top of HEAD next, so they need main exactly.
  await assertCurrent('before publication', siteOnly);
  if (!siteOnly) {
    await git('add', 'content/search/index.json', 'src/data/founders.generated.ts', 'src/data/personas.generated.ts', 'src/data/knowledge.generated.ts');
    if (await git('diff', '--cached', '--name-only')) {
      const base = await git('rev-parse', 'HEAD');
      await git('config', 'user.name', 'github-actions[bot]');
      await git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
      await git('commit', '-m', 'Update derived knowledge and incremental search index');
      try {
        await git('push', 'origin', 'HEAD:main');
      } catch (error) {
        // A concurrent main update can race the check above. Only a verified
        // remote change is supersession; permission/network failures still fail.
        await git('fetch', 'origin', 'main');
        const current = await git('rev-parse', 'origin/main');
        const revision = await git('rev-parse', 'HEAD');
        if (current !== base && current !== revision) throw new SupersededPublication('while pushing derived files', revision, current);
        throw error;
      }
    }
  }
  await assertCurrent('before deployment');
  const sha = await git('rev-parse', 'HEAD');
  const result = JSON.parse(await run('npx', ['--yes', 'vercel@65.7.0', 'deploy', '--prod', '--skip-domain', '--yes', '--json']));
  // The CLI wraps the deployment in { status, deployment } only for detected agents; Actions gets the bare deployment.
  const deployment = result.deployment ?? result;
  if ((result.status ?? 'ok') !== 'ok' || deployment.error || deployment.readyState !== 'READY') throw new Error('Deployment did not become ready; production was not promoted.');
  const url = deployment.url;
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(url)) throw new Error('Invalid deployment URL');
  // Building can take minutes. A newer main must never be replaced by this run.
  await assertCurrent('during deployment');
  // `vercel promote` first loads a user, which the project-scoped CI token cannot do, so call its API directly.
  const api = (path, init) => fetch(`https://api.vercel.com${path}?teamId=${process.env.VERCEL_ORG_ID}`, { ...init, headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'Content-Type': 'application/json' } });
  const project = `/v9/projects/${process.env.VERCEL_PROJECT_ID}`;
  const promotion = await api(`/v10/projects/${process.env.VERCEL_PROJECT_ID}/promote/${deployment.id}`, { method: 'POST', body: '{}' });
  if (!promotion.ok) throw new Error(`Promotion request failed (${promotion.status}); production is unchanged.`);
  for (let attempt = 1; (await (await api(project)).json()).targets?.production?.id !== deployment.id; attempt++) {
    if (attempt === 36) throw new Error('Promotion was requested but production did not switch within 3 minutes.');
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  await pruneOldDeployments(deployment.id);
  const publication = siteOnly ? 'Blog edition' : 'Knowledge and index';
  console.log(`Published ${publication} from ${sha.slice(0, 7)}.`);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `## ${publication} published\n\nRevision: ${sha}\n`);
  await output('published');
}

try {
  await publish();
} catch (error) {
  if (!(error instanceof SupersededPublication)) throw error;
  console.log(`::notice title=Publication superseded::${error.message}`);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,
    `## Publication skipped: superseded\n\n${error.message}\n\nThis run: ${error.revision}\nCurrent main: ${error.current}\n\nThis is not a completed publication. Check the publishing run for current main; if none is queued, rerun this workflow against main.\n`);
  await output('superseded');
}
