import { publicationDay } from './blog-calendar';
// Dates only; descriptions and covers of queued tools remain server-side.
export const TOOL_RELEASES: Record<string,string> = { 'ai-app-profit':'2026-11-06', 'subscription-pricing':'2026-11-07', 'influencer-profit':'2026-11-10', 'ltv':'2026-11-17', 'app-store-fees':'2026-11-19', 'trial-to-paid':'2026-11-21', 'churn-to-lifetime':'2026-11-23', 'creative-testing':'2026-11-25', 'roas-calculator':'2026-12-04', 'cpm-calculator':'2026-12-04' };
export function isReleasedToolPath(path:string, today=publicationDay()) {
  const match=/^\/tools\/([^/?#]+)(?:[/?#]|$)/.exec(path) ?? /^\/tool-art\/([^/]+)\.(?:svg|png)$/.exec(path);
  return !match || !TOOL_RELEASES[match[1]] || TOOL_RELEASES[match[1]]<=today;
}
