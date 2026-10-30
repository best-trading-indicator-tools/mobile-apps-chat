'use client';

import { Analytics } from '@vercel/analytics/next';
import { analyticsUrl } from '@/lib/usage';

export function SiteAnalytics() {
  return <Analytics beforeSend={event => ({ ...event, url: analyticsUrl(event.url) })} />;
}
