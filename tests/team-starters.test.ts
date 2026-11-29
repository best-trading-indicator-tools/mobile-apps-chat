import test from 'node:test';
import assert from 'node:assert/strict';
import { ChatHistory, type HistoryStorage } from '../src/lib/chat-history';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { websiteTeamPrompts, teamStartersFor } from '../src/lib/team-prompt-catalog';
import { openMentorGroup, openTeamStarter } from '../src/lib/team-starters';

class MemoryStorage implements HistoryStorage {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return Array.from(this.data.keys())[index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}
const slugs = PERSONA_ROSTER.map(person => person.slug);
const acquisition = websiteTeamPrompts().find(example => example.id === 'acquisition-review')!;
function fixture() {
  const storage = new MemoryStorage();
  let time = 100, id = 0;
  return { storage, history: new ChatHistory(storage, slugs, () => ++time, () => `team-${++id}`) };
}

test('website prompts resolve to the same named teams and never contain host-tool instructions', () => {
  const examples = websiteTeamPrompts();
  assert.equal(examples.length, 6);
  for (const example of examples) {
    assert.equal(example.people.length, example.roles.length);
    assert.ok(example.mentors.length >= 2 && example.mentors.length <= 3);
    for (const person of example.people) assert.ok(example.draft.includes(person.name));
    assert.doesNotMatch(example.draft, /MCP|list_personas|get_persona_context|connect Sauce/);
    assert.equal(teamStartersFor(example.mentors[0]).find(starter => starter.id === example.id)?.draft, example.draft);
  }
  assert.deepEqual(acquisition.mentors, ['andrew-gazdecki', 'david-attias']);
  assert.deepEqual(examples.find(example => example.id === 'price-experiment')?.mentors, ['jake-mor', 'marc-louvion']);
  assert.ok(teamStartersFor('adapty').some(example => example.id === 'paywall-team'));
  assert.equal(acquisition.href, '/chat/andrew-gazdecki?team=acquisition-review');
  assert.deepEqual(teamStartersFor('david-attias'), [], 'a starter cannot be loaded with the wrong host');
  assert.deepEqual(teamStartersFor('not-a-persona'), []);
});

test('a team link creates an unsent draft and replay preserves edits, team and product through reload', () => {
  const { history, storage } = fixture();
  const other = history.create('andrew-gazdecki', 'deep', 'another-product', { draft: 'Keep my other draft' });
  const chat = openTeamStarter(history, acquisition, 'chosen-product');
  assert.notEqual(chat.id, other.id);
  assert.equal(chat.mode, 'normal');
  assert.equal(chat.promptExampleId, acquisition.id);
  assert.equal(chat.title, acquisition.title);
  assert.equal(chat.appProfileId, 'chosen-product');
  assert.equal(chat.draft, acquisition.draft);
  assert.deepEqual(chat.mentorSlugs, ['david-attias']);
  assert.deepEqual(chat.messages, [], 'opening a team does not send or generate a reply');
  assert.equal(openTeamStarter(history, acquisition).id, chat.id, 'effect replay does not duplicate the draft');
  history.update(chat.slug, chat.id, { messages: [], mode: 'deep', draft: 'My edited brief', mentorSlugs: ['patrick-stuart-constant'] });
  const restored = new ChatHistory(storage, slugs);
  const reopened = openTeamStarter(restored, acquisition, 'different-default');
  assert.equal(reopened.id, chat.id);
  assert.equal(reopened.draft, 'My edited brief');
  assert.equal(reopened.mode, 'deep');
  assert.equal(reopened.appProfileId, 'chosen-product');
  assert.deepEqual(reopened.mentorSlugs, ['patrick-stuart-constant']);
  assert.equal(restored.getSnapshot().conversations.find(item => item.id === other.id)?.draft, 'Keep my other draft');
});

test('a finished or trashed example opens a separate draft without changing the earlier conversation', () => {
  const { history } = fixture();
  const first = openTeamStarter(history, acquisition);
  const messages = [{ role: 'user' as const, content: 'Here is my acquisition brief.' }];
  history.update(first.slug, first.id, { messages, mode: 'normal', draft: '' });
  const second = openTeamStarter(history, acquisition);
  assert.notEqual(second.id, first.id);
  history.trash(second.slug, second.id);
  const third = openTeamStarter(history, acquisition);
  assert.notEqual(third.id, second.id);
  assert.equal(history.getSnapshot().conversations.find(item => item.id === first.id)?.messages.length, 1);
  assert.ok(history.getSnapshot().conversations.find(item => item.id === second.id)?.deletedAt);
});

test('a shared chat link opens an empty chat with the same mentors and reuses it on reload', () => {
  const { history } = fixture();
  const [host, guest] = slugs;
  const chat = openMentorGroup(history, host, [guest]);
  assert.equal(chat.slug, host);
  assert.deepEqual(chat.mentorSlugs, [guest]);
  assert.equal(chat.messages.length, 0);
  assert.equal(chat.draft, '');
  assert.equal(openMentorGroup(history, host, [guest]).id, chat.id, 'reloading the link must not pile up chats');
  assert.notEqual(openMentorGroup(history, host, []).id, chat.id, 'a different group gets its own chat');
  history.update(host, chat.id, { messages: [], draft: 'my own question', mode: 'normal', mentorSlugs: [guest] });
  assert.notEqual(openMentorGroup(history, host, [guest]).id, chat.id, 'a chat the reader already started is left alone');
});
