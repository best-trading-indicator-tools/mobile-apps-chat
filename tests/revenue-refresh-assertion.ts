import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import type { Founder } from '../src/lib/founders';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { claimPeriod } from '../scripts/research/evidence.mjs';

// Preserve original snapshot regressions while allowing independently recorded,
// dated refreshes. An arbitrary changed number still fails the original checks.
export function originalOrAuditedRevenue(founder: Founder, originalAssertions: () => void) {
  const dir = new URL('../content/research/', import.meta.url);
  const records = readdirSync(dir).filter(f => /^automated-revenue-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
  for (const report of records) for (const person of report.people || []) for (const proposal of person.proposals || []) {
    if (person.slug !== founder.slug || !proposal.revenue || JSON.stringify(proposal.revenue.mrr) !== JSON.stringify(founder.mrr)) continue;
    assert.ok(report.changed.includes(founder.slug)); assert.equal(report.errors.length, 0);
    assert.ok(founder.mrr && Number.isFinite(founder.mrr.monthly) && founder.mrr.monthly > 0);
    assert.equal(founder.revenueNote, proposal.revenue.revenueNote);
    const period = claimPeriod(founder.mrr.asOf); assert.ok(period);
    if (person.priorClaim) assert.ok(period > (claimPeriod(person.priorClaim.asOf) || '9999-99'), 'measurement period must advance');
    assert.equal(proposal.document.url, founder.mrr.source);
    assert.ok(person.checks.some((c: { url: string; outcome: string }) => c.url === founder.mrr!.source && c.outcome === 'newer-revenue-claim'));
    assert.equal(proposal.document.evidence, 'verified');
    assert.ok(KNOWLEDGE[founder.slug].some(d => d.url === founder.mrr!.source && ['verified', 'curated'].includes(d.evidence) && d.summary.includes(proposal.document.summary)));
    assert.ok(founder.mrr.label); assert.ok(PERSONAS[founder.slug].includes(founder.mrr.label));
    assert.ok(founder.mrr.source); assert.ok(PERSONAS[founder.slug].includes(founder.mrr.source));
    return;
  }
  originalAssertions();
}
