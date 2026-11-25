import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getFounder, isAdaptyExpert, isSourceBuiltExpert, personaSubtitle, personaProfile, reportPublisher, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { personaContext } from '../src/lib/integrations/context';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { recommendMentors } from '../src/lib/problem-brief';
import { retrieveMarketingKnowledge } from '../src/lib/marketing-knowledge';
import { PERSONAS } from '../src/data/personas.generated';
import provenance from '../content/research/adapty-onboarding-provenance.json';
import source from '../content/founders/adapty-onboarding/source.json';

const slug = 'adapty-onboarding';
const founder = getFounder(slug)!;
const ask = (content: string) => buildChatPrompt(founder, [{ role: 'user', content }], 'normal', [slug], null);

test('onboarding analyst is an Adapty report expert, discoverable and placed with the other Adapty experts', () => {
  assert.ok(founder);
  assert.equal(founder.kind, 'expert');
  assert.ok(isAdaptyExpert(founder) && isSourceBuiltExpert(founder));
  assert.equal(reportPublisher(founder), 'Adapty');
  assert.equal(personaSubtitle(founder), 'AI analyst · State of Onboarding 2026');
  assert.equal(personaProfile(founder).url, 'https://adapty.io/state-of-onboarding/');
  assert.ok(listPersonas('onboarding benchmarks', 'expert').personas.some(p => p.slug === slug));
  // Adapty Paywall Compliance sits between the two roasters since November 25, 2026.
  const tail = PERSONA_ROSTER.slice(-5).map(p => p.slug);
  assert.deepEqual(tail, ['adapty', 'adapty-paywall-compliance', slug, 'adapty-subscriptions', 'adapty-meta-ads']);
});

test('the prompt keeps the independent identity, the corrected report link and the evidence rules', () => {
  const prompt = ask('My Health & Fitness app sells mostly in the US. 18 screens, 61% of opens complete it. How do I compare?');
  assert.match(prompt.persona, /independent AI analyst/);
  assert.match(prompt.persona, /not an Adapty employee/);
  assert.match(prompt.persona, /\(https:\/\/adapty\.io\/state-of-onboarding\/\)/);
  // The skill's dead link appears only in the note that explains the correction.
  assert.equal(PERSONAS[slug].split('state-of-onboarding-2026/').length, 2);
  assert.match(PERSONAS[slug], /state-of-onboarding-2026\/, which returns 404/);
  assert.match(prompt.persona, /per user, per open or per session/);
  assert.match(prompt.persona, /Do not recommend dark patterns/);
  // The benchmark cells the question needs are retrieved, not the design tables.
  assert.match(prompt.context, /\| US \| Health & Fitness \| 59\.8 \(35\.9–69\.4; 85\.0\) \|/);
  assert.match(prompt.context, /\| US \| Health & Fitness \| 2\.88 \(1\.15–3\.4\) \| 1\.51 \(0\.96–8\.23\) \| 0\.52 \(0\.25–2\.49\) \|/);
  assert.match(prompt.context, /\| 11–20 \| 68\.0 \(50\.7–85\.4\)/);
});

test('questions retrieve the matching report tables and notes', () => {
  assert.match(ask('Most of our weekly trials are cancelled on day one. What should we change?').context, /weekly 20\.4 \/ 58\.8/);
  assert.match(ask('What completion rate do onboarding flows get in Brazil and Germany?').context, /\| Brazil \| 86\.4/);
  assert.match(ask('Our onboarding A/B test found no winner on paid conversion').context, /43 paid conversions/);
  const trial = ask('Should we test a monthly trial instead of a weekly trial after onboarding?').context;
  assert.match(trial, /For the Onboarding Roaster, the restrictions above apply only/);
});

test('host integrations get source notes and the public brief without private instructions', () => {
  const host = personaContext({ slug, question: 'first screen drop-off onboarding sessions', mode: 'normal' });
  assert.ok(host.sourceNotes.some(n => n.id === 'adapty-onboarding-first-screen'));
  assert.doesNotMatch(host.personaContext, /How to advise|You are the Adapty Onboarding Roaster|mentor-quality-baseline/);
});

test('onboarding problems route to the report expert after the founders', () => {
  const brief = { problem: 'Users drop off during onboarding before the paywall', outcome: '', constraints: '', topicId: 'onboarding', stage: '', product: 'mobile' as const, team: true };
  const team = recommendMentors(brief, PERSONA_ROSTER).map(m => m.slug);
  assert.deepEqual(team, ['jake-mor', 'jesse-venticinque', slug]);
});

test('shared notes reach other mentors with Adapty credit and limits', () => {
  for (const [question, id] of [
    ['How many screens should my onboarding have?', 'adapty-onboarding-2026-length-revenue'],
    ['A lot of users quit on the first screen of my onboarding', 'adapty-onboarding-2026-first-screen'],
  ]) {
    const note = retrieveMarketingKnowledge(question).find(n => n.id === id);
    assert.ok(note, question);
    assert.match(note!.author, /^Adapty/);
    assert.ok(note!.limits.length > 30);
  }
});

test('provenance records the source revision, link fix, no-visual decision and comparison', () => {
  const skill = 'https://github.com/vkharlan-adapt/state-of-onboarding-2026-skill';
  assert.equal(provenance.skill.url, skill);
  assert.equal(source.url, skill);
  assert.equal(provenance.skill.skillSha256, source.sha256);
  assert.match(provenance.linkCorrection, /404/);
  assert.equal(provenance.visuals.savedVisualCount, 0);
  assert.match(provenance.comparison.verdict, /No direct conflict/);
  assert.ok(provenance.comparison.contextDependent.every(c => c.nextStep.startsWith('Proposed test')));
  const library = JSON.parse(readFileSync(new URL('../content/founders/adapty-onboarding/library.json', import.meta.url), 'utf8'));
  // The 23 report passages stay intact. The weekly founder refresh may add checked follow-up
  // sources next to them (it did on November 23, 2026), as it does for the other report mentors.
  const passages = library.documents.filter((d: { url: string }) => d.url.startsWith('https://adapty.io/state-of-onboarding/report/#p'));
  assert.equal(passages.length, 23);
  assert.ok(library.documents.every((d: { evidence: string }) => d.evidence === 'verified'));
});
