import test from 'node:test';
import assert from 'node:assert/strict';
import { chatPersona, PERSONA_ROSTER } from '../src/lib/founders';
import { datedDecisions } from '../src/lib/seo/founder-profile';

// B5 (docs/seo-overhaul.md): mentor pages were ~1.7 MB because every persona's library was inlined.
test('the chat page sends personas without their source libraries', () => {
  const roster = PERSONA_ROSTER.map(persona => chatPersona(persona));
  assert.ok(roster.every(persona => persona.library === undefined && persona.sources.length <= 1));
  assert.ok(JSON.stringify(roster).length < 200_000, 'roster payload stays small');
  const host = chatPersona(PERSONA_ROSTER[0], true);
  assert.equal(host.library, undefined);
  assert.deepEqual(host.sources, PERSONA_ROSTER[0].sources);
  assert.ok(PERSONA_ROSTER.some(persona => (persona.library?.length ?? 0) > 0), 'the shared roster keeps its libraries');
});

test('mentor key ideas are sourced and newest publication first', () => {
  for (const persona of PERSONA_ROSTER) {
    const ideas = datedDecisions(persona, 5);
    assert.ok(ideas.length <= 5);
    for (const idea of ideas) assert.match(idea.sourceUrl, /^https?:\/\//);
    const dates = ideas.map(idea => idea.publishedAt).filter(Boolean) as string[];
    assert.deepEqual(dates, [...dates].sort().reverse(), persona.slug);
    const firstUndated = ideas.findIndex(idea => !idea.publishedAt);
    if (firstUndated >= 0) assert.ok(ideas.slice(firstUndated).every(idea => !idea.publishedAt), persona.slug);
  }
});
