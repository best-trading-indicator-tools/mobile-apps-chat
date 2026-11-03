import { track } from '@vercel/analytics';

// Aggregate product counts in Vercel Web Analytics (cookieless). Properties are fixed
// labels such as a persona slug, mode or provider: never message text, keys, app
// names, uploads or chat IDs. At most two properties per event (Pro plan limit).
export type UsageEvent =
  | { name: 'Tracked Chat Start' | 'Follow-up Same UTC Day' | 'Follow-up Next UTC Day'; props: { persona: string } }
  | { name: 'Mentor Duo'; props: { pair: string; first: string } }
  | { name: 'Connected Chat Started'; props: { persona: string } }
  | { name: 'Message Sent'; props: { persona: string; mode: string } }
  | { name: 'Mentor Round'; props: { mentors: number; attachment: 'none' | 'images' | 'video' } }
  | { name: 'Free Roast'; props: { persona: string; answered: boolean } }
  | { name: 'Key Connected'; props: { provider: string; purpose: 'chat' | 'search' } }
  | { name: 'Mentors Matched'; props: { mentors: number; source: 'ai' | 'local' } }
  | { name: 'Sponsor Shown'; props: { brand: string } }
  | { name: 'Sponsor Click'; props: { brand: string } }
  | { name: 'Sponsor Checkout'; props?: undefined }
  | { name: 'Connection Copied'; props: { item: string } }
  | { name: 'Share Opened'; props: { persona: string; mode: string } }
  | { name: 'Reply Shared'; props: { persona: string; action: 'download' | 'share' | 'copy' | 'x' } };

export function countUsage(event: UsageEvent) {
  try { track(event.name, event.props); } catch { /* Counting never interrupts the product. */ }
}

// Chat URLs carry private conversation IDs. Keep only campaign tags for attribution.
export function analyticsUrl(raw: string): string {
  try {
    const url = new URL(raw);
    const kept = [...url.searchParams].filter(([key]) => key.startsWith('utm_'));
    url.search = new URLSearchParams(kept).toString();
    url.hash = '';
    return url.toString();
  } catch { return raw; }
}
