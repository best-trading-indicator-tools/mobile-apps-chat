import {isReleasedToolPath} from './tool-calendar';
export type ContentAttribution = { kind: 'article' | 'tool'; slug: string; placement: 'inline' | 'final' | 'tool' };

// Only public content identifiers belong in analytics. Never accept draft text or a URL.
export function cleanContentAttribution(value: unknown): ContentAttribution | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as Record<string, unknown>;
  if (!['article', 'tool'].includes(String(v.kind)) || typeof v.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug) || v.slug.length > 100) return;
  if (!['inline', 'final', 'tool'].includes(String(v.placement))) return;
  if (v.kind === 'tool' && (!['views-to-mrr', 'ads-to-payback', 'creator-deal', 'ai-app-profit', 'subscription-pricing', 'influencer-profit', 'ltv', 'app-store-fees', 'trial-to-paid', 'churn-to-lifetime', 'creative-testing', 'roas-calculator', 'cpm-calculator'].includes(v.slug) || v.placement !== 'tool' || !isReleasedToolPath('/tools/'+v.slug))) return;
  if (v.kind === 'article' && v.placement === 'tool') return;
  return { kind: v.kind as ContentAttribution['kind'], slug: v.slug, placement: v.placement as ContentAttribution['placement'] };
}

export function releasedContentAttribution(value: unknown, publishedSlugs: string[]) {
  const source = cleanContentAttribution(value);
  return source && (source.kind === 'tool' || publishedSlugs.includes(source.slug)) ? source : undefined;
}

export function contentGoalMetadata(source?: ContentAttribution): Record<string, string> {
  const clean = cleanContentAttribution(source);
  return clean ? { content_type: clean.kind, content_slug: clean.slug, placement: clean.placement } : {};
}
