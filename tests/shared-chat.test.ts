import assert from 'node:assert/strict';
import test from 'node:test';
import type { HistoryMessage } from '../src/lib/chat-history';
import { chatSnapshot, type PublishedChat } from '../src/lib/shared-chat';
import { ownerShareId, publishSharedChat, readSharedChat, removeSharedChat, snapshotSchema } from '../src/lib/shared-chat-store';
import { POST, DELETE } from '../src/app/api/shared-chats/route';

const host = 'marc-louvion';
const messages: HistoryMessage[] = [
  { role: 'user', content: 'What should we test?', imageNames: ['private-file.png'], videoName: 'private.mov' },
  { role: 'assistant', content: 'unfinished', replyStatus: 'stopped' },
  { role: 'assistant', content: 'Test the first-run experience.<followups>What next?</followups>' },
  { role: 'assistant', personaSlug: 'tim-gabe', content: 'Watch a new user.', callDisplay: 'Compare both screens.' },
  { role: 'user', content: 'A later private question' },
  { role: 'assistant', content: 'Still streaming', replyStatus: 'pending' },
];
const snapshot = chatSnapshot(host, messages);
test('public copy contains only visible text through the last finished reply, including call display and individual speakers', () => {
  assert.deepEqual(snapshot.turns, [
    { role: 'user', text: messages[0].content },
    { role: 'assistant', mentor: host, text: 'Test the first-run experience.' },
    { role: 'assistant', mentor: 'tim-gabe', text: 'Watch a new user.\n\nCompare both screens.' },
  ]);
  assert.ok(snapshotSchema.safeParse(snapshot).success);
  assert.equal(snapshotSchema.safeParse({ ...snapshot, draft: 'private' }).success, false);
  assert.equal(snapshotSchema.safeParse({ ...snapshot, turns: [{ ...snapshot.turns[1], appContext: {} }] }).success, false);
  assert.deepEqual(chatSnapshot(host, messages.slice(0, 2)).turns, []);
});

test('publication is immutable and retryable, a removal retires that URL', async () => {
  const records = new Map<string, PublishedChat | { removed: true }>();
  const storage = {
    async read(id: string) { return records.get(id) || null; },
    async write(id: string, value: PublishedChat | { removed: true }, overwrite: boolean) {
      if (records.has(id) && !overwrite) throw Error('exists');
      records.set(id, value);
    },
  };
  const id = ownerShareId('c'.repeat(64))!;
  assert.ok(id && id !== 'c'.repeat(64));
  assert.equal(ownerShareId(id), null);
  assert.equal(await readSharedChat('../private', storage), null);
  assert.deepEqual(await Promise.all([publishSharedChat(id, snapshot, storage), publishSharedChat(id, snapshot, storage)]), [true, true]);
  assert.ok(await publishSharedChat(id, { ...snapshot, turns: [] }, storage));
  assert.deepEqual((await readSharedChat(id, storage))?.turns, snapshot.turns);
  await removeSharedChat(id, storage);
  await removeSharedChat(id, storage);
  assert.equal(await readSharedChat(id, storage), null);
  assert.equal(await publishSharedChat(id, snapshot, storage), false);
});

test('public IDs and cross-origin callers cannot change a share', async () => {
  const key = 'a'.repeat(64);
  for (const [token, origin] of [[ownerShareId(key), 'https://sauce.test'], [key, 'https://other.test']]) {
    const init = { headers: { origin: origin!, authorization: 'Bearer ' + token } };
    assert.equal((await POST(new Request('https://sauce.test/api/shared-chats', { ...init, method: 'POST' }))).status, 403);
    assert.equal((await DELETE(new Request('https://sauce.test/api/shared-chats', { ...init, method: 'DELETE' }))).status, 403);
  }
});
