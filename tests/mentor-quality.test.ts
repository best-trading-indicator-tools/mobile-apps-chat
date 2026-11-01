import test from 'node:test';
import assert from 'node:assert/strict';
import { auditMentorQuality } from '../scripts/mentor-quality.mjs';
import { retrieveKnowledge, type KnowledgeDocument } from '../src/lib/knowledge';
import { hybridSelect } from '../src/lib/search/hybrid';
import { personaPassages } from '../src/lib/search/corpus';

test('every mentor has sourced decision scenarios that retrieve evidence on the website and host integrations', () => {
  const report = auditMentorQuality();
  assert.deepEqual(report.failures, []);
  assert.equal(report.reviewedMentors, report.rosterCount);
  // A successful retrieval check must never be silently relabeled an answer eval.
  assert.equal(report.checks.generatedAnswerQuality, 'not_run');
  assert.equal(report.checks.semanticRetrieval, 'not_run');
});

const source = (id: string, title: string, summary: string): KnowledgeDocument => ({
  id, title, summary, url: `https://example.com/${id}`, type: 'article', evidence: 'verified', checkedAt: '2026-11-01',
});

test('generic archived tags do not displace deeper evidence, while precise excerpt matches remain usable', () => {
  const shallow = Array.from({ length: 12 }, (_, i) => ({ ...source(`clip-${i}`, 'Creator UGC distribution team',
    'Short excerpt from an archived original post. Missing context is not retained.'), evidence: 'captured' as const,
    topics: ['creator', 'ugc', 'distribution'], excerpt: 'A creator wanted for our team.' }));
  const deep = source('operating-process', 'How the production program runs',
    'Creator coaching, video review, payment operations and tracking which content produces customers are separate jobs.');
  assert.ok(retrieveKnowledge([...shallow, deep], 'How do I coach creators and review videos so they bring customers?').some(d => d.id === deep.id));
  const exact = { ...shallow[0], id: 'specific', url: 'https://example.com/specific', excerpt: 'The Zephyr export bug was fixed.' };
  assert.equal(retrieveKnowledge([deep, exact], 'What happened to the Zephyr export bug?')[0]?.id, 'specific');
  assert.deepEqual(retrieveKnowledge(shallow, 'What is missing from the archived original context?'), []);
});

test('hybrid fusion preserves an older relevant source against recent weak matches', () => {
  const relevant = { ...source('pricing-study', 'Pricing surveys and willingness to pay',
    'Survey customer segments, compare stated willingness to pay with observed purchases, and validate the pricing in live experiments.'), publishedAt: '2022-01-01' };
  const recent = Array.from({ length: 12 }, (_, i) => ({ ...source(`recent-${i}`, 'Pricing news', 'A pricing announcement for an unrelated product.'), publishedAt: '2026-10-29' }));
  const result = hybridSelect(personaPassages('mentor', '## Identity\nMentor.', [relevant, ...recent]), 'mentor',
    { focus: 'How do surveys validate customer willingness to pay before live pricing experiments?', previous: '', app: '' }, [], {});
  assert.equal(result.notes[0]?.id, 'pricing-study');
});

test('duplicate dossier prose cannot remove source dates and evidence labels', () => {
  const note = { ...source('cohort-study', 'Pricing retention cohorts', 'Pricing must be compared across retention cohorts and refunds.'), publishedAt: '2025-06-01' };
  const persona = `## Identity\nMentor.\n\n## Pricing retention cohorts\n${note.summary}\nSource: ${note.url}`;
  const result = hybridSelect(personaPassages('mentor', persona, [note]), 'mentor',
    { focus: 'Pricing retention cohorts', previous: '', app: '' }, [], {});
  assert.deepEqual(result.notes, [note]);
  assert.equal(result.research.includes(note.summary), false);
});
