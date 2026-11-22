import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

const publisher = fileURLToPath(new URL('../scripts/publish-knowledge.mjs', import.meta.url));
const realGit = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
const derivedPaths = ['content/search/index.json', 'src/data/founders.generated.ts', 'src/data/personas.generated.ts', 'src/data/knowledge.generated.ts'];

// Use real local repositories to exercise fast-forward rejection and guard timing.
// Only deployment commands and HTTP are faked; no remote services are contacted.
function fixture(t: TestContext, scenario = '') {
  const root = mkdtempSync(join(tmpdir(), 'sauce-publishing-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const remote = join(root, 'origin.git'), seed = join(root, 'seed'), checkout = join(root, 'checkout'), bin = join(root, 'bin');
  const output = join(root, 'output'), summary = join(root, 'summary'), calls = join(root, 'calls');
  const env = {
    ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null',
    GITHUB_ACTIONS: 'true', GITHUB_REF: 'refs/heads/main',
    GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary,
    VERCEL_TOKEN: 'test-deployment-secret', VERCEL_PROJECT_ID: 'test-project', VERCEL_ORG_ID: 'test-org',
    TEST_SCENARIO: scenario, TEST_CALLS: calls, TEST_REAL_GIT: realGit, TEST_SEED: seed,
    TEST_ADVANCE: join(root, 'advance.cjs'),
    TEST_ADVANCE_FILE: scenario.endsWith('-docs') ? 'docs/daily-review.md' : '',
  };
  const git = (cwd: string, ...args: string[]) => execFileSync(realGit, args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  mkdirSync(seed); mkdirSync(bin);
  git(root, 'init', '--bare', '--initial-branch=main', remote);
  git(seed, 'init', '--initial-branch=main');
  git(seed, 'config', 'user.name', 'Publishing test'); git(seed, 'config', 'user.email', 'publishing@example.invalid');
  for (const path of derivedPaths) {
    mkdirSync(dirname(join(seed, path)), { recursive: true });
    writeFileSync(join(seed, path), 'initial\n');
  }
  git(seed, 'add', '.'); git(seed, 'commit', '-m', 'Initial fixture');
  git(seed, 'remote', 'add', 'origin', remote); git(seed, 'push', 'origin', 'main');
  git(root, 'clone', remote, checkout);
  const initial = git(seed, 'rev-parse', 'HEAD');

  writeFileSync(env.TEST_ADVANCE, `
    const { writeFileSync } = require('node:fs');
    const { execFileSync } = require('node:child_process');
    const git = (...args) => execFileSync(process.env.TEST_REAL_GIT, args, { cwd: process.env.TEST_SEED, stdio: 'pipe' });
    const file = process.env.TEST_ADVANCE_FILE || 'newer.txt';
    require('node:fs').mkdirSync(require('node:path').dirname(process.env.TEST_SEED + '/' + file), { recursive: true });
    writeFileSync(process.env.TEST_SEED + '/' + file, 'Newer main revision');
    git('add', file); git('commit', '-m', 'Concurrent main update'); git('push', 'origin', 'main');
  `);
  writeFileSync(join(bin, 'git'), `#!/usr/bin/env node
    const { spawnSync, execFileSync } = require('node:child_process');
    const args = process.argv.slice(2);
    if (args[0] === 'push' && process.env.TEST_SCENARIO === 'push-race') execFileSync(process.execPath, [process.env.TEST_ADVANCE]);
    if (args[0] === 'push' && process.env.TEST_SCENARIO === 'push-rejected') {
      console.error('Permission denied'); process.exit(1);
    }
    const result = spawnSync(process.env.TEST_REAL_GIT, args, { stdio: 'inherit' });
    process.exit(result.status ?? 1);
  `, { mode: 0o755 });
  writeFileSync(join(bin, 'npx'), `#!/usr/bin/env node
    const { appendFileSync } = require('node:fs');
    const { execFileSync } = require('node:child_process');
    appendFileSync(process.env.TEST_CALLS, 'deploy\\n');
    if (process.env.TEST_SCENARIO === 'deploy-failure') {
      console.error('Deployment rejected ' + process.env.VERCEL_TOKEN); process.exit(1);
    }
    if (process.env.TEST_SCENARIO === 'deploy-race' || process.env.TEST_SCENARIO === 'deploy-race-docs') execFileSync(process.execPath, [process.env.TEST_ADVANCE]);
    console.log(JSON.stringify({ id: 'test-deployment', url: 'https://test-deployment.vercel.app', readyState: 'READY' }));
  `, { mode: 0o755 });
  const network = join(root, 'network.mjs');
  writeFileSync(network, `
    import { appendFileSync } from 'node:fs';
    globalThis.fetch = async (url, init) => {
      if (!String(url).startsWith('https://api.vercel.com/')) throw new Error('Unexpected HTTP call');
      if (init?.method === 'POST') {
        appendFileSync(process.env.TEST_CALLS, 'promote\\n');
        return new Response('{}', { status: process.env.TEST_SCENARIO === 'promotion-failure' ? 403 : 200 });
      }
      return Response.json({ targets: { production: { id: 'test-deployment' } } });
    };
  `);
  const read = (path: string) => existsSync(path) ? readFileSync(path, 'utf8') : '';
  return {
    initial, checkout, seed, remote, git,
    changeDerived: () => writeFileSync(join(checkout, derivedPaths[0]), 'updated index\n'),
    advance: () => execFileSync(process.execPath, [env.TEST_ADVANCE], { env, stdio: 'pipe' }),
    run: (siteOnly = true) => spawnSync(process.execPath, ['--import', network, publisher, ...(siteOnly ? ['--site-only'] : [])], {
      cwd: checkout, env: { ...env, PATH: `${bin}${delimiter}${process.env.PATH}` }, encoding: 'utf8',
    }),
    output: () => read(output), summary: () => read(summary), calls: () => read(calls),
  };
}

for (const siteOnly of [true, false]) {
  test(`${siteOnly ? 'blog' : 'knowledge'} publication skips an already superseded checkout without deploying or pushing`, t => {
    const f = fixture(t);
    f.changeDerived(); f.advance();
    const current = f.git(f.seed, 'rev-parse', 'HEAD');
    const result = f.run(siteOnly);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /::notice title=Publication superseded/);
    assert.equal(f.output(), 'status=superseded\npublished=false\n');
    assert.match(f.summary(), /not a completed publication/);
    assert.ok(f.summary().includes(current));
    assert.equal(f.calls(), '');
    assert.equal(f.git(f.checkout, 'rev-parse', 'HEAD'), f.initial);
    assert.equal(f.git(f.remote, 'rev-parse', 'main'), current);
  });
}

test('a newer main during deployment prevents promotion and reports supersession', t => {
  const f = fixture(t, 'deploy-race');
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.calls(), 'deploy\n');
  assert.equal(f.output(), 'status=superseded\npublished=false\n');
  assert.match(f.summary(), /during deployment/);
});

test('a docs-only commit on main during deployment still promotes this revision', t => {
  const f = fixture(t, 'deploy-race-docs');
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.calls(), 'deploy\npromote\n');
  assert.equal(f.output(), 'status=published\npublished=true\n');
});

test('a docs-only newer main before a blog deployment still deploys this checkout', t => {
  const f = fixture(t, 'advance-docs');
  f.advance();
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.calls(), 'deploy\npromote\n');
  assert.equal(f.output(), 'status=published\npublished=true\n');
});

test('a concurrent push rejects the derived commit without overwriting newer main or deploying', t => {
  const f = fixture(t, 'push-race'); f.changeDerived();
  const result = f.run(false);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.calls(), '');
  assert.match(f.summary(), /while pushing derived files/);
  assert.equal(f.output(), 'status=superseded\npublished=false\n');
  assert.equal(f.git(f.remote, 'rev-parse', 'main'), f.git(f.seed, 'rev-parse', 'HEAD'));
  assert.notEqual(f.git(f.checkout, 'rev-parse', 'HEAD'), f.git(f.remote, 'rev-parse', 'main'));
});

for (const siteOnly of [true, false]) {
  test(`${siteOnly ? 'blog' : 'knowledge'} publication reports published only after promotion is confirmed`, t => {
    const f = fixture(t);
    if (!siteOnly) f.changeDerived();
    const result = f.run(siteOnly);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(f.calls(), 'deploy\npromote\n');
    assert.equal(f.output(), 'status=published\npublished=true\n');
    assert.match(f.summary(), /published/);
    assert.equal(f.git(f.remote, 'rev-parse', 'main'), f.git(f.checkout, 'rev-parse', 'HEAD'));
    if (!siteOnly) assert.notEqual(f.git(f.remote, 'rev-parse', 'main'), f.initial);
  });
}

for (const scenario of ['push-rejected', 'deploy-failure', 'promotion-failure']) {
  test(`${scenario} remains a real failure and does not claim supersession or publication`, t => {
    const f = fixture(t, scenario); f.changeDerived();
    const result = f.run(scenario !== 'push-rejected');
    assert.equal(result.status, 1);
    assert.equal(f.output(), '');
    assert.equal(f.summary(), '');
    assert.doesNotMatch(result.stdout, /Publication superseded/);
    assert.doesNotMatch(result.stderr, /test-deployment-secret/);
    if (scenario === 'push-rejected') assert.equal(f.calls(), '');
    if (scenario === 'deploy-failure') assert.match(result.stderr, /Deployment rejected \*\*\*/);
    if (scenario === 'promotion-failure') assert.match(result.stderr, /Promotion request failed \(403\)/);
  });
}
