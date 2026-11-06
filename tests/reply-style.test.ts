import test from 'node:test';
import assert from 'node:assert/strict';
import roster from '../content/roster.json';
import audit from '../content/research/persona-writing-styles-2026-10-29.json';
import { replyStyle } from '../src/lib/reply-style';

test('every persona has a dated casing decision with evidence or an explicit limit', () => {
  assert.deepEqual(audit.personas.map(p => p.slug).sort(), roster.map(p => p.slug).sort());
  for (const profile of audit.personas) {
    if (['lowercase', 'mixed', 'sentence'].includes(profile.classification)) {
      assert.ok(profile.sources.length >= 2, `${profile.slug}: representative original posts`);
    }
    for (const source of profile.sources) {
      assert.ok(source.url.toLowerCase().startsWith(`https://x.com/${profile.handle?.toLowerCase()}/status/`));
      assert.ok(source.excerpt.split(/\s+/).length <= 10);
    }
    const prompt = replyStyle(profile.slug);
    assert.ok(prompt.includes(`PERSONA WRITING STYLE: ${profile.name}`));
    assert.ok(prompt.includes('Preserve proper product names'));
    assert.ok(prompt.includes('follow-up questions in every mode'));
    assert.ok(prompt.includes('Never use em dashes'));
  }
});

test('casing distinguishes lowercase i, capital I, mixed context and insufficient evidence', () => {
  for (const slug of ['roy-lee', 'jay-raavi', 'jack-friks', 'mau-baron', 'julia-pintar']) {
    assert.match(replyStyle(slug), /Use lowercase "i" and its contractions/);
    assert.doesNotMatch(replyStyle(slug), /This is a mixed, context-dependent style/);
  }
  for (const slug of ['tibo-maker', 'lucas-carry', 'alex-vech']) {
    assert.match(replyStyle(slug), /lowercase sentence openings/);
    assert.match(replyStyle(slug), /Keep the first-person pronoun "I" capitalized/);
  }
  for (const slug of ['alex-slater', 'jake-mor', 'connor-mclaren', 'henry-langmack', 'joseph-choi', 'jacob-rodri']) {
    assert.match(replyStyle(slug), /mixed, context-dependent style/);
    assert.match(replyStyle(slug), /sentence case for formal announcements/);
  }
  for (const slug of ['sarah-perl', 'marc-louvion', 'pieter-levels', 'anada-lakra']) {
    assert.match(replyStyle(slug), /Use normal sentence case and capital "I"/);
  }
  assert.match(replyStyle('ernesto-lopez'), /Capitalize the first letter of every sentence/);
  assert.match(replyStyle('ernesto-lopez'), /mid-sentence "i"/);
  assert.doesNotMatch(replyStyle('ernesto-lopez'), /use lowercase sentence openings by default/);
  for (const slug of ['jesse-venticinque', 'patrick-stuart-constant', 'yves-benchimol', 'luke-martin-fuller', 'unknown-slug']) {
    assert.match(replyStyle(slug), /not enough reliable recent personal X evidence/);
  }
  for (const slug of ['apple-reviewer', 'adapty', 'adapty-subscriptions', 'adapty-meta-ads']) {
    assert.match(replyStyle(slug), /independent analyst persona/);
  }
});
