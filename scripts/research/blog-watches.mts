import { readFileSync } from 'node:fs';
import { canonical, fetchSitemap } from './sources.mjs';

const watches: Record<string, { sitemap: string; hostname: string }> = {
  'tibo-maker': { sitemap: 'https://www.tmaker.io/_feather/blog/sitemap-posts.xml', hostname: 'tmaker.io' },
};
type Note = { id: string; url: string; evidence: string };
type Check = { url: string; outcome: string; hash?: string; reason?: string };
type BlogDiscovery = { urls: string[]; articleCount: number | null; check: Check };
type Archive = { articles: { sourceId: string; url: string; requestedUrl: string; responseUrl: string }[] };
// Preserve the four canonical URL migrations found during the initial import.
// Aliases only count as covered while their actual source note is still present.
const archive: Archive = JSON.parse(readFileSync(new URL('../../content/research/tibo-blog-archive-2026-11-05.json', import.meta.url), 'utf8'));
export const hasWatchedBlog = (slug: string) => Object.hasOwn(watches, slug);
export function pendingBlogUrls(urls: string[], checks: Check[]) {
  const complete = new Set(checks.filter(c => c.outcome !== 'unavailable').map(c => canonical(c.url)));
  return urls.filter(url => !complete.has(canonical(url)));
}
export async function discoverWatchedBlog(slug: string, documents: Note[], fetch = fetchSitemap): Promise<BlogDiscovery | undefined> {
  const watch = watches[slug];
  if (!watch) return undefined;
  try {
    const sitemap = await fetch(watch.sitemap);
    if (sitemap.url !== canonical(watch.sitemap)) throw new Error('Unexpected sitemap redirect');
    const articles = [...new Set(sitemap.urls.map(canonical))].filter(value => {
      const url = new URL(value);
      // Several real titles contain a slash (for example $15,000/mo).
      return url.hostname === watch.hostname && /^\/blog\/(?!category\/|tag\/|page\/|author\/).+/.test(url.pathname)
        && url.pathname !== '/blog/all' && !url.search;
    });
    if (!articles.length) throw new Error('No article URLs in watched sitemap');
    const useful = documents.filter(d => ['verified', 'curated'].includes(d.evidence));
    const known = new Set(useful.map(d => canonical(d.url)));
    for (const a of archive.articles) if (slug === 'tibo-maker' && useful.some(d => d.id === a.sourceId && canonical(d.url) === canonical(a.url))) {
      known.add(canonical(a.requestedUrl)); known.add(canonical(a.responseUrl));
    }
    const urls = articles.filter(url => !known.has(url));
    return { urls, articleCount: articles.length, check: { url: watch.sitemap, outcome: 'read-watched-blog-sitemap', hash: sitemap.hash,
      reason: `${articles.length} unique article links; ${urls.length} absent from verified/curated notes. Links are discovery leads only; original-text extraction and independent verification are still required.` } satisfies Check };
  } catch {
    return { urls: [], articleCount: null, check: { url: watch.sitemap, outcome: 'unavailable',
      reason: 'Watched blog sitemap could not be read or its format changed. New-article coverage is incomplete; ordinary discovery remains available.' } satisfies Check };
  }
}
