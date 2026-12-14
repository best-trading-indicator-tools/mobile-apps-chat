#!/usr/bin/env node
// Deploy cooldown for blog-edition.yml (10 December 2026, Vercel bill: 10-21 production deploys a
// day, each one billed build minutes and kept function storage). Prints `skip=true|false` for
// $GITHUB_OUTPUT.
// - push: deploy straight away only when production is older than COOLDOWN_MINUTES. Otherwise skip;
//   the scheduled run (once a day, 05:53 UTC) deploys main. A commit message with [deploy now] skips the wait.
// - schedule: deploy only when main differs from the production commit by files that need a deploy
//   (not docs/tests/research records, not knowledge-only paths, which knowledge-index.yml deploys).
// Any error or missing data deploys: the cooldown must never leave main unpublished.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { knowledgePaths, leaveToKnowledgeIndex, neutralOnly } from './deploy-guard.mjs';

export const COOLDOWN_MINUTES = 120;

export function pushDecision({ productionCreatedAt, now, message }) {
  if (/\[deploy now\]/i.test(message ?? '')) return false;
  if (!Number.isFinite(productionCreatedAt)) return false;
  return now - productionCreatedAt < COOLDOWN_MINUTES * 60_000;
}

export function scheduleDecision({ productionSha, head, changed, paths }) {
  if (productionSha && productionSha === head) return true;
  if (!Array.isArray(changed) || changed.length === 0) return false;
  return neutralOnly(changed) || leaveToKnowledgeIndex(changed, paths);
}

async function production() {
  const { VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_ORG_ID } = process.env;
  const api = async path => {
    const response = await fetch(`https://api.vercel.com${path}?teamId=${VERCEL_ORG_ID}`, { headers: { Authorization: `Bearer ${VERCEL_TOKEN}` } });
    if (!response.ok) throw new Error(`Vercel API ${response.status}`);
    return response.json();
  };
  const id = (await api(`/v9/projects/${VERCEL_PROJECT_ID}`)).targets?.production?.id;
  if (!id) throw new Error('No production deployment');
  const deployment = await api(`/v13/deployments/${id}`);
  return { createdAt: deployment.createdAt ?? deployment.created, sha: deployment.meta?.githubCommitSha };
}

async function changedSince(base, head) {
  const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/compare/${base}...${head}`, {
    headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) return [];
  const body = await response.json();
  if (body.status !== 'ahead' || !Array.isArray(body.files) || body.files.length >= 300) return [];
  return body.files.map(file => file.filename);
}

async function main() {
  let skip = false;
  try {
    const event = process.env.EVENT;
    const prod = await production();
    console.error(`Event ${event}; production ${prod.sha?.slice(0, 7) ?? 'unknown commit'} created ${Number.isFinite(prod.createdAt) ? `${Math.round((Date.now() - prod.createdAt) / 60_000)} minutes ago` : 'at an unknown time'}.`);
    if (event === 'push') {
      skip = pushDecision({ productionCreatedAt: prod.createdAt, now: Date.now(), message: process.env.COMMIT_MESSAGE });
      if (skip) console.error(`Production was deployed less than ${COOLDOWN_MINUTES} minutes ago; the daily scheduled run (05:53 UTC) deploys this push. Put [deploy now] in the commit message to skip the wait.`);
    } else if (event === 'schedule') {
      const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
      const changed = prod.sha && prod.sha !== head ? await changedSince(prod.sha, head) : [];
      const paths = knowledgePaths(readFileSync(new URL('./knowledge-paths.json', import.meta.url), 'utf8'));
      skip = scheduleDecision({ productionSha: prod.sha, head, changed, paths });
      if (skip) console.error('Production already serves everything main needs deployed; nothing to deploy.');
    }
  } catch (error) {
    console.error(`Cooldown check failed (${error.message}); deploying.`);
    skip = false;
  }
  console.log(`skip=${skip}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
