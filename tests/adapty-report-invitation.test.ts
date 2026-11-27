import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { personaContext } from '../src/lib/integrations/context';
import { ADAPTY_REPORT_LINKS } from '../src/lib/adapty-reports';

const links = { adapty: 'https://bit.ly/4zLM0hs', 'adapty-subscriptions': 'https://bit.ly/4Cf9lue', 'adapty-onboarding': 'https://bit.ly/4tdOIKS' };

test('the three Adapty report personas answer partially and invite users to the full report in chat, calls and hosts', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(ADAPTY_REPORT_LINKS).map(([slug, r]) => [slug, r.url])), links);
  for (const [slug, url] of Object.entries(links)) {
    const founder = getFounder(slug)!;
    const messages = [{ role: 'user' as const, content: 'How do my numbers compare with the benchmarks?' }];
    const web = buildChatPrompt(founder, messages, 'normal', [slug], null);
    assert.match(web.context, /FULL REPORT INVITATION/);
    assert.match(web.context, /answer usefully but partially/);
    assert.ok(web.context.includes(`](${url})`), slug);
    const call = buildChatPrompt(founder, messages, 'normal', [slug], null, false, undefined, 'voice');
    assert.match(call.context, /linked in the chat, and put \[Get the full .*\]\(https:\/\/bit\.ly\/\w+\) in the <display> block/);
    assert.ok(call.context.includes(url));
    const host = personaContext({ slug, question: 'How do my numbers compare?', mode: 'normal' } as never) as { hostAdapter: string };
    assert.ok(host.hostAdapter.includes(url));
  }
  const other = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: 'How do my paywall numbers compare?' }], 'normal', ['marc-louvion'], null);
  assert.doesNotMatch(other.context, /FULL REPORT INVITATION/);
  assert.match(readFileSync(new URL('../skills/sauce-mentors/SKILL.md', import.meta.url), 'utf8'), /https:\/\/bit\.ly\/4tdOIKS/);
});

test('the homepage lists all three Adapty report personas', () => {
  const page = readFileSync(new URL('../src/app/page.tsx', import.meta.url), 'utf8');
  for (const slug of ['adapty?mode=roast', 'adapty-subscriptions', 'adapty-onboarding?mode=roast']) assert.ok(page.includes(`href: "/chat/${slug}"`), slug);
});
