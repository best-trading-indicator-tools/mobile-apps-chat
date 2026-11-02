'use client';

import { Analytics } from '@vercel/analytics/next';
import { initDataFast } from 'datafast';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { analyticsUrl } from '@/lib/usage';

const domain = 'gimmethesauce.com';

export function SiteAnalytics() {
  const pathname = usePathname();
  const client = useRef<ReturnType<typeof initDataFast> | null>(null);

  useEffect(() => {
    if (location.hostname !== domain && location.hostname !== `www.${domain}`) return;
    // Automatic pageviews would send the full chat or checkout query string.
    const url = new URL(analyticsUrl(location.href));
    client.current ??= initDataFast({
      websiteId: 'dfid_AR2ZIQxw7drcjNVZzlP7y',
      domain,
      cookieless: true,
      autoCapturePageviews: false,
      maxQueueSize: 1,
    });
    let active = true;
    void client.current.then(datafast => {
      if (active) return datafast.trackPageview(url.pathname + url.search);
    }).catch(() => { /* Analytics must not interrupt a visit. */ });
    return () => { active = false; };
  }, [pathname]);

  return <Analytics beforeSend={event => ({ ...event, url: analyticsUrl(event.url) })} />;
}
