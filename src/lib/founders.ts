import { FOUNDERS } from "@/data/founders.generated";

export type Founder = {
  slug: string;
  kind?: "founder" | "expert";
  specialty?: "paywalls" | "search" | "ugc" | "launch";
  name: string;
  handle?: string;
  profile?: { label: string; url: string };
  headline: string;
  accent: string;
  avatar: string;
  bio: string;
  apps: { name: string; note?: string }[];
  // Latest publicly claimed revenue, normalized to monthly USD for ranking.
  mrr: { monthly: number; monthlyUpper?: number; label: string; asOf: string; source?: string } | null;
  revenueNote?: string;
  exit: string | null;
  tags: string[];
  starters: string[];
  sources: { title: string; url: string; type: "youtube" | "x" | "article" }[];
};

// Ranked by claimed monthly revenue; founders known for exits rather than MRR go last.
export const EXPERTS: Founder[] = FOUNDERS.filter(f => f.kind === "expert");
export const RANKED: Founder[] = FOUNDERS.filter(f => f.kind !== "expert").sort(
  (a, b) => (b.mrr?.monthly ?? -1) - (a.mrr?.monthly ?? -1),
);

export function getFounder(slug: string): Founder | undefined {
  return FOUNDERS.find((f) => f.slug === slug);
}

export function isPaywallExpert(founder: Founder): boolean {
  return founder.specialty === "paywalls";
}

export function personaSubtitle(founder: Founder): string {
  if (isPaywallExpert(founder)) return "AI analyst · State of Paywalls 2026";
  if (founder.specialty === "search") return "AI persona · SEO / GEO / AEO";
  if (founder.specialty === "ugc") return "AI persona · UGC & creator growth";
  if (founder.specialty === "launch") return "AI persona · Launch videos & strategy";
  return founder.handle ? `AI persona · @${founder.handle}` : "AI founder persona";
}

export function personaProfile(founder: Founder): { label: string; url: string } {
  if (isPaywallExpert(founder)) return { label: "Read the report", url: "https://adapty.io/state-of-paywalls/" };
  if (founder.profile) return founder.profile;
  if (founder.handle) return { label: `@${founder.handle}`, url: `https://x.com/${founder.handle}` };
  return { label: "Public source", url: founder.sources[0].url };
}

export function formatMonthlyRevenue(revenue: NonNullable<Founder["mrr"]>): string {
  return revenue.monthlyUpper
    ? `${formatMoney(revenue.monthly)}–${formatMoney(revenue.monthlyUpper)}`
    : formatMoney(revenue.monthly);
}

export function formatMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${n}`;
}
