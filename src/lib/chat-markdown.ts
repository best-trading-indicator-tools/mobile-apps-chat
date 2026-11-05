import type { Nodes, Paragraph, PhrasingContent, Root } from 'mdast';

// Display only. Saved messages, source URLs and provider context stay untouched.
export function withoutEmDashes(text: string, atStart = true): string {
  // Keep literal quotations and URLs exact; new replies are prompted to paraphrase
  // rather than quote an em dash. Inline/fenced code is excluded by the AST walker.
  // A text node that follows bold text or a link is mid-sentence: keep its leading comma.
  return text.split(/(“[^”]*”|"[^"]*"|https?:\/\/[^\s]+)/g).map((part, index) => index % 2 ? part : part
    .replace(/(\d)\s*—\s*(?=[$€£]?\d)/g, '$1 to ')
    .replace(/[ \t]*—+[ \t]*/g, ', ')
    .replace(/([,;:.!?])[ \t]*,[ \t]*/g, '$1 ')
    .replace(/^, /, index === 0 && atStart ? '' : ', ')).join('');
}

function visibleText(node: Nodes): string {
  if ('value' in node) return node.value;
  return 'children' in node ? node.children.map(visibleText).join('') : '';
}

function cleanPunctuation(node: Nodes, position = 0) {
  if (node.type === 'blockquote' || node.type === 'code' || node.type === 'inlineCode') return;
  // Autolinks display the actual URL, which must remain exact.
  if (node.type === 'link' && visibleText(node) === node.url) return;
  if (node.type === 'text') node.value = withoutEmDashes(node.value, position === 0);
  if ('children' in node) node.children.forEach((child, index) => cleanPunctuation(child, index));
}

function splitParagraph(node: Paragraph): Paragraph[] {
  const text = visibleText(node);
  if (text.length < 480 || typeof Intl.Segmenter !== 'function') return [node];
  // Preserve intentional line breaks, images, and HTML layouts.
  if (node.children.some(child => ['break', 'image', 'imageReference', 'html'].includes(child.type))) return [node];

  // Inline markup is atomic: never split a link, bold phrase, code span or citation.
  let offset = 0;
  const protectedRanges = node.children.flatMap(child => {
    const start = offset;
    offset += visibleText(child).length;
    return child.type === 'text' ? [] : [{ start, end: offset }];
  });
  const boundaries: number[] = [];
  let paragraphStart = 0;
  let sentences = 0;
  for (const sentence of new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)) {
    sentences++;
    const end = sentence.index + sentence.segment.length;
    const length = end - paragraphStart;
    if (/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|e\.g|i\.e)\.\s*$/i.test(text.slice(paragraphStart, end))) continue;
    if (text.length - end < 80) continue;
    if (length < 180 && (sentences < 2 || length < 90)) continue;
    if (protectedRanges.some(range => end > range.start && end < range.end)) continue;
    boundaries.push(end);
    paragraphStart = end;
    sentences = 0;
  }
  if (!boundaries.length) return [node];

  const paragraphs: Paragraph[] = [];
  let children: PhrasingContent[] = [];
  let boundaryIndex = 0;
  offset = 0;
  for (const child of node.children) {
    const end = offset + visibleText(child).length;
    let startInChild = 0;
    while (boundaryIndex < boundaries.length && boundaries[boundaryIndex] <= end) {
      const at = boundaries[boundaryIndex] - offset;
      if (child.type === 'text') {
        if (at > startInChild) children.push({ type: 'text', value: child.value.slice(startInChild, at) });
      } else {
        children.push(child);
      }
      paragraphs.push({ type: 'paragraph', children });
      children = [];
      startInChild = at;
      boundaryIndex++;
    }
    if (startInChild < end - offset) {
      children.push(child.type === 'text' ? { type: 'text', value: child.value.slice(startInChild) } : child);
    }
    offset = end;
  }
  if (children.length) paragraphs.push({ type: 'paragraph', children });
  return paragraphs;
}

export function remarkChatLayout(options: { splitLongParagraphs?: boolean } = {}) {
  return (tree: Root) => {
    // Models commonly use plain <br> inside GFM table cells. Convert only that
    // exact inert tag to a Markdown break; never enable raw HTML or attributes.
    const lineBreaks = (node: Nodes) => {
      if (node.type === 'paragraph' || node.type === 'tableCell') node.children = node.children.map(child =>
        child.type === 'html' && /^<br\s*\/?>$/i.test(child.value.trim()) ? { type: 'break' } : child);
      if ('children' in node) node.children.forEach(lineBreaks);
    };
    lineBreaks(tree);
    cleanPunctuation(tree);
    if (options.splitLongParagraphs === false) return;
    // Only regular top-level prose. Lists, tables, quotes and code retain structure.
    tree.children = tree.children.flatMap<Root['children'][number]>(node => node.type === 'paragraph' ? splitParagraph(node) : [node]);
  };
}
