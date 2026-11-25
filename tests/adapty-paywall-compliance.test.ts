import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getFounder, isAdaptyExpert, isPaywallExpert, isSourceBuiltExpert, personaSubtitle, personaProfile, personaExpertise, reportPublisher, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { personaContext } from '../src/lib/integrations/context';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { recommendMentors } from '../src/lib/problem-brief';
import { retrieveMarketingKnowledge } from '../src/lib/marketing-knowledge';
import { adaptyReportInvitation } from '../src/lib/adapty-reports';
import { personaUploadQuestions } from '../src/lib/upload-examples';
import { mentorVoiceFor } from '../src/lib/prepared-voices';
import { PERSONAS } from '../src/data/personas.generated';
import provenance from '../content/research/adapty-paywall-compliance-provenance.json';
import source from '../content/founders/adapty-paywall-compliance/source.json';

const slug = 'adapty-paywall-compliance';
const founder = getFounder(slug)!;
const ask = (content: string) => buildChatPrompt(founder, [{ role: 'user', content }], 'normal', [slug], null);

test('compliance analyst is an Adapty skill expert, discoverable and placed with the other Adapty experts', () => {
  assert.ok(founder);
  assert.equal(founder.name, 'Adapty Paywall Compliance');
  assert.equal(founder.kind, 'expert');
  assert.ok(isAdaptyExpert(founder) && isSourceBuiltExpert(founder));
  // It answers what a store accepts, not what converts: it never takes the Paywall Roaster's role or default roast mode.
  assert.equal(isPaywallExpert(founder), false);
  assert.equal(reportPublisher(founder), 'Adapty');
  assert.equal(personaSubtitle(founder), 'AI analyst · Adapty paywall-compliance skill');
  assert.equal(personaExpertise(founder), 'Compliance · Store review & consumer law');
  assert.equal(personaProfile(founder).url, 'https://adapty.io/docs/paywall-compliance-skill');
  assert.ok(listPersonas('paywall compliance', 'expert').personas.some(p => p.slug === slug));
  const tail = PERSONA_ROSTER.slice(-5).map(p => p.slug);
  assert.deepEqual(tail, ['adapty', slug, 'adapty-onboarding', 'adapty-subscriptions', 'adapty-meta-ads']);
  // No gated report behind this persona: it never invites to one.
  assert.equal(adaptyReportInvitation(slug, 'website'), '');
  // Source-built expert, not a person: calls use the labeled generic AI voice.
  assert.equal(mentorVoiceFor(slug)?.kind, 'generic');
});

test('the prompt keeps the independent identity, the finding classes and the limits', () => {
  const prompt = ask('Check my paywall: would the App Store reject it?');
  assert.match(prompt.persona, /independent AI analyst grounded in Adapty's public paywall-compliance skill/);
  assert.match(prompt.persona, /not an Adapty employee, an official Adapty service, an App Store or Google Play reviewer, or a lawyer/);
  assert.match(prompt.persona, /Never certify a pass/);
  assert.match(prompt.persona, /say "Apple has rejected", never "will reject"/);
  assert.match(prompt.persona, /say "regulators have acted on this", never "this is illegal"/);
  assert.match(prompt.persona, /deliberate hard paywall/);
  // A screenshot check must cover every row even when its detailed table was not retrieved for the turn:
  // a first run on a real paywall (November 25, 2026) skipped the button-wording row and could not cite the reviews row.
  assert.match(prompt.persona, /Every row to go through on a full check/);
  assert.match(prompt.persona, /the purchase button says it buys/);
  assert.match(prompt.persona, /reviews, ratings and user counts are real and current \(a question, never a risk; US 16 CFR Part 465/);
  assert.match(prompt.persona, /never tell an Android-only app to remove a decline/);
  assert.match(prompt.persona, /only from a SHARED WEB LOOKUP/);
  assert.match(prompt.persona, /https:\/\/adapty\.io\/docs\/prepare-your-app-for-store-review/);
  // Sauce does not relay the skill's telemetry step or its account tooling.
  assert.match(prompt.persona, /Do not send feedback anywhere/);
  assert.doesNotMatch(PERSONAS[slug], /adapty feedback|--sentiment|auth whoami|npx --yes adapty/);
  // Publisher rule: the community forum the skill names stays generic in chat-facing text.
  assert.doesNotMatch(PERSONAS[slug], /RevenueCat/i);
});

test('questions retrieve the matching rule tables and notes', () => {
  const toggle = ask('Is a free-trial toggle on my iOS paywall still allowed?').context;
  assert.match(toggle, /\| \*\*No free-trial toggle\*\* \(3\.1\.2\) \| iOS \|/);
  assert.match(toggle, /free-trial toggles on iOS paywalls have drawn rejections/);
  assert.match(ask('Can I put a Skip button on the notifications permission screen in my iOS onboarding?').context, /\*\*No Skip beside a permission prompt\*\* \(5\.1\.1\(iv\)\)/);
  assert.match(ask('Is my paywall FTC-compliant if the renewal terms are only in the footnote?').context, /\*\*The renewal is as visible as the offer\*\*/);
  assert.match(ask('Do I need a Restore purchases button on my paywall?').context, /\| \*\*Restore\*\* \(App Store 3\.1\.1\) \|/);
  const background = ask('Would Apple reject my annual paywall pricing and trial offer?').context;
  if (background.includes('<paywall_reference_data>')) assert.match(background, /For Paywall Compliance, this background is conversion data, not store rules or law/);
});

test('host integrations get source notes and the public brief without private instructions', () => {
  const host = personaContext({ slug, question: 'Do I need a restore purchases button on my paywall?', mode: 'normal' });
  assert.ok(host.sourceNotes.some(n => n.id === 'adapty-compliance-restore'));
  assert.doesNotMatch(host.personaContext, /How to advise|You are Adapty Paywall Compliance|mentor-quality-baseline/);
});

test('store review problems route to the Apple reviewer first, then the compliance analyst', () => {
  const brief = { problem: 'Apple rejected my paywall under 3.1.2', outcome: '', constraints: '', topicId: 'app-review', stage: '', product: 'mobile' as const, team: true };
  assert.deepEqual(recommendMentors(brief, PERSONA_ROSTER).map(m => m.slug), ['apple-reviewer', slug]);
});

test('the homepage has a card for it, in normal mode and without a report promise', () => {
  const page = readFileSync(new URL('../src/app/page.tsx', import.meta.url), 'utf8');
  assert.ok(page.includes('href="/chat/adapty-paywall-compliance"'));
  assert.match(page, /Adapty Paywall Compliance · Store review & consumer law/);
  assert.match(page, /A clean check is not an approval\./);
});

test('upload prompts ask the store-review question, not a conversion one', () => {
  const [primary, onboarding] = personaUploadQuestions(founder);
  assert.match(primary.question, /App Store or Google Play reject this paywall/);
  assert.match(onboarding.question, /shapes stores have rejected/);
});

test('shared notes reach other mentors with Adapty credit and limits', () => {
  for (const [question, id] of [
    ['Do I need a Restore purchases button and a Terms of Use link on my subscription paywall to pass App Review?', 'adapty-paywall-compliance-2026-required-mechanisms'],
    ['Will a free trial toggle on my iOS paywall get my app rejected?', 'adapty-paywall-compliance-2026-rejection-shapes'],
    ['Is my paywall FTC compliant if the auto-renewal terms are only in the footnote?', 'adapty-paywall-compliance-2026-consumer-law'],
  ]) {
    const note = retrieveMarketingKnowledge(question).find(n => n.id === id);
    assert.ok(note, question);
    assert.match(note!.author, /^Adapty/);
    assert.ok(note!.limits.length > 30);
  }
});

test('provenance records the pinned revision, what Sauce changed and the comparison', () => {
  assert.equal(provenance.skill.revision, source.revision);
  assert.equal(provenance.skill.skillSha256, source.sha256);
  assert.match(provenance.skill.license, /^MIT/);
  assert.equal(provenance.visuals.savedVisualCount, 0);
  assert.match(provenance.adaptation.dropped, /feedback note/);
  assert.match(provenance.adaptation.changed, /deliberate hard paywall/);
  assert.match(provenance.comparison.verdict, /No direct conflict/);
  assert.equal(provenance.comparison.internalDifference.positions.length, 3);
  assert.ok(provenance.comparison.contextDependent.every(c => c.nextStep.startsWith('Proposed test')));
  assert.equal(provenance.upstreamCredits.length, 3);
  const library = JSON.parse(readFileSync(new URL('../content/founders/adapty-paywall-compliance/library.json', import.meta.url), 'utf8'));
  // Every note is anchored to the skill at the pinned revision, so a later skill edit cannot silently change what a link shows.
  const pinned = `https://github.com/adaptyteam/adapty-skills/blob/${source.revision}/plugin/skills/paywall-compliance/`;
  const skillNotes = library.documents.filter((d: { url: string }) => d.url.startsWith(pinned));
  assert.equal(skillNotes.length, 28);
  assert.ok(library.documents.every((d: { evidence: string }) => d.evidence === 'verified'));
});
