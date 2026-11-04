import { unified } from 'unified';
import remarkParse from 'remark-parse';

export function markdownLinks(body) {
  const tree = unified().use(remarkParse).parse(body);
  const definitions = new Map();
  const links = [];
  const walk = (node, visit) => { visit(node); for (const child of node.children || []) walk(child, visit); };
  walk(tree, node => { if (node.type === 'definition') definitions.set(node.identifier, node.url); });
  walk(tree, node => {
    const url = node.type === 'link' ? node.url : node.type === 'linkReference' ? definitions.get(node.identifier) : undefined;
    if (url) links.push(url);
  });
  return links;
}

export function internalLinkError(href, post, { posts, topics, paths }) {
  if (/^https?:\/\/(?:www\.)?gimmethesauce\.com(?:[/:?#]|$)/i.test(href) || href.startsWith('//')) return 'Use a canonical root-relative internal URL';
  if (!href.startsWith('/')) return null;
  const path = href.split('#')[0];
  if (path.includes('?') || (path.length > 1 && path.endsWith('/'))) return 'Use the canonical path without a query or trailing slash';
  if (path.startsWith('/chat/')) return post.mentors.some(slug => path === '/chat/' + slug) ? null : 'Inline mentor must be one of this article’s verified mentors';
  if (path.startsWith('/blog/topics/')) return topics.some(topic => path === '/blog/topics/' + topic.slug && posts.filter(post => post.section === topic.slug).length >= 2) ? null : 'Topic guide has fewer than two planned articles or is unknown';
  if (path.startsWith('/blog/')) return posts.some(target => path === '/blog/' + target.slug && target.slug !== post.slug) ? null : 'Unknown article or self-link';
  return paths.includes(path) ? null : 'Unknown public page';
}
