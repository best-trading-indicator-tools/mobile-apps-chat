'use client';

import { Analytics } from '@vercel/analytics/next';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useAccount } from './AccountState';
import { syncEluUser } from '@/lib/elu-identity';
import { getBrowserDataFast } from '@/lib/datafast-browser';
import { analyticsUrl } from '@/lib/usage';

export function SiteAnalytics() {
  const pathname = usePathname();
  const { user, sessionKnown } = useAccount();
  const workspaceId = user?.id ?? null;
  const advertiserDashboard = pathname === '/advertise/dashboard';

  useEffect(() => {
    // The advertiser dashboard uses its own authenticated Supabase session.
    if (!advertiserDashboard && sessionKnown) return syncEluUser(workspaceId);
  }, [advertiserDashboard, sessionKnown, workspaceId]);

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

  return <Analytics beforeSend={event => ({ ...event, url: analyticsUrl(event.url) })} />;
}
