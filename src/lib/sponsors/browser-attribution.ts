import { getDataFastClient } from 'datafast';
import type { SponsorAttribution } from './types';

/** Read the existing cookieless tracker without waiting for a network request. */
export function sponsorAttribution(): SponsorAttribution {
  const client = getDataFastClient();
  if (!client.isInitialized() || !client.isCookieless()) return {};
  return {
    datafast_visitor_id: client.getVisitorId() ?? undefined,
    datafast_session_id: client.getSessionId() ?? undefined,
  };
}
