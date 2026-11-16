import 'server-only';
import { publishedArticles } from '@/lib/blog';
import { publicGrowthTools } from '@/lib/growth-tools-server';

/** Released tools and articles only, so reference pages never link ahead of a release. */
export async function releasedLinks(tools: string[], guides: string[]) {
  const articles = await publishedArticles();
  const released = publicGrowthTools();
  return {
    tools: tools.map(slug => released.find(tool => tool.slug === slug)).filter(tool => tool !== undefined),
    guides: guides.map(slug => articles.find(article => article.slug === slug)).filter(article => article !== undefined),
    articles,
  };
}
