import test from 'node:test';
import assert from 'node:assert/strict';
import { getFounder } from '../src/lib/founders';
import { chatRespondents } from '../src/lib/call-routing';
import { savedMessages, type HistoryMessage } from '../src/lib/chat-history';
import { emptyAppProfile } from '../src/lib/app-profile';
import { mentorRetryContext, runMentorRound } from '../src/lib/mentor-round';
import { turnStoreMedia } from '../src/lib/turn-store-media';

const slugs = ['jesse-venticinque', 'rahul-vohra', 'jake-mor'];
const roster = slugs.map((slug) => getFounder(slug)!);
const [host] = slugs;
const connection = { provider: 'deepseek' as const, model: 'deepseek-flash', apiKey: 'fixture' };
function sequence(seed: number) {
  let state = seed;
  return (max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 0x100000000) * max);
  };
}
const profile = (id: string) => ({
  ...emptyAppProfile(),
  id,
  name: id,
  updatedAt: '2026-11-01T00:00:00.000Z',
});
for (let seed = 1; seed <= 24; seed++) {
  test('conversation sequence / seed ' + seed, async () => {
    const pick = sequence(seed);
    let history: HistoryMessage[] = [];
    let lastCompleted = host;
    const products = [profile('product-a'), profile('product-b')];
    const rounds: { index: number; people: string[]; product: string; text: string }[] = [];
    for (let turn = 0; turn < 8; turn++) {
      const product = products[pick(products.length)];
      const person = roster[pick(roster.length)];
      const other = roster[(roster.indexOf(person) + 1) % roster.length];
      const variants = [
        { text: 'What would you test next?', people: slugs, pixels: false },
        {
          text: 'Only ' + person.name + ' should answer. Use my screenshots.',
          people: [person.slug],
          pixels: true,
        },
        { text: person.name + ', translate “use my screenshots”.', people: [person.slug], pixels: false },
        {
          text: person.name + ' and ' + other.name + ', review my screenshots.',
          people: [person.slug, other.slug],
          pixels: true,
        },
        { text: 'Thanks man', people: [lastCompleted], pixels: false },
        {
          text: 'Everyone except ' + person.name + ', what next?',
          people: slugs.filter((s) => s !== person.slug),
          pixels: false,
        },
      ];
      const chosen = variants[pick(variants.length)];
      const label = 'seed ' + seed + ', turn ' + turn + ', ' + chosen.text;
      assert.equal(turnStoreMedia(chosen.text).screenshots, chosen.pixels, label);
      const actual = chatRespondents(chosen.text, roster, lastCompleted);
      assert.deepEqual(actual, chosen.people, label);
      const user: HistoryMessage = {
        role: 'user',
        content: chosen.text,
        appContext: { ...product, attachedScreenshots: [], screenshotNote: 'QA' },
      };
      if (chosen.pixels)
        user.appImages = [
          { id: 'shot-' + turn, name: 'shot', mediaType: 'image/png', dataUrl: 'data:image/png;base64,AAAA' },
        ];
      history.push(user);
      rounds.push({
        index: history.length - 1,
        people: chosen.people,
        product: product.id,
        text: chosen.text,
      });
      const failures = pick(4) === 0 ? actual[pick(actual.length)] : undefined;
      const requested: string[] = [],
        results = new Map<string, HistoryMessage>();
      await runMentorRound({
        history,
        hostSlug: host,
        participants: slugs,
        respondents: actual,
        connection,
        mode: 'normal',
        signal: new AbortController().signal,
        onReply: (slug, message) => results.set(slug, message),
        request: async (_url, init) => {
          const body = JSON.parse(String(init?.body));
          const recent = body.messages.findLastIndex((m: HistoryMessage) => m.role === 'user');
          const current = body.messages[recent];
          requested.push(body.slug);
          assert.equal(current.appContext.id, product.id, label);
          assert.equal(current.images?.length || 0, Number(chosen.pixels), label);
          assert.ok(
            body.messages.slice(0, recent).every((m: HistoryMessage) => !m.images?.length && !m.video),
            label,
          );
          return failures === body.slug
            ? Response.json({ error: 'QA outage' }, { status: 503 })
            : new Response('{"type":"delta","text":"A completed answer."}\n{"type":"done"}\n');
        },
      });
      assert.deepEqual(requested, chosen.people, label);
      for (const slug of actual) {
        const reply = results.get(slug)!;
        assert.equal(reply.replyStatus, slug === failures ? 'error' : 'complete', label);
        history.push(reply);
        if (slug !== failures) lastCompleted = slug;
      }
      if (pick(3) === 0) history = savedMessages(history);
      const prior = rounds[pick(rounds.length)],
        offset = pick(prior.people.length);
      const retry = mentorRetryContext(history, prior.index + offset + 1, host)!;
      assert.equal(retry.slug, prior.people[offset], label);
      assert.equal(retry.history[retry.userIndex].content, prior.text, label);
      assert.equal(retry.history[retry.userIndex].appContext?.id, prior.product, label);
      assert.deepEqual(retry.round.respondents, prior.people, label);
      assert.ok(
        retry.history.slice(retry.userIndex + 1).every((m) => m.replyStatus === 'complete'),
        label,
      );
    }
  });
}
