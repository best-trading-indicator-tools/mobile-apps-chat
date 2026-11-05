import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanContentAttribution, contentGoalMetadata, releasedContentAttribution } from '../src/lib/content-attribution';
import { ChatHistory } from '../src/lib/chat-history';

test('article attribution survives reload without leaking draft text or private IDs', () => {
  const data = new Map<string, string>();
  const storage = { get length() { return data.size; }, key: (i: number) => [...data.keys()][i] || null, getItem: (key: string) => data.get(key) || null, setItem: (key: string, value: string) => { data.set(key, value); }, removeItem: (key: string) => { data.delete(key); } };
  const history = new ChatHistory(storage, ['marc-louvion']);
  const source = { kind: 'article' as const, slug: 'scheduled-cancellations-vs-churn', placement: 'inline' as const };
  const chat = history.create('marc-louvion', 'normal', null, { draft: 'Private numbers here', contentSource: source });
  history.update(chat.slug, chat.id, { messages: [], mode: 'normal', draft: 'Edited private draft' });
  const restored = new ChatHistory(storage, ['marc-louvion']).getSnapshot().conversations[0];
  assert.deepEqual(restored.contentSource, source);
  assert.deepEqual(restored.messages, [], 'CTA opens a draft, never a submitted conversation');
  assert.deepEqual(contentGoalMetadata(restored.contentSource), { content_type: 'article', content_slug: source.slug, placement: 'inline' });
  assert.equal(history.create('marc-louvion', 'normal').contentSource, undefined, 'new unrelated chats do not inherit credit');
});
test('attribution accepts released public sources and drops private or malformed metadata', () => {
  const source = { kind: 'article', slug: 'future-article', placement: 'final', draft: 'secret', conversationId: 'private' };
  assert.equal(releasedContentAttribution(source, []), undefined);
  assert.deepEqual(releasedContentAttribution(source, ['future-article']), { kind: 'article', slug: 'future-article', placement: 'final' });
  assert.equal(cleanContentAttribution({ ...source, slug: 'https://private.example/?key=secret' }), undefined);
  assert.equal(cleanContentAttribution({ kind: 'tool', slug: 'unknown-tool', placement: 'tool' }), undefined);
  assert.deepEqual(releasedContentAttribution({ kind: 'tool', slug: 'views-to-mrr', placement: 'tool' }, []), { kind: 'tool', slug: 'views-to-mrr', placement: 'tool' });
  assert.deepEqual(releasedContentAttribution({ kind: 'tool', slug: 'ads-to-payback', placement: 'tool' }, []), { kind: 'tool', slug: 'ads-to-payback', placement: 'tool' });
});
