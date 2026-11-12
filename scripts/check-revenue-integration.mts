import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, cp, mkdtemp, rm, appendFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { apply, inspectSource, type Person, type PersonResult } from './refresh-founders.mjs';
import { blobStore, assertPrices, ledger, spent, digest, monthAt } from './research/budget.mjs';
import { createResearchClient } from './research/provider.mjs';
import { fetchPage, canonical } from './research/sources.mjs';
import { discoverySchema, revenueUpdate, type Meta } from './research/evidence.mjs';

// Live provider/source test, explicitly dispatched. The historical positive
// control is applied only to a disposable copy, never to today's founder data.
const root = fileURLToPath(new URL('..', import.meta.url));
const read = async <T,>(path: string) => JSON.parse(await readFile(resolve(root, path), 'utf8')) as T;
const source = 'https://levels.io/remoteok-io-single-php-file';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const report: Record<string, unknown> = { mode: 'revenue-test', source, checkedAt: today, productionChanged: false };
let temporary: string | undefined;
try {
  assert.equal(process.env.GITHUB_ACTIONS, 'true'); assert.equal(process.env.GITHUB_REF, 'refs/heads/main');
  await mkdir(resolve(root, 'output/founder-refresh'), { recursive: true });
  await assertPrices();
  const beforeSpend = spent((await ledger(blobStore)).value);
  const call = createResearchClient(blobStore, `integration-v1-${monthAt()}`, 'revenue-test');
  const roster = await read<Person[]>('content/roster.json');
  const person = roster.find(p => p.slug === 'pieter-levels')!;
  const current = await read<Meta>('content/founders/pieter-levels/meta.json');
  const productionHash = digest(current);
  const found = await call('discover', `Find Pieter Levels's original Remote OK post at ${source}. Return its exact original URL if search returns it. This is a historical integration check, not a claim about current revenue.`, discoverySchema, true);
  const originals = [source, 'https://x.com/levelsio/status/1308145873843560449'];
  let discoveryPassed = originals.some(url => found.sources.map(canonical).includes(url) && found.data.urls.map(canonical).includes(url));
  let discoveryLink: { from: string; to: string } | undefined;
  // Search can return a neighboring first-party post. Follow one actually
  // fetched link on the same publisher; do not invent an unindexed URL.
  if (!discoveryPassed) for (const candidate of found.data.urls.map(canonical).filter(url => new URL(url).hostname === 'levels.io' && found.sources.map(canonical).includes(url)).slice(0, 2)) {
    const parent = await fetchPage(candidate);
    if (parent.links.includes(source)) { discoveryPassed = true; discoveryLink = { from: parent.url, to: source }; break; }
  }
  report.discovery = { passed: discoveryPassed, requested: source, ...(discoveryLink ? { followedOriginalLink: discoveryLink } : {}), ...found };
  const page = await fetchPage(source);
  report.fetch = { passed: true, hash: page.hash, coverage: page.coverage };
  const initial: Meta = { ...structuredClone(current), mrr: null, revenueNote: 'Integration replay: no prior revenue claim. This metadata exists only in a disposable test copy.' };
  const result = await inspectSource(person, initial, page, today, call);
  // Expected values are assertions only, never included in model prompts.
  report.extraction = result.extraction; report.verification = result.verification;
  assert.ok(result.document, 'Original text must produce a checked source note');
  assert.ok(result.revenue, 'Live extraction must pass the actual publication gates');
  assert.equal(result.revenue.mrr.monthly, 65651);
  assert.equal(result.revenue.mrr.asOf, 'September 2020');
  assert.match(result.revenue.mrr.label, /monthly revenue/);
  assert.match(result.revenue.mrr.label, /Remote\s?OK/i);
  assert.equal(result.revenue.mrr.source, source);
  report.acceptedHistoricalClaim = result.revenue;

  // The exact same evidence must not overwrite a newer production claim.
  assert.equal(revenueUpdate(current, result.extraction, result.verification, page, today), null);
  report.staleClaimRejected = true;
  // Prove that currency, scope and amount gates still reject unsafe proposals.
  const missingCurrency = structuredClone(result.extraction); missingCurrency.revenue!.currency = 'other';
  assert.equal(revenueUpdate(initial, missingCurrency, result.verification, page, today), null);
  const wrongAmount = structuredClone(result.extraction); wrongAmount.revenue!.amount += 123;
  assert.equal(revenueUpdate(initial, wrongAmount, result.verification, page, today), null);
  report.unsafeClaimsRejected = true;

  temporary = await mkdtemp(join(tmpdir(), 'sauce-revenue-integration-'));
  await cp(resolve(root, 'content'), join(temporary, 'content'), { recursive: true });
  await mkdir(join(temporary, 'scripts'), { recursive: true });
  await mkdir(join(temporary, 'src/data'), { recursive: true });
  await cp(resolve(root, 'scripts/build-founders.mjs'), join(temporary, 'scripts/build-founders.mjs'));
  await writeFile(join(temporary, 'package.json'), '{"type":"module"}');
  const path = 'content/founders/pieter-levels/meta.json';
  await writeFile(join(temporary, path), JSON.stringify(initial));
  const candidate: PersonResult = { slug: person.slug, checkedAt: today, priorClaim: null, discovered: [source], gaps: [],
    checks: [{ url: source, outcome: 'newer-revenue-claim', hash: page.hash }],
    proposals: [{ document: result.document, revenue: result.revenue, decision: null, beforeMetaHash: digest(initial), validationVersion: 2 }] };
  assert.equal(await apply(person, candidate, 'revenue', today, temporary), true);
  execFileSync(process.execPath, [join(temporary, 'scripts/build-founders.mjs')], { cwd: temporary, stdio: 'pipe' });
  const generated = await import(pathToFileURL(join(temporary, 'src/data/founders.generated.ts')).href);
  const founder = generated.FOUNDERS.find((p: { slug: string }) => p.slug === person.slug);
  assert.deepEqual(founder.mrr, result.revenue.mrr);
  assert.equal(founder.revenueNote, result.revenue.revenueNote);
  const persona = await readFile(join(temporary, 'content/founders/pieter-levels/persona.md'), 'utf8');
  assert.ok(persona.includes(result.revenue.mrr.label)); assert.ok(persona.includes(source));
  const library = JSON.parse(await readFile(join(temporary, 'content/founders/pieter-levels/library.json'), 'utf8'));
  assert.ok(library.documents.some((d: { url: string }) => d.url === source));
  report.generatedBadge = { passed: true, ...founder.mrr };

  // A real current claim with a correction and ambiguous currency must stay held.
  const marc = roster.find(p => p.slug === 'marc-louvion')!;
  const marcMeta = await read<Meta>('content/founders/marc-louvion/meta.json');
  const marcPage = await fetchPage('https://marclou.com/tweets/i-made-107-142-in-october-2026');
  const held = await inspectSource(marc, marcMeta, marcPage, today, call);
  report.currentClaimCheck = { url: marcPage.url, extraction: held.extraction, verification: held.verification, revenue: held.revenue };
  assert.equal(held.revenue, null, 'Bare dollars must not silently become a USD badge');
  assert.equal(digest(await read<Meta>(path)), productionHash, 'Production metadata must remain unchanged');
  assert.equal(execFileSync('git', ['status', '--porcelain', '--', 'content', 'src/data'], { cwd: root, encoding: 'utf8' }).trim(), '', 'Probe must not modify production content');
  assert.ok(discoveryPassed, 'Neither original author URL appeared in both discovery and search provenance; see discovery diagnostics');
  report.passed = true;
  report.incrementalConservativeUSD = (spent((await ledger(blobStore)).value) - beforeSpend) / 1e9;
} catch (error) {
  report.passed = false; report.error = error instanceof Error ? error.message : 'Revenue integration check failed';
  process.exitCode = 1;
} finally {
  if (temporary) await rm(temporary, { recursive: true, force: true });
  try { report.monthlyConservativeUSD = spent((await ledger(blobStore)).value) / 1e9; } catch { /* failure is already visible */ }
  await writeFile(resolve(root, 'output/founder-refresh/revenue-integration.json'), JSON.stringify(report, null, 2) + '\n');
  const summary = `## Live revenue integration test\n\n${report.passed ? 'PASS' : 'FAIL'}: search → original source → extraction → independent verification → revenue gates → disposable metadata → generated badge.\n\nHistorical test only; no production revenue changed. Shared monthly ledger: $${report.monthlyConservativeUSD ?? 'unknown'} / $20.\n${report.error ? `\n${report.error}\n` : ''}`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
}
