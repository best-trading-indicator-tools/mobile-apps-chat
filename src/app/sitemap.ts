import type { MetadataRoute } from 'next';
import paths from '@/data/search-paths.generated.json';
import sourceNotes from '@/data/source-notes.generated.json';
import { publishedArticles } from '@/lib/blog';
import { publicationDay } from '@/lib/blog-calendar';
import { articleTopics } from '@/lib/blog-navigation';
import { getFounder } from '@/lib/founders';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { APP_ENTITIES } from '@/lib/seo/apps';
import { COMPARISONS } from '@/lib/seo/comparisons';
import { GLOSSARY } from '@/lib/seo/glossary';
import { PLAYBOOKS, playbookDecisions } from '@/lib/seo/playbooks';
import { BENCHMARKS, CATEGORIES, categorySlug } from '@/lib/seo/benchmarks';
import { QUESTIONS, questionsByTopic, topicHubPath } from '@/lib/seo/questions';
import { TEMPLATES } from '@/lib/seo/templates';
import { DEBATES } from '@/lib/seo/debates';
import { MCP_CLIENTS } from '@/lib/seo/mcp-clients';
import { GALLERY_NICHES } from '@/lib/seo/paywall-library';
import { REVENUE_ROWS } from '@/lib/seo/revenue-index';
import { TRACK_IDS } from '@/lib/growth-iq/tracks';
import { COURSE_IDS } from '@/lib/course';
import { CHAPTERS } from '@/lib/course-chapters';
import { trendWeeks } from '@/lib/seo/trends';
import { APP_IDEAS, IDEAS_CHECKED } from '@/lib/ideas';
import { sentIssues } from '@/lib/newsletter-issues';
import { changelogUpdated, type DataIndexPath, COURSE_OVERVIEW_UPDATED, COURSE_STEPS_UPDATED, COURSE_UPDATED, decisionsReviewed, latest, mentorUpdated, PAGE_UPDATED, SECTION_UPDATED, toolUpdated } from '@/lib/seo/sitemap-dates';

// Every URL carries a real <lastmod>: see src/lib/seo/sitemap-dates.ts for where each date comes from.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = 'https://gimmethesauce.com';
  const today = publicationDay();
  const published = await publishedArticles();
  const articleDate = (post: (typeof published)[number]) => post.updated || post.date;

  const playbookDates = new Map(PLAYBOOKS.map(p => [p.slug, latest([SECTION_UPDATED.playbooks, ...playbookDecisions(p).map(d => decisionsReviewed(d.founder.slug))])!]));
  const appDates = new Map(APP_ENTITIES.map(app => [app.slug, latest([SECTION_UPDATED.apps, ...app.sources.flatMap(s => [s.checkedAt, s.publishedAt]), ...app.decisions.map(d => decisionsReviewed(d.founder.slug)), ...app.founders.map(f => mentorUpdated(f.founder))])!]));
  const questionDate = (q: (typeof QUESTIONS)[number]) => decisionsReviewed(q.founder.slug)!;
  const debateDate = (d: (typeof DEBATES)[number]) => latest([SECTION_UPDATED.debates, decisionsReviewed(d.left.founder.slug), decisionsReviewed(d.right.founder.slug)])!;
  const stepDate = (id: string) => latest([COURSE_UPDATED[id], COURSE_STEPS_UPDATED])!;
  const weeks = trendWeeks();
  const issues = sentIssues();

  // Index and data-driven pages found by the route scan; the rest use their content date.
  const index: Record<DataIndexPath, string | undefined> = {
    '/blog': latest(published.map(articleDate)),
    '/glossary': SECTION_UPDATED.glossary,
    '/playbooks': latest([...playbookDates.values()]),
    '/apps': latest([...appDates.values()]),
    '/benchmarks': SECTION_UPDATED.benchmarks,
    '/questions': latest(QUESTIONS.map(questionDate)),
    '/templates': SECTION_UPDATED.templates,
    '/debates': latest(DEBATES.map(debateDate)),
    '/course': latest([COURSE_OVERVIEW_UPDATED, ...COURSE_IDS.map(stepDate)]),
    '/ideas': IDEAS_CHECKED,
    '/trends': weeks.at(-1)?.to,
    '/newsletter': latest([PAGE_UPDATED['/newsletter'], ...issues.map(issue => issue.sentAt)]),
    '/paywalls': SECTION_UPDATED.paywalls,
    '/growth-iq': SECTION_UPDATED.growthIq,
    '/vs': latest(COMPARISONS.map(c => c.checked)),
    '/changelog': changelogUpdated(today),
    '/revenue-index': latest(REVENUE_ROWS.map(row => mentorUpdated(row.founder))),
    // Live counters, recomputed on every request.
    '/stats': today,
  };
  const page = (path: string) => {
    const founder = /^\/chat\/([a-z0-9-]+)$/.exec(path);
    const tool = /^\/tools\/([a-z0-9-]+)$/.exec(path);
    const lastModified = founder ? mentorUpdated(getFounder(founder[1])!)
      : tool ? toolUpdated(tool[1])
      : path in index ? index[path as DataIndexPath] : PAGE_UPDATED[path];
    return { url: origin + path, ...(lastModified ? { lastModified } : {}) };
  };

  return [
    ...paths.filter(path => isReleasedToolPath(path)).map(page),
    ...published.map(post => ({ url: origin + '/blog/' + post.slug, lastModified: articleDate(post), images: [origin + post.image.src] })),
    ...articleTopics(published).map(topic => ({ url: origin + '/blog/topics/' + topic.slug, lastModified: latest(topic.articles.map(articleDate)) })),
    ...issues.map(issue => ({ url: `${origin}/newsletter/${issue.number}`, lastModified: issue.sentAt! })),
    ...GLOSSARY.map(term => ({ url: `${origin}/glossary/${term.slug}`, lastModified: SECTION_UPDATED.glossary })),
    ...PLAYBOOKS.map(playbook => ({ url: `${origin}/playbooks/${playbook.slug}`, lastModified: playbookDates.get(playbook.slug) })),
    ...APP_ENTITIES.map(app => ({ url: `${origin}/apps/${app.slug}`, lastModified: appDates.get(app.slug) })),
    ...COMPARISONS.map(comparison => ({ url: `${origin}/vs/${comparison.slug}`, lastModified: comparison.checked })),
    ...BENCHMARKS.map(b => ({ url: `${origin}/benchmarks/${b.slug}`, lastModified: SECTION_UPDATED.benchmarks })),
    ...CATEGORIES.map(c => ({ url: `${origin}/benchmarks/${categorySlug(c)}`, lastModified: SECTION_UPDATED.benchmarks })),
    ...questionsByTopic().map(g => ({ url: origin + topicHubPath(g.playbook.slug), lastModified: latest(g.questions.map(questionDate)) })),
    ...TEMPLATES.map(t => ({ url: `${origin}/templates/${t.slug}`, lastModified: SECTION_UPDATED.templates })),
    ...DEBATES.map(d => ({ url: `${origin}/debates/${d.slug}`, lastModified: debateDate(d) })),
    ...MCP_CLIENTS.map(c => ({ url: `${origin}/connect/${c.id}`, lastModified: SECTION_UPDATED.connect })),
    ...GALLERY_NICHES.map(n => ({ url: `${origin}/paywalls/${n.id}`, lastModified: SECTION_UPDATED.paywalls })),
    ...TRACK_IDS.map(t => ({ url: `${origin}/growth-iq/${t}`, lastModified: SECTION_UPDATED.growthIq })),
    ...COURSE_IDS.map(id => ({ url: `${origin}/course/${id}`, lastModified: stepDate(id) })),
    ...Object.entries(CHAPTERS).flatMap(([step, chapters]) => chapters.map(c => ({ url: `${origin}/course/${step}/${c.id}`, lastModified: COURSE_UPDATED[step] }))),
    ...APP_IDEAS.map(i => ({ url: `${origin}/ideas/${i.slug}`, lastModified: IDEAS_CHECKED })),
    ...weeks.map(w => ({ url: `${origin}/trends/${w.slug}`, lastModified: w.to })),
    ...(isReleasedToolPath('/tools/subscription-pricing') ? CATEGORIES.map(c => ({ url: `${origin}/tools/subscription-pricing/${categorySlug(c)}`, lastModified: latest([toolUpdated('subscription-pricing'), SECTION_UPDATED.benchmarks]) })) : []),
    ...sourceNotes.map(note => ({ url: origin + note.path, lastModified: note.lastModified })),
  ];
}
