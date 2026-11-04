import 'server-only';
import catalog from '@/data/blog.generated.json';
import { publicationDay } from './blog-calendar';

// Used by the website and public mentor tools; never return the queued catalog to a client.
export function readPublishedArticles(today = publicationDay()) {
  return catalog.filter(article => article.date <= today);
}
