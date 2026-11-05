import type { MetadataRoute } from 'next';
import paths from '@/data/search-paths.generated.json';
import { publishedArticles } from '@/lib/blog';
import { articleTopics } from '@/lib/blog-navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = 'https://gimmethesauce.com';
  const published = await publishedArticles();
  return [
    ...paths.filter(path=>isReleasedToolPath(path)).map(path => ({ url: origin + path })),
    ...published.map(post => ({ url: origin + '/blog/' + post.slug, lastModified: post.updated || post.date, images: [origin + post.image.src] })),
    ...articleTopics(published).map(topic => ({ url: origin + '/blog/topics/' + topic.slug, lastModified: topic.articles.map(post => post.updated || post.date).sort().at(-1) })),
  ];
}
