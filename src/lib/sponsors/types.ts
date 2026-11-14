export type SponsorAttribution = {
  datafast_visitor_id?: string;
  datafast_session_id?: string;
};

export type SponsorAd = {
  id: string;
  campaignId?: string;
  trackingToken?: string;
  brand: string;
  headline: string;
  description: string;
  url: string;
  logo?: string;
};

export type SponsorQuote = {
  available: boolean;
  live: boolean;
  monthlyPrice: number | null;
  paidAdvertisers: number | null;
  message?: string;
  portalUrl?: string;
  /** True when Stripe Tax adds VAT on top of the monthly rate. */
  taxExclusive?: boolean;
};

export function publicHttpsUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 450) throw new Error('Use a public HTTPS URL under 450 characters.');
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || !host.includes('.') || host.endsWith('.local') || host.endsWith('.localhost') || host.endsWith('.internal') || /^[\d.]+$/.test(host) || host.includes(':') || url.port) throw new Error('Use a public HTTPS website.');
  return url.href;
}

export function advertiserIdentity(url: string): string {
  return new URL(publicHttpsUrl(url)).hostname.replace(/^www\./, '').toLowerCase();
}
