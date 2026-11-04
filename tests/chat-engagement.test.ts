import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceEngagement } from '../src/lib/chat-engagement';

test('only a completed reply to an instrumented new chat activates the conversation', () => {
  assert.equal(advanceEngagement({}, 'reply_complete').goal, undefined, 'do not backfill old chats as new activations');
  assert.equal(advanceEngagement({}, 'submitted').goal, undefined);
  const start = advanceEngagement({}, 'first_submitted');
  assert.equal(start.goal, undefined, 'chat_started already measures the submission');
  const failed = advanceEngagement(start.state, 'reply_failed');
  assert.equal(failed.goal, 'chat_reply_failed');
  assert.equal(failed.state.firstReply, undefined);
  assert.equal(advanceEngagement(failed.state, 'submitted').goal, undefined, 'retrying after a failure is not continuation');
  const retry = advanceEngagement(failed.state, 'reply_complete');
  assert.equal(retry.goal, 'chat_first_reply');
  assert.equal(advanceEngagement(retry.state, 'reply_complete').goal, undefined, 'team answers and retries cannot duplicate first reply');
});

test('continued requires an actual submission after success and survives receipt reloads', () => {
  const first = advanceEngagement({ started: true }, 'reply_complete');
  const restored = JSON.parse(JSON.stringify(first.state));
  const gated = advanceEngagement(restored, 'connection_needed');
  assert.equal(gated.goal, 'chat_connection_needed');
  assert.equal(gated.state.continued, undefined, 'opening setup is not a submitted follow-up');
  assert.equal(advanceEngagement(gated.state, 'connection_needed').goal, undefined);
  const followup = advanceEngagement(gated.state, 'submitted');
  assert.equal(followup.goal, 'chat_continued');
  assert.equal(advanceEngagement(JSON.parse(JSON.stringify(followup.state)), 'submitted').goal, undefined);
  assert.equal(advanceEngagement(followup.state, 'first_submitted').state.continued, true, 'replays cannot reset progress');
});

test('each failed mentor request is a failure, without inventing success or continuation', () => {
  let state = advanceEngagement({}, 'first_submitted').state;
  for (let i = 0; i < 3; i++) {
    const result = advanceEngagement(state, 'reply_failed');
    assert.equal(result.goal, 'chat_reply_failed');
    state = result.state;
  }
  assert.deepEqual(state, { started: true });
});
