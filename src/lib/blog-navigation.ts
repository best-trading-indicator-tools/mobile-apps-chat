import topics from '../../content/blog-topics.json';
import { isReleasedToolPath } from './tool-calendar';

export type ArticleNavigation = { slug: string; section: string; date: string; updated?: string; title: string; guideNote: string; mentors: string[] };
export type FieldNote = { title: string; url: string; decision: string };

// Callers supply only released articles. Two distinct guides are the minimum for a useful hub.
export function articleTopics<T extends ArticleNavigation>(published: T[]) {
  return topics.flatMap(topic => {
    const articles = published.filter(post => post.section === topic.slug);
    return articles.length >= 2 ? [{ ...topic, articles }] : [];
  });
}

export function mentorFieldNotes(published: ArticleNavigation[], slug: string): FieldNote[] {
  return published.filter(post => post.mentors.includes(slug)).slice(0, 3).map(post => ({
    title: post.title, url: 'https://gimmethesauce.com/blog/' + post.slug, decision: post.guideNote,
  }));
}

export function isReleasedBlogLink(href: string, published: ArticleNavigation[]) {
  if (!isReleasedToolPath(href)) return false;
  if (!href.startsWith('/blog/')) return true;
  const path = href.split('#')[0];
  if (path.startsWith('/blog/topics/')) return articleTopics(published).some(topic => path === '/blog/topics/' + topic.slug);
  return published.some(post => path === '/blog/' + post.slug);
}
