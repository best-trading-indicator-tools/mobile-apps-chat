export const datafastSite = {
  websiteId: 'dfid_AR2ZIQxw7drcjNVZzlP7y',
  domain: 'gimmethesauce.com',
};

export function isDatafastHost(hostname: string) {
  return hostname === datafastSite.domain || hostname === `www.${datafastSite.domain}`;
}
