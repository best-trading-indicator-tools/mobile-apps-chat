import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { readPublishedArticles } from './blog-catalog';

export const publishedArticles = cache(async () => {
  await connection();
  return readPublishedArticles();
});

export function displayArticleDate(date: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
}
