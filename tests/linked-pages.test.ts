import test from 'node:test';
import assert from 'node:assert/strict';
import { readableLinks as artifactLinks, cleanLinkedPages, unreadableNote } from '../src/lib/linked-pages';
import { htmlText, readClaudeArtifact, readLinkedPage } from '../src/lib/linked-pages-server';
import { prepareWebLookup } from '../src/lib/web-lookup-client';
import { cleanWebLookup, webLookupText } from '../src/lib/web-lookup';
import { mentorRequestHistory } from '../src/lib/mentor-round';

const ID = 'EhZMcw5Gw2nrx2RRN6R6Ar';
const LINK = `https://claude.ai/artifact/${ID}`;
const HOST = '6ef07e40-703f-4408-9c69-4e43cbede41f.frame.claudeusercontent.com';
const shell = `<!doctype html><html data-frame-uchost="${HOST}"><head><title>Claude Artifact</title></head><body></body></html>`;

function site(files: Record<string, string | number>) {
  const calls: string[] = [];
  const request = (async (input: string | URL | Request) => {
    const url = String(input); calls.push(url);
    if (url === LINK) return new Response(shell, { status: 200 });
    if (url === `https://${HOST}/_f/latest/`) return new Response('', { status: 302, headers: { location: `/_f/1796708779-9470/` } });
    const path = url.replace(`https://${HOST}/_f/1796708779-9470/`, '');
    const file = files[path];
    if (typeof file === 'string') return new Response(file, { status: 200 });
    return new Response('not found', { status: typeof file === 'number' ? file : 404 });
  }) as typeof fetch;
  return { request, calls };
}

test('finds claude.ai artifact links and drops fragments', () => {
  assert.deepEqual(artifactLinks(`${LINK}#slide-bd195ebf8963\ndoes it respect becker?`), [LINK]);
  assert.deepEqual(artifactLinks('https://example.com/artifact/abc https://claude.ai/chat/123'), []);
  assert.equal(cleanLinkedPages([{ url: 'https://evil.test/x', title: 't', text: 'x' }]), undefined);
});

test('reads every slide of a public Claude deck in order, with image captions and notes', async () => {
  const { request } = site({
    'project/deck.json': JSON.stringify({ title: 'Pup AI Meta campaign plan', order: ['cover', 'itch-ads'] }),
    'project/slides/cover.html': '<section><h1>Pup AI &amp; Meta</h1></section>',
    'project/slides/itch-ads.html': '<section><h2>Itchy dog, the ads</h2><img src="/_blob/1" alt="A · News card"><aside>Primary text: Up at 3am?</aside></section>',
  });
  const page = await readClaudeArtifact(LINK, AbortSignal.timeout(5000), request);
  assert.equal(page?.title, 'Pup AI Meta campaign plan');
  assert.match(page!.text, /Slide 1:\nPup AI & Meta/);
  assert.match(page!.text, /Slide 2:\nItchy dog, the ads\n\[Image: A · News card\]\nNotes: Primary text: Up at 3am\?/);
});

test('reads a plain public web page artifact and refuses private ones', async () => {
  const plain = site({ 'project/deck.json': 403, '': '<html><head><title>Ads plan</title><style>p{}</style></head><body><script>x()</script><p>$100 a day</p></body></html>' });
  const page = await readClaudeArtifact(LINK, AbortSignal.timeout(5000), plain.request);
  assert.deepEqual(page, { url: LINK, title: 'Ads plan', text: '$100 a day' });
  const closed = (async (input: string | URL | Request) => String(input) === LINK ? new Response(shell)
    : new Response('denied', { status: 403 })) as typeof fetch;
  assert.equal(await readClaudeArtifact(LINK, AbortSignal.timeout(5000), closed), null);
  assert.equal(htmlText('<p>a</p><p>b&nbsp;c</p>'), 'a\nb c');
});

test('the linked page reaches every mentor even when web search is off', async () => {
  const history = [{ role: 'user' as const, content: `${LINK}#slide-1 does it follow Becker's rules?` }];
  const request = (async (input: string | URL | Request, init?: RequestInit) => {
    assert.equal(String(input), '/api/linked-pages');
    assert.deepEqual(JSON.parse(String(init?.body)), { urls: [LINK] });
    return Response.json({ pages: [{ url: LINK, title: 'Deck', text: 'Slide 1: Budget $50 a day' }], failed: [] });
  }) as typeof fetch;
  const lookup = await prepareWebLookup(history, 'off', null, AbortSignal.timeout(5000), request);
  assert.equal(lookup.status, 'off');
  const clean = cleanWebLookup(JSON.parse(JSON.stringify(lookup)));
  assert.equal(clean?.pages?.[0].text, 'Slide 1: Budget $50 a day');
  assert.match(webLookupText(clean!), /\[LINKED PAGE the user shared: Deck[\s\S]*Budget \$50 a day[\s\S]*END LINKED PAGE/);
  const sent = mentorRequestHistory([{ ...history[0], webLookup: clean }]);
  assert.equal(sent.at(-1)?.webLookup?.pages?.length, 1);
});

test('a private artifact link tells the visitor to share it', async () => {
  const history = [{ role: 'user' as const, content: LINK }];
  const request = (async () => Response.json({ pages: [], failed: [LINK] })) as unknown as typeof fetch;
  const lookup = await prepareWebLookup(history, 'off', null, AbortSignal.timeout(5000), request);
  assert.match(lookup.note || '', /shared publicly, or paste the text/);
});

const json = (value: unknown) => new Response(JSON.stringify(value), { status: 200 });

test('finds shared ChatGPT, Gemini, Grok and Claude chat links and canonicalizes them', () => {
  assert.deepEqual(artifactLinks('a https://chat.openai.com/share/69743736-BC8C-8013-a01e-656b6ce26c68?x=1 b https://g.co/gemini/share/060ac63490d7'),
    ['https://chatgpt.com/share/69743736-bc8c-8013-a01e-656b6ce26c68', 'https://gemini.google.com/share/060ac63490d7']);
  assert.deepEqual(artifactLinks('https://grok.com/share/bGVnYWN5_d65ced9e-5c1f-4f1b-bce5-ee6362550b75 https://claude.ai/share/04393426-e2c1-4fce-a779-ad538512da66'),
    ['https://grok.com/share/bGVnYWN5_d65ced9e-5c1f-4f1b-bce5-ee6362550b75', 'https://claude.ai/share/04393426-e2c1-4fce-a779-ad538512da66']);
  assert.match(unreadableNote(['https://claude.ai/share/04393426-e2c1-4fce-a779-ad538512da66']), /Paste the conversation text/);
});

test('reads a shared ChatGPT chat along the visible branch, skipping hidden and tool messages', async () => {
  const url = 'https://chatgpt.com/share/69743736-bc8c-8013-a01e-656b6ce26c68';
  const request = (async (input: string | URL | Request) => {
    assert.equal(String(input), 'https://chatgpt.com/backend-api/share/69743736-bc8c-8013-a01e-656b6ce26c68');
    return json({ title: 'Ads plan', current_node: 'd', mapping: {
      a: { parent: null, message: { author: { role: 'system' }, content: { content_type: 'text', parts: ['hidden'] }, metadata: { is_visually_hidden_from_conversation: true } } },
      b: { parent: 'a', message: { author: { role: 'user' }, content: { content_type: 'multimodal_text', parts: [{ asset_pointer: 'x' }, 'Rate my ad'] } } },
      old: { parent: 'b', message: { author: { role: 'assistant' }, content: { content_type: 'text', parts: ['abandoned branch'] } } },
      c: { parent: 'b', message: { author: { role: 'assistant' }, content: { content_type: 'code', text: 'search()' } } },
      d: { parent: 'c', message: { author: { role: 'assistant' }, content: { content_type: 'text', parts: ['Strong hook.'] } } },
    } });
  }) as typeof fetch;
  const page = await readLinkedPage(url, AbortSignal.timeout(5000), request);
  assert.deepEqual(page, { url, title: 'ChatGPT shared chat · Ads plan', text: 'User:\n[Image]\nRate my ad\n\nChatGPT:\nStrong hook.' });
});

test('reads shared Grok and Gemini chats and never calls Claude for a shared Claude chat', async () => {
  const grok = 'https://grok.com/share/bGVnYWN5_d65ced9e';
  const grokPage = await readLinkedPage(grok, AbortSignal.timeout(5000), (async () => json({ conversation: { title: 'Pricing' },
    responses: [{ sender: 'human', message: 'Weekly or annual?' }, { sender: 'assistant', message: 'Annual first.' }] })) as unknown as typeof fetch);
  assert.equal(grokPage?.text, 'User:\nWeekly or annual?\n\nGrok:\nAnnual first.');
  const chat = [null, [[['c', 'r'], null, [['Is my paywall ok?']], [[['rc', ['Add a trial.']]]]]], [true, 'Paywall review']];
  const gemini = await readLinkedPage('https://gemini.google.com/share/060ac63490d7', AbortSignal.timeout(5000), (async (input: string | URL | Request, init?: RequestInit) => {
    assert.match(String(input), /batchexecute\?rpcids=ujx1Bf/);
    assert.match(decodeURIComponent(String(init?.body)), /060ac63490d7/);
    return new Response(`)]}'\n\n123\n${JSON.stringify([['wrb.fr', 'ujx1Bf', JSON.stringify([chat])]])}\n`);
  }) as typeof fetch);
  assert.deepEqual(gemini, { url: 'https://gemini.google.com/share/060ac63490d7', title: 'Gemini shared chat · Paywall review', text: 'User:\nIs my paywall ok?\n\nGemini:\nAdd a trial.' });
  let called = false;
  assert.equal(await readLinkedPage('https://claude.ai/share/04393426-e2c1-4fce-a779-ad538512da66', AbortSignal.timeout(5000), (async () => { called = true; return json({}); }) as unknown as typeof fetch), null);
  assert.equal(called, false);
});
