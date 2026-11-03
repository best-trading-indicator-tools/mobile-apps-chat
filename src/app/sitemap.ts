import type { MetadataRoute } from 'next';
import paths from '@/data/search-paths.generated.json';
import { publishedArticles } from '@/lib/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = 'https://gimmethesauce.com';
  return [
    ...paths.map(path => ({ url: origin + path })),
    ...(await publishedArticles()).map(post => ({ url: origin + '/blog/' + post.slug, lastModified: post.date, images: [origin + post.image.src] })),
  ];
}
