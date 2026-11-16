import type { MetadataRoute } from 'next';
import paths from '@/data/search-paths.generated.json';
import { publishedArticles } from '@/lib/blog';
import { articleTopics } from '@/lib/blog-navigation';
import { getFounder } from '@/lib/founders';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { APP_ENTITIES } from '@/lib/seo/apps';
import { COMPARISONS } from '@/lib/seo/comparisons';
import { GLOSSARY } from '@/lib/seo/glossary';
import { PLAYBOOKS } from '@/lib/seo/playbooks';
import { lastChecked } from '@/lib/seo/founder-profile';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = 'https://gimmethesauce.com';
  const published = await publishedArticles();
  const page = (path: string) => {
    const founder = /^\/chat\/([a-z0-9-]+)$/.exec(path);
    const checked = founder ? lastChecked(getFounder(founder[1])!) : undefined;
    return { url: origin + path, ...(checked ? { lastModified: checked } : {}) };
  };
  return [
    ...paths.filter(path => isReleasedToolPath(path)).map(page),
    ...published.map(post => ({ url: origin + '/blog/' + post.slug, lastModified: post.updated || post.date, images: [origin + post.image.src] })),
    ...articleTopics(published).map(topic => ({ url: origin + '/blog/topics/' + topic.slug, lastModified: topic.articles.map(post => post.updated || post.date).sort().at(-1) })),
    ...GLOSSARY.map(term => ({ url: `${origin}/glossary/${term.slug}` })),
    ...PLAYBOOKS.map(playbook => ({ url: `${origin}/playbooks/${playbook.slug}` })),
    ...APP_ENTITIES.map(app => ({ url: `${origin}/apps/${app.slug}` })),
    ...COMPARISONS.map(comparison => ({ url: `${origin}/vs/${comparison.slug}`, lastModified: comparison.checked })),
  ];
}
