// Offline evidence checks. No embeddings, answer-model requests or credentials.
import { scrubPublisherDeep } from '../src/lib/publisher-filter';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { z } from 'zod';
import { FOUNDERS } from '../src/data/founders.generated';
import { PERSONAS } from '../src/lib/library-data';
import { KNOWLEDGE } from '../src/lib/library-data';
import { retrieveKnowledge, hasKnowledge } from '../src/lib/knowledge';
import { personaCore, relevantResearch } from '../src/lib/context-selection';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { discoveryPersona } from '../src/lib/persona-discovery';
import paywallSources from '../content/founders/adapty/source.json';
import { personaContext } from '../src/lib/integrations/context';
import { personaPassages } from '../src/lib/search/corpus';
import { hybridSelect } from '../src/lib/search/hybrid';
import { retrieveMarketingKnowledge } from '../src/lib/marketing-knowledge';

const decision = z.object({ sourceId: z.string().min(1), sourceUrl: z.string().url(), sourceTitle: z.string().min(1),
  sourceSection: z.string().optional(), question: z.string().min(20), guidance: z.string().min(40), answerBoundary: z.string().min(30) });
const baselineSchema = z.object({ version: z.literal(1), reviewedAt: z.string(), scope: z.string(), entries: z.array(z.object({
  slug: z.string(), reviewedAt: z.string(), reviewBasis: z.string(), gaps: z.array(z.string().min(20)).min(1), decisions: z.array(decision).min(2),
})), sharedMarketing: z.object({ reviewedAt: z.string(), reviewBasis: z.string(), decisions: z.array(decision).min(1) }) });
// Scenarios are compared with the library as chat sees it, after the publisher filter.
// Read the stored persona and baseline: the publisher filter rewrites some links in both, differently.
const rawBaseline = JSON.parse(readFileSync(new URL('../content/research/mentor-quality-baseline.json', import.meta.url), 'utf8'));
const principlesBlock = (slug: string) => /<!-- mentor-quality-baseline:start -->([\s\S]*?)<!-- mentor-quality-baseline:end -->/.exec(readFileSync(new URL(`../content/founders/${slug}/persona.md`, import.meta.url), 'utf8'))?.[1] || '';
export const baseline = scrubPublisherDeep(baselineSchema.parse(JSON.parse(readFileSync(new URL('../content/research/mentor-quality-baseline.json', import.meta.url), 'utf8'))));

export function auditMentorQuality() {
  const failures: string[] = [];
  const covered = new Set(baseline.entries.map(e => e.slug));
  if (covered.size !== baseline.entries.length) failures.push('Duplicate mentor reviews');
  for (const f of FOUNDERS) if (!covered.has(f.slug)) failures.push(`${f.slug}: missing baseline review`);
  const mentors = baseline.entries.map(entry => {
    const founder = FOUNDERS.find(f => f.slug === entry.slug);
    if (!founder) { failures.push(`${entry.slug}: no longer in roster`); return { slug: entry.slug, scenarios: [] }; }
    const raw = PERSONAS[entry.slug], core = personaCore(raw), docs = KNOWLEDGE[entry.slug] || [];
    const passages = personaPassages(entry.slug, raw, docs);
    const scenarios = entry.decisions.map((d, i) => {
      const fail = (reason: string) => failures.push(`${entry.slug} #${i + 1}: ${reason}`);
      const query = { focus: d.question, previous: '', app: '' };
      const notes = retrieveKnowledge(docs, query, 8000);
      const research = relevantResearch(raw, query, 12000, true);
      const web = buildChatPrompt(founder, [{ role: 'user', content: d.question }], 'normal', [entry.slug], null);
      const host = personaContext({ slug: entry.slug, question: d.question, mode: 'normal' });
      // Exercise the real hybrid ranker's keyword branch. No artificial vectors
      // are presented as a semantic test; live semantic quality is unmeasured.
      const hybrid = hybridSelect(passages, entry.slug, query, [], {});
      const isReport = d.sourceId.startsWith('report:');
      const source = docs.find(n => n.id === d.sourceId);
      if (!core.includes(d.guidance) || !core.includes(d.answerBoundary)) fail('decision guidance or limitation missing from stable context');
      if (!web.persona.includes(d.guidance)) fail('website decision guidance missing');
      if (!host.personaContext.includes(discoveryPersona(founder).bestFor) || host.personaContext.includes(d.guidance)) fail('public brief must use the directory perspective without exporting private guidance');
      if (!isReport && (!source || !['verified', 'curated'].includes(source.evidence) || source.url !== d.sourceUrl)) fail('supporting note missing, downgraded or mismatched');
      // build-founders.mjs anchors the notes linked from the principles block, so each one must link its own note.
      if (!isReport && !principlesBlock(entry.slug).includes(`](${rawBaseline.entries.find((x: { slug: string }) => x.slug === entry.slug).decisions[i].sourceUrl})`)) fail('principle does not link its supporting note');
      const reportEvidence = core + '\n' + research;
      const keywordHit = isReport ? !!d.sourceSection && reportEvidence.includes(d.sourceSection) && reportEvidence.includes(d.sourceUrl) : notes.some(n => n.id === d.sourceId);
      const publicReport = host.reportEvidence;
      const reportSource = entry.slug === 'adapty' ? paywallSources.report : d.sourceUrl;
      const hostHit = isReport ? !!d.sourceSection && !!publicReport && publicReport.source === reportSource && publicReport.context.includes(d.sourceSection) && publicReport.context.includes('|') : host.sourceNotes.some(n => n.id === d.sourceId);
      const hybridKeywordHit = isReport ? !!d.sourceSection && (core + hybrid.research).includes(d.sourceSection) : hybrid.notes.some(n => n.id === d.sourceId);
      if (!keywordHit) fail('website keyword retrieval missed the expected evidence');
      if (!hostHit) fail('MCP/HTTP retrieval missed the expected evidence');
      if (!hybridKeywordHit) fail('hybrid keyword branch missed the expected evidence');
      if (research.length > 12000 || hybrid.research.length > 12000 || notes.reduce((n,d) => n + JSON.stringify(d).length + 1,0) > 8000) fail('research budget exceeded');
      if ([...notes, ...host.sourceNotes, ...hybrid.notes].some(d => !hasKnowledge(d) || !docs.some(original => original.id === d.id && original.url === d.url))) fail('unverified note or cross-mentor source leakage');
      return { question: d.question, sourceId: d.sourceId, sourceUrl: d.sourceUrl, keywordHit, hostHit, hybridKeywordHit,
        answerRubric: { expectedReasoning: d.guidance, mustRespect: d.answerBoundary }, answerReview: 'not_run' };
    });
    return { slug: entry.slug, name: founder.name, reviewedAt: entry.reviewedAt,
      structuredNotes: docs.filter(d => ['verified', 'curated'].includes(d.evidence) && d.summary).length,
      archivedExcerpts: docs.filter(d => d.evidence === 'captured').length,
      referenceOrUnverified: docs.filter(d => !hasKnowledge(d)).length,
      personaCharacters: raw.length, stableContextCharacters: core.length,
      gaps: entry.gaps, reviewBasis: entry.reviewBasis, scenarios };
  });
  const cases = mentors.flatMap(m => m.scenarios);
  const sharedMarketing = baseline.sharedMarketing.decisions.map(d => {
    const notes = retrieveMarketingKnowledge(d.question);
    const source = notes.find(note => note.id === d.sourceId && note.url === d.sourceUrl);
    const founder = FOUNDERS.find(f => f.slug === 'marc-louvion')!;
    const web = buildChatPrompt(founder, [{ role: 'user', content: d.question }], 'normal', [founder.slug], null);
    const host = personaContext({ slug: founder.slug, question: d.question, mode: 'normal' });
    const websiteHit = !!source && web.context.includes(JSON.stringify(source));
    const hostHit = host.sharedMarketing.sources.some(note => note.id === d.sourceId && note.url === d.sourceUrl);
    if (!websiteHit || !hostHit || !source?.author || !source.limits || JSON.stringify(notes).length > 8000) failures.push(`Shared marketing: missing attributed evidence or exceeded budget for ${d.question}`);
    if (host.sourceNotes.some(note => note.id === d.sourceId)) failures.push('Shared marketing was misattributed to the mentor');
    return { question: d.question, sourceId: d.sourceId, websiteHit, hostHit,
      answerRubric: { expectedReasoning: d.guidance, mustRespect: d.answerBoundary }, generatedAnswerQuality: 'not_run' };
  });
  return { version: 1, baselineDate: baseline.reviewedAt,
    scope: baseline.scope, rosterCount: FOUNDERS.length, reviewedMentors: mentors.length, scenarioCount: cases.length,
    checks: { websiteKeywordPassed: cases.filter(c => c.keywordHit).length, hostKeywordPassed: cases.filter(c => c.hostHit).length,
      hybridKeywordPassed: cases.filter(c => c.hybridKeywordHit).length, semanticRetrieval: 'not_run', generatedAnswerQuality: 'not_run' },
    limits: ['Source presence is necessary but does not prove a model used it accurately.',
      'Each mentor has at least two authored scenarios. Other topics and phrasings may retrieve different evidence.',
      'No popularity ranking was used. Reference links and archived excerpts are counted separately from substantive notes.',
      'Original source checks were reused except for the explicit new inspections documented in the review.'], failures, mentors, sharedMarketing };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = auditMentorQuality();
  const outputIndex = process.argv.indexOf('--output');
  if (outputIndex !== -1) {
    const path = process.argv[outputIndex + 1];
    if (!path || path.startsWith('--')) throw new Error('--output needs a file path');
    writeFileSync(path, JSON.stringify(report, null, 2) + '\n');
  }
  console.log(JSON.stringify({ roster: report.rosterCount, reviewed: report.reviewedMentors, scenarios: report.scenarioCount,
    checks: report.checks, failures: report.failures }, null, 2));
  if (report.failures.length) process.exitCode = 1;
}
