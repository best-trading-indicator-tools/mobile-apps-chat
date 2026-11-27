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
import { BENCHMARKS, CATEGORIES, categorySlug } from '@/lib/seo/benchmarks';
import { questionTopics, topicHubPath } from '@/lib/seo/questions';
import { TEMPLATES } from '@/lib/seo/templates';
import { DEBATES } from '@/lib/seo/debates';
import { MCP_CLIENTS } from '@/lib/seo/mcp-clients';
import { GALLERY_NICHES } from '@/lib/seo/paywall-library';
import { TRACK_IDS } from '@/lib/growth-iq/tracks';
import { COURSE_IDS } from '@/lib/course';
import { CHAPTERS } from '@/lib/course-chapters';
import { trendWeeks } from '@/lib/seo/trends';
import { APP_IDEAS, IDEAS_CHECKED } from '@/lib/ideas';
import { sentIssues } from '@/lib/newsletter-issues';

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
    ...sentIssues().map(issue => ({ url: `${origin}/newsletter/${issue.number}`, lastModified: issue.sentAt! })),
    ...GLOSSARY.map(term => ({ url: `${origin}/glossary/${term.slug}` })),
    ...PLAYBOOKS.map(playbook => ({ url: `${origin}/playbooks/${playbook.slug}` })),
    ...APP_ENTITIES.map(app => ({ url: `${origin}/apps/${app.slug}` })),
    ...COMPARISONS.map(comparison => ({ url: `${origin}/vs/${comparison.slug}`, lastModified: comparison.checked })),
    ...BENCHMARKS.map(b => ({ url: `${origin}/benchmarks/${b.slug}` })),
    ...CATEGORIES.map(c => ({ url: `${origin}/benchmarks/${categorySlug(c)}` })),
    ...questionTopics().map(p => ({ url: origin + topicHubPath(p.slug) })),
    ...TEMPLATES.map(t => ({ url: `${origin}/templates/${t.slug}` })),
    ...DEBATES.map(d => ({ url: `${origin}/debates/${d.slug}` })),
    ...MCP_CLIENTS.map(c => ({ url: `${origin}/connect/${c.id}` })),
    ...GALLERY_NICHES.map(n => ({ url: `${origin}/paywalls/${n.id}`, lastModified: '2026-11-16' })),
    ...TRACK_IDS.map(t => ({ url: `${origin}/growth-iq/${t}`, lastModified: '2026-11-16' })),
    ...COURSE_IDS.map(id => ({ url: `${origin}/course/${id}` })),
    ...Object.entries(CHAPTERS).flatMap(([step, chapters]) => chapters.map(c => ({ url: `${origin}/course/${step}/${c.id}` }))),
    ...APP_IDEAS.map(i => ({ url: `${origin}/ideas/${i.slug}`, lastModified: IDEAS_CHECKED })),
    ...trendWeeks().map(w => ({ url: `${origin}/trends/${w.slug}`, lastModified: w.to })),
    ...(isReleasedToolPath('/tools/subscription-pricing') ? CATEGORIES.map(c => ({ url: `${origin}/tools/subscription-pricing/${categorySlug(c)}` })) : []),
  ];
}
