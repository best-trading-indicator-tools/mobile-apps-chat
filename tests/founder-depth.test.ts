import test from 'node:test';
import assert from 'node:assert/strict';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';

// Ten practical questions that need founder-specific decisions, not generic advice.
// This checks grounding/retrieval; it is not a claim that a live model was evaluated.
const questions = [
  ['matt-epstein', 'Should a bootstrapped consumer app spend $150K on an X launch to get signups?', '8d130210546db6cc'],
  ['josh-mohrer', 'Why did Meta ads stop working for Wave and should a work-week app use a 3-day or 7-day trial?', '1ec734af21e926e2'],
  ['jay-raavi', 'Should my meetup app be about profiles or spontaneous plans and should the core be free?', 'a7ee41887ba82053'],
  ['yves-benchimol', 'Should I build a streak with a freeze or weekly leagues first for retention?', 'c7776a9a7a8f7ce4'],
  ['jesse-venticinque', 'How did Fitbod choose between a card-required time trial and a three-workout activity trial?', '4ea2db5c6dbdb589'],
  ['jack-friks', 'How many organic video formats did Curiosity Quench test before the 2x2 grid worked?', '741a8ccccb39718b'],
  ['jake-motyl', 'What should a CampusLaunch sorority activation package deliver besides the hero video?', '4f5f4179f882aba8'],
  ['alex-vech', 'Why did Boost App Social sell after Meta bans and how many video creatives carried the ad budget?', '92b6b34524238241'],
  ['david-attias', 'Why did STOPPR revenue drop after influencer views and how should I negotiate a guaranteed-view deal?', '2560d938aaef94cc'],
  ['guillem-ros', 'Did Hevy validate its three-pillar MVP with a survey or interactive prototypes?', 'd587902822dc2d96'],
];

for (const [slug, question, expectedId] of questions) {
  test(`${slug}: relevant decisions are retrievable with their source attribution`, () => {
    const notes = retrieveKnowledge(KNOWLEDGE[slug], question);
    const expected = notes.find(note => note.id === expectedId);
    assert.ok(expected, `${question}\nRetrieved: ${notes.map(note => note.title).join('; ')}`);
    assert.match(expected.url, /^https:\/\//);
    assert.ok(expected.publishedAt);
    assert.ok(['verified', 'curated'].includes(expected.evidence));
    assert.ok(notes.every(note => KNOWLEDGE[slug].some(original => original.id === note.id)));
    assert.ok(JSON.stringify(notes).length <= 12_000);
  });
}

// Nov 27 2026: a library entry with "coverage" and "limits" fields passed the founders build but
// broke the deploy's type check. build-founders now rejects unknown fields; keep the output clean.
test('founder library notes carry only KnowledgeDocument fields', () => {
  const allowed = new Set(['id', 'url', 'title', 'type', 'evidence', 'summary', 'excerpt', 'checkedAt', 'publishedAt', 'topics', 'principle']);
  for (const [slug, docs] of Object.entries(KNOWLEDGE)) {
    for (const doc of docs) {
      const extra = Object.keys(doc).filter(key => !allowed.has(key));
      assert.deepEqual(extra, [], `${slug} ${doc.id} has unknown fields`);
    }
  }
});
