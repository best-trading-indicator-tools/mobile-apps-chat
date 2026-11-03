// This workflow deploys an immutable checkout, never the local developer tree.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { appendFile } from 'node:fs/promises';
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
async function assertCurrent() {
  await git('fetch', 'origin', 'main');
  if (await git('rev-parse', 'HEAD') !== await git('rev-parse', 'origin/main')) {
    throw new Error('Main changed during this run. Nothing will be force-pushed or promoted. Rerun against current main.');
  }
}
await assertCurrent();
// Blog editions use the same current-main check and guarded promotion.
const siteOnly = process.argv.includes('--site-only');
if (!siteOnly) {
  await git('add', 'content/search/index.json', 'src/data/founders.generated.ts', 'src/data/personas.generated.ts', 'src/data/knowledge.generated.ts');
  if (await git('diff', '--cached', '--name-only')) {
    await git('config', 'user.name', 'github-actions[bot]');
    await git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
    await git('commit', '-m', 'Update derived knowledge and incremental search index');
    await git('push', 'origin', 'HEAD:main');
  }
}
await assertCurrent();
const sha = await git('rev-parse', 'HEAD');
const result = JSON.parse(await run('npx', ['--yes', 'vercel@65.7.0', 'deploy', '--prod', '--skip-domain', '--yes', '--json']));
// The CLI wraps the deployment in { status, deployment } only for detected agents; Actions gets the bare deployment.
const deployment = result.deployment ?? result;
if ((result.status ?? 'ok') !== 'ok' || deployment.error || deployment.readyState !== 'READY') throw new Error('Deployment did not become ready; production was not promoted.');
const url = deployment.url;
if (typeof url !== 'string' || !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(url)) throw new Error('Invalid deployment URL');
// Building can take minutes. A newer main must never be replaced by this run.
await assertCurrent();
// `vercel promote` first loads a user, which the project-scoped CI token cannot do, so call its API directly.
const api = (path, init) => fetch(`https://api.vercel.com${path}?teamId=${process.env.VERCEL_ORG_ID}`, { ...init, headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'Content-Type': 'application/json' } });
const project = `/v9/projects/${process.env.VERCEL_PROJECT_ID}`;
const promotion = await api(`/v10/projects/${process.env.VERCEL_PROJECT_ID}/promote/${deployment.id}`, { method: 'POST', body: '{}' });
if (!promotion.ok) throw new Error(`Promotion request failed (${promotion.status}); production is unchanged.`);
for (let attempt = 1; (await (await api(project)).json()).targets?.production?.id !== deployment.id; attempt++) {
  if (attempt === 36) throw new Error('Promotion was requested but production did not switch within 3 minutes.');
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
const publication = siteOnly ? 'Blog edition' : 'Knowledge and index';
console.log(`Published ${publication} from ${sha.slice(0, 7)}.`);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `## ${publication} published\n\nRevision: ${sha}\n`);
