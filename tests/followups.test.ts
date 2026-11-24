import test from 'node:test';
import assert from 'node:assert/strict';
import { splitReply, followupSuggestions, mentorFollowups, FOLLOWUP_INSTRUCTIONS } from '../src/lib/chat-followups';
import { callRespondents, chatRespondents } from '../src/lib/call-routing';
import { modePrompt } from '../src/lib/prompt';
import { MODES } from '../src/lib/modes';
import { titleContext } from '../src/lib/chat-titles';
import { savedMessages, type HistoryMessage } from '../src/lib/chat-history';

test('parses model suggestions despite tag casing, whitespace and line-delimited lists', () => {
 const parsed=splitReply('Useful answer.\n<FOLLOWUPS >\n1. Which metric matters?\n- What should I test?\n• How do I validate this?\n</FOLLOWUPS>');
 assert.equal(parsed.text,'Useful answer.');
 assert.deepEqual(parsed.followups,['Which metric matters?','What should I test?','How do I validate this?']);
 for(const tag of ['<','<f','<FOLLO','<followup','<followups>']) assert.equal(splitReply('Answer '+tag).text.trim(),'Answer');
 assert.equal(splitReply('A < B is a comparison.').text,'A < B is a comparison.');
});

test('preserves useful model questions and fills invalid, duplicate or missing suggestions', () => {
 const messages: HistoryMessage[]=[{role:'user',content:'Which metric matters?'},{role:'assistant',content:'Track activation. <followups>Which metric matters?||What should I test?||What should I test?</followups>'}];
 const questions=followupSuggestions(messages);
 assert.equal(questions.length,3);
 assert.equal(questions[0],'What should I test?');
 assert.ok(!questions.includes('Which metric matters?'));
 assert.equal(new Set(questions).size,3);
 assert.deepEqual(splitReply('Answer <followups>'+ 'x'.repeat(160)+'||<invalid>||ok</followups>').followups,[]);
});

test('second and later answers without a model footer still get relevant new questions', () => {
 const messages: HistoryMessage[]=[
  {role:'user',content:'How do I find and vet creators before hiring them?'},
  {role:'assistant',content:'Use an application, interview and paid trial.<followups>How do I know if a creator’s audience fits my product?||What should I ask a creator before hiring them?||Which warning signs should rule a creator out?</followups>'},
  {role:'user',content:'How do I know if a creator’s audience fits my product?'},
  {role:'assistant',content:'Study their comments for audience fit. Then validate the creator in a paid trial.'},
 ];
 const second=followupSuggestions(messages,['UGC strategy','Creator hiring']);
 assert.equal(second.length,3);
 assert.ok(second.includes('What should I look for in a creator’s comments?'));
 assert.ok(second.includes('How would you score a paid creator trial?'));
 messages.push({role:'user',content:second[0]},{role:'assistant',content:'Look for specific comments about the problem, rather than generic compliments on the creator.'});
 const third=followupSuggestions(messages,['UGC strategy','Creator hiring']);
 assert.equal(third.length,3);
 assert.ok(!third.includes(second[0]));
 assert.deepEqual(followupSuggestions(savedMessages(messages),['UGC strategy','Creator hiring']),third);
});

test('fallbacks follow a changed topic instead of resetting to the persona starters', () => {
 const questions=followupSuggestions([
  {role:'user',content:'Review this UGC video.'},{role:'assistant',content:'The hook is clear.'},
  {role:'user',content:'Now help me with SEO and search intent.'},{role:'assistant',content:'Start with indexability and the intent behind each query.'},
 ],['UGC strategy','Hooks & scripts']);
 assert.equal(questions.length,3);
 assert.match(questions[0],/search.intent/);
 assert.ok(!questions.some(q=>/hook|lighting|video/.test(q)));
});

test('no suggestions are produced before a visible assistant answer', () => {
 assert.deepEqual(followupSuggestions([]),[]);
 assert.deepEqual(followupSuggestions([{role:'user',content:'Hello'}]),[]);
 assert.deepEqual(followupSuggestions([{role:'assistant',content:''}]),[]);
 assert.deepEqual(followupSuggestions([{role:'assistant',content:'<followups>What is next?</followups>'}]),[]);
});

test('fallbacks continue throughout a full-length conversation without repeating asked questions', () => {
 const messages: HistoryMessage[]=[{role:'user',content:'Help me choose my next business decision.'}];
 for(let i=0;i<19;i++) {
  messages.push({role:'assistant',content:'Consider the evidence and your constraints before committing.'});
  const questions=followupSuggestions(messages);
  assert.equal(questions.length,3,`answer ${i+1}`);
  assert.ok(questions.every(q=>!messages.some(m=>m.role==='user' && m.content===q)));
  if(i<18) messages.push({role:'user',content:questions[0]});
 }
});

test('all personas and modes reinforce followups after the main knowledge instructions', () => {
 for(const expert of [true,false]) for(const mode of MODES) assert.ok(modePrompt(mode,expert).endsWith(FOLLOWUP_INSTRUCTIONS));
 const context=titleContext([{role:'user',content:'Find good creators'},{role:'assistant',content:'Run a paid trial. <FOLLOWUPS >What should I test?</FOLLOWUPS>'}]);
 assert.equal(context[1].content,'Run a paid trial.');
});

const team = [
  { slug: 'jesse-venticinque', name: 'Jesse Venticinque', tags: ['Creators'] },
  { slug: 'rahul-vohra', name: 'Rahul Vohra', tags: ['Activation'] },
  { slug: 'jake-mor', name: 'Jake Mor', tags: ['Pricing'] },
];

test('group follow-ups use each speaker’s own reply and address only that mentor in text and calls', () => {
  const messages: HistoryMessage[] = [{ role: 'user', content: 'What should I change?' }];
  const questions = ['Which creator should I approach?', 'How would I measure activation?', 'How could I test the price?'];
  for (const i of [2, 0, 1]) {
    messages.push({ role: 'assistant', personaSlug: i ? team[i].slug : undefined, content: `Answer. <followups>${questions[i]}||What else matters?</followups>` });
  }
  const suggestions = mentorFollowups(savedMessages(messages), team);
  assert.deepEqual(suggestions.map(s => s.question), questions);
  assert.deepEqual(suggestions.map(s => s.label), ['Jesse', 'Rahul', 'Jake']);
  suggestions.forEach(({ draft }, i) => {
    assert.deepEqual(chatRespondents(draft, team), [team[i].slug]);
    assert.deepEqual(callRespondents(draft, team, team[0].slug, 'team'), [team[i].slug]);
  });
  const solo = mentorFollowups(messages, [team[1]]);
  assert.equal(solo.length, 3);
  assert.ok(solo.every(s => !s.label && s.draft === s.question));
});

test('targeted follow-ups keep the team available without reusing stale, asked or incomplete questions', () => {
  const messages: HistoryMessage[] = [
    { role: 'user', content: 'An earlier topic' },
    { role: 'assistant', personaSlug: team[0].slug, content: 'Earlier. <followups>What about that earlier topic?</followups>' },
    { role: 'user', content: '@rahul-vohra, What evidence would justify changing it?' },
    { role: 'assistant', personaSlug: team[1].slug, content: 'Paywall. <followups>What evidence would justify changing it?||Which cohort is least activated?</followups>' },
    { role: 'assistant', personaSlug: team[2].slug, replyStatus: 'stopped', content: 'Partial. <followups>Should I use this partial reply?</followups>' },
  ];
  const suggestions = mentorFollowups(messages, team);
  assert.equal(suggestions.length, 3);
  assert.equal(suggestions[1].question, 'Which cohort is least activated?');
  assert.ok(suggestions.every(s => !/earlier topic|partial reply|would justify changing it/i.test(s.question)));
  assert.equal(new Set(suggestions.map(s => s.question)).size, 3);
  assert.deepEqual(mentorFollowups([...messages, { role: 'user', content: 'A new question' }], team), []);
});

test('expanded teams get a unique question for every participant even with identical legacy replies', () => {
  const people = Array.from({length: 8}, (_, i) => ({slug: 'mentor-' + i, name: 'Alex ' + i, tags: ['activation']}));
  const messages: HistoryMessage[] = [{role: 'user', content: 'Review our onboarding'}, ...people.map(person => ({
    role: 'assistant' as const, personaSlug: person.slug, content: 'Look at the next step.',
  }))];
  const suggestions = mentorFollowups(messages, people);
  assert.equal(new Set(suggestions.map(s => s.question)).size, 8);
  assert.deepEqual(suggestions.map(s => s.label), people.map(p => p.name));
});

test('suggested next questions never invite restriction evasion', () => {
  const { followups } = splitReply('Make content for the audience you want.<followups>Should I use a VPN or proxy to force US targeting on TikTok?||How do I read the viewer-country split in TikTok analytics?||Can TikTok detect a VPN?||How do I remove the AI-generated label?||Where can I buy TikTok accounts?</followups>');
  assert.deepEqual(followups, ['How do I read the viewer-country split in TikTok analytics?', 'Can TikTok detect a VPN?']);
});
