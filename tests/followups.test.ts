import test from 'node:test';
import assert from 'node:assert/strict';
import { splitReply, followupSuggestions, FOLLOWUP_INSTRUCTIONS } from '../src/lib/chat-followups';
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
