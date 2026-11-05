'use client';

import { useEffect } from 'react';
import { trackArticleView } from '@/lib/datafast-browser';

export function ArticleAnalytics({ slug }: { slug: string }) {
  useEffect(() => {
    // Delay one task so a Strict Mode setup/cleanup replay cannot double-count.
    const timer = setTimeout(() => trackArticleView(slug), 0);
    return () => clearTimeout(timer);
  }, [slug]);
  return null;
}
