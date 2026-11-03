import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceMilestones } from '../src/lib/conversation-usage';

const start = Date.parse('2026-11-03T23:59:00Z');
test('a team registers each unique pair once even after reload, reordering, or adding a guest', () => {
  const first = advanceMilestones({pairs:[]}, ['c','b','a'], true, start);
  assert.deepEqual(first.events.map(e=>e.props), [{persona:'c'}, {pair:'a|b',first:'a'}, {pair:'a|c',first:'a'}, {pair:'b|c',first:'b'}]);
  const later = advanceMilestones(JSON.parse(JSON.stringify(first.state)), ['c','a','b','d'], false, start+120000);
  assert.deepEqual(later.events.map(e=>e.name), ['Follow-up Next UTC Day','Mentor Duo','Mentor Duo','Mentor Duo']);
  assert.deepEqual(advanceMilestones(later.state,['c','d'],false,start+130000).events, []);
  assert.deepEqual(advanceMilestones(first.state,['c','a'],true,start).events, []);
});

test('counts same-day and exactly-24h second sends, excludes expired and pre-instrumentation cohorts', () => {
  const first = advanceMilestones({pairs:[]}, ['a'],true,start);
  assert.equal(advanceMilestones(first.state,['a'],false,start+1).events[0].name,'Follow-up Same UTC Day');
  assert.equal(advanceMilestones(first.state,['a'],false,start+86400000).events[0].name,'Follow-up Next UTC Day');
  assert.deepEqual(advanceMilestones(first.state,['a'],false,start+86400001).events,[]);
  assert.deepEqual(advanceMilestones({pairs:[]},['a','b'],false,start).events,[{name:'Mentor Duo',props:{pair:'a|b',first:'a'}}]);
});

test('the first text or voice submission counts one DataFast goal per conversation', () => {
  for (const channel of ['text', 'voice'] as const) {
    const first = advanceMilestones({ pairs: [] }, ['host', 'guest'], true, start, channel);
    assert.equal(first.chatStarted, true);
    if (channel === 'voice') assert.deepEqual(first.events, []);
    const restored = JSON.parse(JSON.stringify(first.state));
    for (const next of ['text', 'voice'] as const) {
      assert.equal(advanceMilestones(restored, ['host'], true, start + 1, next).chatStarted, false);
      assert.equal(advanceMilestones(restored, ['host'], false, start + 1, next).chatStarted, false);
    }
  }
  assert.equal(advanceMilestones({ pairs: [] }, ['host'], false, start).chatStarted, false);
  assert.equal(advanceMilestones({ first: start, pairs: [] }, ['host'], true, start, 'voice').chatStarted, false);
});
