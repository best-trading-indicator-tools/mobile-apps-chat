import test from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Nodes, Root } from 'mdast';
import { remarkReplyMedia } from '../src/lib/remark-reply-media';
import { parseReplyVisual, publicMediaUrl, youtubeReference, xPostReference, VISUAL_REPLY_GUIDANCE, WEBSITE_VISUAL_FORMAT } from '../src/lib/reply-visuals';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { personaContext } from '../src/lib/integrations/context';
import { prettyReplyJson } from '../src/lib/reply-json';

const video = 'M7lc1UVf-VE';
const parse = (text: string, pending = false) => {
  const parser = unified().use(remarkParse).use(remarkGfm).use(remarkReplyMedia, { pending });
  return parser.runSync(parser.parse(text)) as Root;
};
const descendants = (node: Nodes): Nodes[] => [node, ...('children' in node ? node.children.flatMap(descendants) : [])];
const cards = (tree: Root) => descendants(tree).flatMap(node => {
  const raw = node.data?.hProperties?.['data-reply-media'];
  return typeof raw === 'string' ? [JSON.parse(raw)] : [];
});

test('X post references accept only exact public status paths and remove tracking', () => {
  const id = '2083151437337333914';
  for (const url of [`https://x.com/shortformsavage/status/${id}`, `https://twitter.com/shortformsavage/status/${id}?s=20`, `https://mobile.twitter.com/shortformsavage/status/${id}/video/1`, `https://x.com/i/web/status/${id}`, `https://x.com/i/status/${id}`]) {
    const post = xPostReference(url)!;
    assert.equal(post.id, id);
    assert.equal(new URL(post.url).search, '');
  }
  for (const url of [`http://x.com/a/status/${id}`, `https://x.com.evil.example/a/status/${id}`, `https://x.com@evil.example/a/status/${id}`, `https://x.com:444/a/status/${id}`, 'https://x.com/shortformsavage', 'https://x.com/i/status/0', `https://x.com/a/status/${id}/extra`, 'https://x.com/a/status/123456789012345678901', 'javascript:alert(1)']) {
    assert.equal(xPostReference(url), null, url);
  }
});

test('every cited X post gets an inline card without consuming other media slots', () => {
  const id = '2083151437337333914';
  const text = `[Workflow](https://x.com/shortformsavage/status/${id})\n\n[Again][post]\n\n[post]: https://twitter.com/shortformsavage/status/${id}?s=20`;
  assert.deepEqual(cards(parse(text)), [{ type: 'x-post', url: `https://x.com/shortformsavage/status/${id}`, label: 'Workflow' }]);
  assert.equal(descendants(parse(text)).filter(n => n.type === 'link' || n.type === 'linkReference').length, 1);
  assert.equal(descendants(parse(`Read [the example](https://x.com/a/status/${id}) for context.`)).filter(n => n.type === 'link').length, 1);
  assert.deepEqual(cards(parse(text, true)), []);
  assert.deepEqual(cards(parse('`https://x.com/a/status/20`\n\n```js\nhttps://x.com/a/status/20\n```\n\n<iframe src="https://x.com/a/status/20"></iframe>')), []);
  const many = Array.from({ length: 5 }, (_, i) => `[Post ${i}](https://x.com/a/status/${20 + i})`).join('\n\n');
  assert.equal(cards(parse(many)).length, 5);
  const mixed = `${many}\n\n![Image](https://images.example/a.png)\n\n[Video](https://youtu.be/${video})\n\n![Extra](https://images.example/b.png)`;
  assert.equal(cards(parse(mixed)).length, 8);
  assert.equal(cards(parse(mixed)).filter(c => c.type === 'x-post').length, 5);
});

test('YouTube URLs accept watch, short, mobile, Shorts, live and embed forms, preserving valid timestamps only', () => {
  for (const url of [`https://youtube.com/watch?v=${video}`, `https://youtu.be/${video}`, `https://m.youtube.com/watch?v=${video}`, `https://www.youtube.com/shorts/${video}`, `https://www.youtube.com/live/${video}`, `https://www.youtube-nocookie.com/embed/${video}`]) assert.equal(youtubeReference(url)?.id, video);
  assert.equal(youtubeReference(`https://youtu.be/${video}?t=1h2m3s&si=tracking`)?.start, 3723);
  assert.equal(youtubeReference(`https://youtube.com/watch?v=${video}#t=90`)?.url, `https://www.youtube.com/watch?v=${video}&t=90s`);
  assert.equal(youtubeReference(`https://youtube.com/watch?v=${video}&start=99999999999999999`)?.start, 0);
  for (const url of [`https://youtube.com.evil.example/watch?v=${video}`, `https://youtube.com@evil.example/watch?v=${video}`, `https://youtube.com/playlist?list=${video}`, 'https://youtube.com/watch?v=invalid', `https://youtu.be/${video}/extra`, `https://youtube.com:444/watch?v=${video}`]) assert.equal(youtubeReference(url), null, url);
});

test('media rejects credentialed, script, data, local network and non-HTTPS URLs', () => {
  for (const url of ['javascript:alert(1)', 'data:image/svg+xml,test', 'file:///etc/passwd', '//images.example/a.jpg', 'http://images.example/a.jpg', 'https://localhost/a.png', 'https://machine.local/a.png', 'https://a.internal./x', 'https://127.0.0.1/a', 'https://0x7f000001/a', 'https://[::1]/a', 'https://user:secret@images.example/a', 'https://images.example:3000/a', 'https://x.invalid/a']) assert.equal(publicMediaUrl(url), null, url);
  assert.equal(publicMediaUrl('https://images.example/a.png?size=600'), 'https://images.example/a.png?size=600');
});

test('media previews preserve prose and citation links, resolve reference links and deduplicate videos', () => {
  const tree = parse(`Watch [the interview](https://youtu.be/${video}?t=90).\n\nAgain: https://www.youtube.com/watch?v=${video}\n\n[The same interview][interview]\n\n[interview]: https://youtu.be/${video}`);
  assert.equal(cards(tree).length, 1);
  assert.equal(cards(tree)[0].label, 'the interview');
  assert.equal(cards(tree)[0].url, `https://www.youtube.com/watch?v=${video}&t=90s`);
  assert.equal(descendants(tree).filter(n => n.type === 'link' || n.type === 'linkReference').length, 3);
  assert.equal(cards(parse(`[An interview][clip]\n\n[clip]: https://youtu.be/${video}`)).length, 1);
});

test('code, raw HTML, image alt links and incomplete streamed replies never create live media embeds', () => {
  const tree = parse(`\`https://youtu.be/${video}\`\n\n\`\`\`js\nconst u = "https://youtu.be/${video}";\n\`\`\`\n\n<iframe src="https://evil.example"></iframe>\n\n![https://youtu.be/${video}](javascript:alert)`);
  assert.equal(cards(tree).length, 0);
  const streamed = parse(`[Interview](https://youtu.be/${video})\n\n![Product](https://images.example/product.png)`, true);
  assert.equal(cards(streamed).length, 0);
  assert.equal(descendants(streamed).filter(n => n.type === 'image').length, 0);
});

test('image references become validated inline cards and repeated or excess media stays linked', () => {
  const tree = parse('![Product](https://images.example/a.png)\n\n![Same](https://images.example/a.png)\n\n![Other][image]\n\n![Third](https://images.example/c.png)\n\n[image]: https://images.example/b.png');
  assert.equal(cards(tree).length, 2);
  assert.equal(descendants(tree).filter(n => n.type === 'image' || n.type === 'imageReference').length, 0);
  assert.equal(descendants(tree).filter(n => n.type === 'link').length, 2);
  const inline = parse('See this example: ![Product](https://images.example/a.png) for context.');
  assert.equal(cards(inline).length, 1);
  assert.equal(descendants(inline).filter(n => n.type === 'text').map(n => n.value).join(''), 'See this example: Product for context.');
  const many = parse(Array.from({ length: 6 }, (_, i) => `[Video ${i}](https://youtu.be/M7lc1UVf-V${i})`).join('\n\n'));
  assert.equal(cards(many).length, 2);
});

test('native charts require finite, bounded values and an explicit basis; source charts require a safe citation', () => {
  const chart = { type: 'bars', title: 'Trials', unit: 'people', basis: 'source', source: 'https://example.com/report', items: [{ label: 'January', value: 50 }, { label: 'February', value: 100 }] };
  assert.equal(parseReplyVisual(JSON.stringify(chart))?.type, 'bars');
  for (const change of [{ source: undefined }, { source: 'javascript:alert(1)' }, { basis: undefined }, { items: [{ label: 'X', value: -1 }, { label: 'Y', value: 2 }] }, { items: [{ label: 'X', value: 1e20 }, { label: 'Y', value: 2 }] }, { items: Array(9).fill({ label: 'X', value: 2 }) }, { html: '<script>alert(1)</script>' }]) assert.equal(parseReplyVisual(JSON.stringify({ ...chart, ...change })), null);
  assert.ok(parseReplyVisual(JSON.stringify({ ...chart, basis: 'illustrative', source: undefined })));
  assert.equal(parseReplyVisual('{"type":"bars"'), null);
  assert.equal(parseReplyVisual(' '.repeat(6001)), null);
});

test('flow diagrams are bounded plain data and extra visual blocks are collapsed', () => {
  const flow = { type: 'flow', title: 'Activation', steps: [{ label: 'Useful result' }, { label: 'Return visit', detail: 'A reason to return' }] };
  assert.equal(parseReplyVisual(JSON.stringify(flow))?.type, 'flow');
  assert.ok(parseReplyVisual(JSON.stringify({ ...flow, steps: flow.steps.map(step => ({ ...step, icon: 'target' })) })));
  assert.equal(parseReplyVisual(JSON.stringify({ ...flow, steps: flow.steps.map(step => ({ ...step, icon: '<svg>' })) })), null);
  assert.equal(parseReplyVisual(JSON.stringify({ ...flow, steps: Array(7).fill({ label: 'Step' }) })), null);
  const block = '```sauce-visual\n' + JSON.stringify(flow) + '\n```';
  const codes = descendants(parse([block, block, block].join('\n\n'))).filter(n => n.type === 'code');
  assert.equal(codes[0].data?.hProperties?.['data-visual-limit'], undefined);
  assert.equal(codes[2].data?.hProperties?.['data-visual-limit'], true);
});

test('JSON and unlabeled diagram fences use the validated renderer and share its visual limit', () => {
  const flow = { type: 'flow', title: 'Hook before the scroll', steps: [{ label: 'Name the subject' }, { label: 'Show the payoff' }] };
  const raw = JSON.stringify(flow);
  const blocks = ['json', '', 'sauce-visual'].map(lang => `\`\`\`${lang}\n${raw}\n\`\`\``).join('\n\n');
  const codes = descendants(parse(blocks)).filter(n => n.type === 'code');
  assert.ok(codes.every(n => n.lang === 'sauce-visual'));
  assert.equal(codes[2].data?.hProperties?.['data-visual-limit'], true);
  assert.equal(codes[0].data?.hProperties?.['data-visual-limit'], undefined);
  for (const [language, payload] of [['javascript', raw], ['json', JSON.stringify({ ...flow, html: '<script>alert(1)</script>' })], ['json', '{"type":"flow"']]) {
    const code = descendants(parse(`\`\`\`${language}\n${payload}\n\`\`\``)).find(n => n.type === 'code')!;
    assert.notEqual(code.lang, 'sauce-visual');
  }
  const streamed = descendants(parse(blocks, true)).filter(n => n.type === 'code');
  assert.equal(streamed[0].lang, 'json');
  assert.equal(streamed[0].value, raw);
});

test('ordinary JSON gains readable indentation without changing numeric literals, strings or key order', () => {
  const raw = '{"z":2117796688278532144,"a":-0,"precise":1.2300e+20,"text":"A, [bracket]: \\"quote\\" and \\\\ slash","items":[{},[],true,null]}';
  const pretty = prettyReplyJson(raw)!;
  assert.match(pretty, /\n  "z": 2117796688278532144,/);
  assert.match(pretty, /"a": -0,/);
  assert.match(pretty, /"precise": 1\.2300e\+20,/);
  assert.deepEqual(JSON.parse(pretty), JSON.parse(raw));
  assert.equal(prettyReplyJson(pretty), pretty);
  const code = descendants(parse(`\`\`\`json\n${raw}\n\`\`\``)).find(n => n.type === 'code')!;
  assert.equal(code.value, pretty);
  assert.equal(code.data?.hProperties?.['data-reply-json'], true);
  const invalid = '{"items":[';
  assert.equal(prettyReplyJson(invalid), null);
  assert.equal(prettyReplyJson('['.repeat(41) + '0' + ']'.repeat(41)), null);
  assert.equal(prettyReplyJson(' '.repeat(100_001)), null);
});

test('website and MCP share relevance and evidence rules, with renderer-specific instructions', () => {
  const founder = getFounder('david-park')!;
  const prompt = buildChatPrompt(founder, [{ role: 'user', content: 'Explain my activation funnel' }], 'normal', [founder.slug], null);
  assert.ok(prompt.persona.includes(VISUAL_REPLY_GUIDANCE));
  assert.ok(prompt.persona.includes(WEBSITE_VISUAL_FORMAT));
  const host = personaContext({ slug: founder.slug, question: 'Explain my activation funnel', mode: 'normal' });
  assert.ok(!host.voice.includes(VISUAL_REPLY_GUIDANCE));
  assert.match(host.hostAdapter, /host.s supported formats/);
  assert.ok(!host.voice.includes(WEBSITE_VISUAL_FORMAT));
  assert.match(host.hostAdapter, /Do not emit website-only sauce-visual blocks/);
});
