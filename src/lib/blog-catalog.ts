import 'server-only';
import catalog from '@/data/blog.generated.json';
import { publicationDay } from './blog-calendar';

export type BlogPost = (typeof catalog)[number] & { updated?: string; faq?: { question: string; answer: string }[] };

// Used by the website and public mentor tools; never return the queued catalog to a client.
export function readPublishedArticles(today = publicationDay()): BlogPost[] {
  return (catalog as BlogPost[]).filter(article => article.date <= today);
}
