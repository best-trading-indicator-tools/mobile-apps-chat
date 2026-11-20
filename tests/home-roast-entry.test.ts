import test from 'node:test';
import assert from 'node:assert/strict';
import { claimTeamRoastAutosend, hasTeamRoastImages, openTeamRoast, stashTeamRoast, takeTeamRoastImages, teamRoastUrl } from '../src/lib/roast-entry';

class MemoryStorage { private data = new Map<string, string>(); getItem(k: string) { return this.data.get(k) ?? null; } setItem(k: string, v: string) { this.data.set(k, v); } removeItem(k: string) { this.data.delete(k); } }

type Chat = { id: string; slug: string; entry?: string; draft?: string; deletedAt?: number; messages: unknown[]; updatedAt: number; mentorSlugs?: string[] };
function memoryHistory() {
  const conversations: Chat[] = [];
  return {
    getSnapshot: () => ({ conversations }),
    create(slug: string, _mode: string, _app: unknown, starter?: { entry?: string; draft: string }) {
      const chat: Chat = { id: `chat-${conversations.length + 1}`, slug, entry: starter?.entry, draft: starter?.draft, messages: [], updatedAt: Date.now() };
      conversations.push(chat); return chat;
    },
    update(_slug: string, id: string, changes: Partial<Chat>) { Object.assign(conversations.find(c => c.id === id)!, changes); },
  };
}
const image = { id: 'a', name: 'paywall.png', mediaType: 'image/jpeg' as const, dataUrl: 'data:image/jpeg;base64,AAAA' };

test('the homepage box hands its question, picked founders and screenshots to the chat once', () => {
  (globalThis as { sessionStorage?: unknown }).sessionStorage = new MemoryStorage();
  assert.equal(teamRoastUrl('brian-chesky'), '/chat/brian-chesky?mode=roast&starter=team-roast');
  assert.equal(stashTeamRoast('Roast my paywall: $9.99/week', ['brian-chesky', 'jason-fried', 'jason-fried', 'x/../evil', 'a', 'b'], [image]), true);
  const history = memoryHistory();
  // Another founder's page does not consume a stash meant for the picked host.
  const wrongHost = openTeamRoast(history as never, 'marc-louvion');
  assert.equal(wrongHost.draft, '');
  assert.equal(stashTeamRoast('Roast my paywall: $9.99/week', ['brian-chesky', 'jason-fried'], [image]), true);
  const chat = openTeamRoast(history as never, 'brian-chesky') as unknown as Chat;
  assert.equal(chat.draft, 'Roast my paywall: $9.99/week');
  assert.deepEqual(chat.mentorSlugs, ['jason-fried']);
  assert.equal(hasTeamRoastImages(chat.id), true);
  assert.deepEqual(takeTeamRoastImages(chat.id), [image]);
  assert.equal(hasTeamRoastImages(chat.id), false);
  assert.equal(claimTeamRoastAutosend(chat.id), true);
  assert.equal(claimTeamRoastAutosend(chat.id), false, 'sent once, never on reload');
  // A reload opens the same unsent chat without a new question.
  assert.equal((openTeamRoast(history as never, 'brian-chesky') as unknown as Chat).id, chat.id);
});

test('the default team still opens with Marc as host and Pieter and Nikita as guests', () => {
  (globalThis as { sessionStorage?: unknown }).sessionStorage = new MemoryStorage();
  assert.equal(stashTeamRoast('A calorie tracker for busy people'), true);
  const chat = openTeamRoast(memoryHistory() as never) as unknown as Chat;
  assert.equal(chat.slug, 'marc-louvion');
  assert.deepEqual(chat.mentorSlugs, ['pieter-levels', 'nikita-bier']);
  assert.equal(hasTeamRoastImages(chat.id), false);
});
