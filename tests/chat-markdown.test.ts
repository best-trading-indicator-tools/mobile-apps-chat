import test from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Nodes, Root } from 'mdast';
import { remarkChatLayout, withoutEmDashes } from '../src/lib/chat-markdown';

const parser = unified().use(remarkParse).use(remarkGfm);
function renderTree(markdown: string, splitLongParagraphs = true): Root {
  const tree = parser.runSync(parser.parse(markdown)) as Root;
  remarkChatLayout({ splitLongParagraphs })(tree);
  return tree;
}
function content(node: Nodes): string {
  return 'value' in node ? node.value : 'children' in node ? node.children.map(content).join('') : '';
}
function nodes(tree: Nodes, type: string): Nodes[] {
  return [...(tree.type === type ? [tree] : []), ...('children' in tree ? tree.children.flatMap(child => nodes(child, type)) : [])];
}

const wall = 'A million views can look impressive, but they do not tell you whether the ad is reaching people who need your product. I would keep the budget steady while checking what happens after someone watches it. Compare the clicks, installs and paid users before making a decision about increasing spend. The [original post](https://example.com/posts/123.45?amount=39.99) gives context for that example, and **a different audience can produce a different result**. Check whether the ad makes the product clear and whether the onboarding delivers what was promised. A useful next step is to look at the same cohort through the whole funnel, rather than compare views from one week with purchases from another. If the results already support the current budget, there is no need to invent a creative problem just to fill a checklist.';

test('saved wall-of-text replies become spaced paragraphs without changing words, links or emphasis', () => {
  const original = parser.runSync(parser.parse(wall)) as Root;
  const formatted = renderTree(wall);
  assert.ok(formatted.children.length >= 3);
  assert.ok(formatted.children.every(node => node.type === 'paragraph' && content(node).trim().length > 0));
  assert.equal(content(formatted), content(original));
  assert.deepEqual(nodes(formatted, 'link'), nodes(original, 'link'));
  assert.deepEqual(nodes(formatted, 'strong'), nodes(original, 'strong'));
});

test('existing short paragraphs and structured Markdown keep their layout', () => {
  const structured = `Short answer.\n\nA different thought.\n\n- ${wall}\n\n> ${wall}\n\n| Metric | Value |\n| --- | --- |\n| Price | $39.99 |\n\n\`\`\`js\nconst label = "keep—exact";\n\`\`\``;
  const original = parser.runSync(parser.parse(structured)) as Root;
  assert.deepEqual(renderTree(structured), original);
});

test('removes prose em dashes but preserves literal code, exact quotes and URL destinations', () => {
  const tree = renderTree('Keep it — it works. Try 10—20 users. Use `a—b`. Read [this — source](https://example.com/a—b). “Quoted—exactly.”\n\n> A verbatim quote — preserved.');
  assert.match(content(tree), /Keep it, it works\. Try 10 to 20 users/);
  assert.match(content(tree), /this, source/);
  assert.equal(nodes(tree, 'inlineCode').map(content)[0], 'a—b');
  const link = nodes(tree, 'link')[0];
  assert.ok(link.type === 'link' && link.url === 'https://example.com/a—b');
  assert.match(content(tree), /“Quoted—exactly\.”/);
  assert.equal(content(nodes(tree, 'blockquote')[0]), 'A verbatim quote — preserved.');
  assert.equal(withoutEmDashes('What next — and why?'), 'What next, and why?');
  // An em dash right after bold text or a link must not glue the words together.
  assert.equal(content(renderTree('A **28.1% median across regions**—measured within 30 days.')), 'A 28.1% median across regions, measured within 30 days.');
  assert.equal(content(renderTree('See [the report](https://example.com) — then decide.')), 'See the report, then decide.');
  assert.equal(content(renderTree('— Opening dash.')), 'Opening dash.');
});

test('streaming does not reshuffle paragraphs; completed replies format deterministically', () => {
  const streaming = renderTree(wall, false);
  assert.equal(streaming.children.length, 1);
  const completed = renderTree(wall);
  const again = structuredClone(completed);
  remarkChatLayout()(again);
  assert.deepEqual(again, completed);
  assert.equal(content(completed), content(streaming));
});

test('script-table line breaks render without enabling arbitrary HTML', () => {
  const tree = renderTree('| Timing | Copy |\n| --- | --- |\n| 0–3s | First line<br>Second line<br />Third line |');
  assert.equal(nodes(tree, 'break').length, 2);
  assert.equal(nodes(tree, 'html').length, 0);
  const unsafe = renderTree('Text <br onclick="alert(1)"> remains untrusted.');
  assert.equal(nodes(unsafe, 'break').length, 0);
  assert.equal(nodes(unsafe, 'html').length, 1);
});
