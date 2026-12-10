'use client';

import { Analytics } from '@vercel/analytics/next';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { getBrowserDataFast } from '@/lib/datafast-browser';
import { analyticsUrl } from '@/lib/usage';
import { isOwnerBrowser } from '@/lib/owner';

export function SiteAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    const client = getBrowserDataFast();
    if (!client) return;
    // Automatic pageviews would send the full chat or checkout query string.
    const url = new URL(analyticsUrl(location.href));
    let active = true;
    void client.then(datafast => {
      if (active) return datafast.trackPageview(url.pathname + url.search);
    }).catch(() => { /* Analytics must not interrupt a visit. */ });
    return () => { active = false; };
  }, [pathname]);

  return <Analytics beforeSend={event => isOwnerBrowser() ? null : { ...event, url: analyticsUrl(event.url) }} />;
}
