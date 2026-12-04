import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import timDesignVisuals from '../content/research/tim-gabe-design-visuals.json';
import assert from 'node:assert/strict';
import test from 'node:test';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { personaContext } from '../src/lib/integrations/context';
import { detectProblemTopics, recommendMentors } from '../src/lib/problem-brief';
import { isProductDesignQuestion, canOfferProductDesigner, showProductDesignAction } from '../src/lib/product-design';
import { mentorVoiceFor } from '../src/lib/prepared-voices';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { sharedMarketingDocuments } from '../src/lib/marketing-knowledge';

test('Wyatt’s design references reach text, voice and host answers as shared research', () => {
  // Since 4 December 2026 Wyatt is also a mentor; his earlier shared notes stay shared background.
  assert.ok(getFounder('wyatt-feaster'));
  const mentor = getFounder('marc-louvion')!;
  const cases = [
    ['Would a progress bar help users know how many steps are left?', 'wyatt-feaster-progress-and-choice'],
    ['What should an empty state show before the first invoice?', 'wyatt-feaster-empty-states-and-motion'],
    ['My AI design looks generic. How should I brief it for one screen?', 'wyatt-feaster-ai-screen-revisions'],
    ['How can we test map gestures before design handoff?', 'wyatt-feaster-prototype-gestures'],
    ['How do I report a visual bug when the live button does not match Figma?', 'wyatt-feaster-live-design-qa'],
  ];
  for (const [question, id] of cases) {
    const host = personaContext({ slug: mentor.slug, question, mode: 'normal' });
    const note = host.sharedMarketing.sources.find(source => source.id === id);
    assert.ok(note, question);
    assert.equal(note.author, 'Wyatt Feaster');
    assert.equal(note.attribution, 'background');
    for (const channel of [undefined, 'voice'] as const) {
      const prompt = buildChatPrompt(mentor, [user(question)], 'normal', [mentor.slug], null, false, undefined, channel);
      assert.ok(prompt.context.includes(note.url), question);
    }
  }
  const pricing = personaContext({ slug: mentor.slug, question: 'Should I raise my monthly subscription price?', mode: 'normal' });
  assert.ok(!pricing.sharedMarketing.sources.some(source => source.author === 'Wyatt Feaster'));
});

const roster = [getFounder('tim-gabe')!, getFounder('marc-louvion')!];
const user = (content: string) => ({ role: 'user' as const, content });
const reply = (content: string) => ({ role: 'assistant' as const, content });

test('product design and premium-interface questions invite Tim on the website, in a call and in host context', () => {
  for (const question of ['How can I make my app feel premium?', 'Why does my dashboard look generic?', 'Can you critique the visual hierarchy?', 'How do I improve our SaaS product design?', 'How can I improve the design of my app?', 'Comment améliorer le design de mon appli ?', 'Comment rendre mon appli plus premium ?', 'Can you review my onboarding screen?']) {
    assert.ok(isProductDesignQuestion(question), question);
    const topic = detectProblemTopics(question)[0];
    assert.equal(topic.id, 'product-design', question);
    for (const product of ['mobile', 'saas'] as const) {
      assert.equal(recommendMentors({ topicId: topic.id, problem: question, product, team: false, constraints: '', outcome: '', stage: '' }, roster)[0].slug, 'tim-gabe');
    }
    const messages = [user(question)];
    const written = buildChatPrompt(roster[1], messages, 'normal', ['marc-louvion'], null);
    assert.match(written.context, /\[Tim Gabe\]\(\/chat\/tim-gabe\)/);
    const voice = buildChatPrompt(roster[1], messages, 'normal', ['marc-louvion'], null, false, undefined, 'voice');
    assert.match(voice.context, /offer to invite Tim Gabe to the call/);
    assert.match(personaContext({ slug: 'marc-louvion', question, mode: 'normal' }).hostAdapter, /PRODUCT DESIGN INVITATION/);
    assert.ok(showProductDesignAction([...messages, reply('I would start with the loading state.')], ['marc-louvion']));
  }
});

test('product-design offers respect topic changes, active teams, declined and duplicate invitations', () => {
  for (const question of ['How should I price my premium subscription?', 'How can I make my premium subscription cheaper in the app?', 'How do I design a database schema?', 'How can I design my lifestyle?', 'Apple rejected my app in review.', 'Could you review my acquisition budget?']) {
    assert.ok(!isProductDesignQuestion(question), question);
  }
  const design = user('How can we make our app feel premium?');
  assert.ok(!canOfferProductDesigner([design], ['tim-gabe']));
  assert.ok(!canOfferProductDesigner([design, reply('Would you like to invite Tim Gabe?'), user('How do I improve the screen layout?')], []));
  assert.ok(!canOfferProductDesigner([user("Don't invite Tim Gabe."), design], []));
  assert.ok(!canOfferProductDesigner([design, user('What about acquisition costs?')], []));
  assert.ok(!showProductDesignAction([design, reply('[Tim Gabe](/chat/tim-gabe) can help.')], []));
  assert.ok(showProductDesignAction([design, reply('Would you like me to invite Tim Gabe?')], [], true));
  assert.ok(!showProductDesignAction([design, { ...reply('retry'), replyStatus: 'error' }], []));
});

test('Tim has 25 reviewed videos, distinct refresh additions, three shared source images and a labeled voice', async () => {
  const notes = KNOWLEDGE['tim-gabe'];
  // The 25 videos reviewed on 7 November 2026 keep their timestamped summaries. The weekly refresh
  // adds his new uploads (two on 23 November 2026) as verified notes without timestamps.
  const reviewed = notes.filter(n => n.checkedAt === '2026-11-07');
  assert.equal(reviewed.length, 25);
  assert.ok(reviewed.every(n => /\d+:\d{2}/.test(n.summary)));
  assert.equal(new Set(notes.map(n => n.url)).size, notes.length);
  assert.ok(notes.every(n => n.type === 'youtube' && n.evidence === 'verified' && n.summary));
  const shared = sharedMarketingDocuments().find(n => n.id === 'tim-gabe-product-design-trust')!;
  assert.deepEqual(shared.visuals.map(v => v.timestampSeconds), [170, 528, 537]);
  assert.ok(shared.visuals.every(v => v.sourceUrl === shared.url + '&t=' + v.timestampSeconds));
  for (const asset of timDesignVisuals.assets) {
    assert.ok(shared.visuals.some(v => v.id === asset.visualId && v.sourceUrl === asset.sourceUrl));
    assert.equal(createHash('sha256').update(await readFile(asset.path)).digest('hex'), asset.savedSha256);
  }
  assert.equal(mentorVoiceFor('tim-gabe').kind, 'generic');
});
