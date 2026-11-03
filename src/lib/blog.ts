import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import catalog from '@/data/blog.generated.json';
import { publicationDay } from './blog-calendar';

export const publishedArticles = cache(async () => {
  await connection();
  const today = publicationDay();
  return catalog.filter(article => article.date <= today);
});

export function displayArticleDate(date: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
}
