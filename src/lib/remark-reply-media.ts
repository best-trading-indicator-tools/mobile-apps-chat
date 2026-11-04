import type { Nodes, Root, RootContent, Paragraph } from 'mdast';
import { parseReplyVisual, publicMediaUrl, youtubeReference, xPostReference } from './reply-visuals';
import { prettyReplyJson } from './reply-json';

export type ReplyMedia = { type: 'youtube' | 'image' | 'x-post'; url: string; label: string };
const plainText = (node: Nodes): string => 'value' in node ? node.value : 'children' in node ? node.children.map(plainText).join('') : '';

/** Keep source links intact, adding bounded cards beside the paragraphs that cite them. */
export function remarkReplyMedia({ pending = false }: { pending?: boolean } = {}) {
  return (tree: Root) => {
    const definitions = new Map(tree.children.filter(n => n.type === 'definition').map(n => [n.identifier.toLowerCase(), n.url]));
    const seen = new Set<string>();
    let videos = 0, images = 0, posts = 0, visuals = 0;
    function visit(node: Nodes, cards: ReplyMedia[]): void {
      if (node.type === 'code') {
        const language = node.lang?.toLowerCase();
        // Some models omit our fence label or call the diagram JSON. Infer only
        // complete, strictly validated specs; other code languages stay literal.
        if (!pending && (!language || language === 'json') && parseReplyVisual(node.value)) node.lang = 'sauce-visual';
        if (node.lang === 'sauce-visual') {
          if (++visuals > 2) node.data = { hProperties: { 'data-visual-limit': true } };
        } else if (!pending && (!language || language === 'json')) {
          const pretty = prettyReplyJson(node.value);
          if (pretty !== null) {
            node.value = pretty;
            node.lang = 'json';
            node.data = { hProperties: { 'data-reply-json': true } };
          }
        }
        return;
      }
      if (node.type === 'inlineCode' || node.type === 'html') return;
      const url = 'url' in node ? node.url : 'identifier' in node ? definitions.get(node.identifier.toLowerCase()) : undefined;
      if (node.type === 'image' || node.type === 'imageReference') {
        const safe = publicMediaUrl(url);
        const label = (node.alt || 'Image reference').slice(0, 200);
        // Validate and bound image references before the renderer loads them automatically.
        Object.assign(node, { type: 'link', url: safe || '', children: [{ type: 'text', value: label }], data: undefined });
        if (!pending && safe && images < 2 && seen.size < 4 && !seen.has(safe)) {
          seen.add(safe); images++; cards.push({ type: 'image', url: safe, label });
        }
        return;
      }
      if (node.type === 'link' || node.type === 'linkReference') {
        const video = youtubeReference(url);
        if (!pending && video && videos < 2 && seen.size < 4 && !seen.has(video.id)) {
          seen.add(video.id); videos++;
          const label = plainText(node).slice(0, 200);
          cards.push({ type: 'youtube', url: video.url, label: label && label !== url ? label : 'Referenced YouTube video' });
        }
        const post = xPostReference(url);
        if (!pending && post && posts < 2 && seen.size < 4 && !seen.has(`x:${post.id}`)) {
          seen.add(`x:${post.id}`); posts++;
          const label = plainText(node).slice(0, 200);
          cards.push({ type: 'x-post', url: post.url, label: label && label !== url ? label : 'Referenced X post' });
        }
      }
      if ('children' in node) node.children.forEach(child => visit(child, cards));
    }
    tree.children = tree.children.flatMap<RootContent>(node => {
      // Definitions are metadata, never citations on their own.
      if (node.type === 'definition') return [node];
      const standaloneImage = node.type === 'paragraph' && node.children.length === 1
        && (node.children[0].type === 'image' || node.children[0].type === 'imageReference');
      const standalonePost = node.type === 'paragraph' && node.children.length === 1
        && (node.children[0].type === 'link' || node.children[0].type === 'linkReference');
      const cards: ReplyMedia[] = [];
      visit(node, cards);
      // These cards already include their source link; keep the inline viewing action first.
      const cardReplacesLink = (standaloneImage && cards.some(card => card.type === 'image')) || (standalonePost && cards.some(card => card.type === 'x-post'));
      return [...(cardReplacesLink ? [] : [node]), ...cards.map(media => ({ type: 'paragraph', children: [], data: {
        hName: 'div', hProperties: { 'data-reply-media': JSON.stringify(media) },
      } } as Paragraph))];
    });
  };
}
