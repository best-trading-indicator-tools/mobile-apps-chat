import type { KnowledgeSource } from "@/lib/knowledge";
import { FOUNDERS } from "@/data/founders.generated";
import { compareRecognition } from "@/lib/persona-order";

export type RevenueLast30Days = { amount: number; asOf: string; scope: string; source: string };
export const REVENUE_PERIOD = "Revenue last 30 days";

export type Founder = {
  slug: string;
  kind?: "founder" | "expert";
  specialty?: "paywalls" | "subscriptions" | "meta-ads" | "onboarding" | "compliance" | "mobile-ua" | "search" | "ugc" | "launch" | "youtube" | "app-review" | "x-growth" | "reddit" | "mini-drama";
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
  revenueLast30Days?: RevenueLast30Days | null;
  exit: string | null;
  tags: string[];
  starters: string[];
  library?: KnowledgeSource[];
  sources: { title: string; url: string; type: "youtube" | "x" | "article" }[];
  // Real paid mentoring the person asked us to mention, with the date they approved it.
  mentoring?: { email: string; note: string; approvedAt: string };
  // The person's own tools they asked us to point to, each for a specific need, with the approval date.
  tools?: { note: string; approvedAt: string; links: { label: string; url: string; for: string }[] };
};

// Ranked by claimed monthly revenue; founders known for exits rather than MRR go last.
export const EXPERTS: Founder[] = FOUNDERS.filter(f => f.kind === "expert");
export const RANKED: Founder[] = FOUNDERS.filter(f => f.kind !== "expert").sort(
  (a, b) => (b.mrr?.monthly ?? -1) - (a.mrr?.monthly ?? -1),
);

// App Review first, then founders in recognition order. The SEO specialist and the
// company-report analysts come last so Sauce does not read as a vendor ad. Revenue rankings are separate.
export const PERSONA_ROSTER: Founder[] = [
  ...FOUNDERS.filter(f => f.specialty === "app-review"),
  ...FOUNDERS.filter(f => !["paywalls", "subscriptions", "meta-ads", "onboarding", "compliance", "mobile-ua", "app-review", "search"].includes(f.specialty || "")).sort(compareRecognition),
  ...FOUNDERS.filter(f => f.specialty === "search"),
  ...FOUNDERS.filter(f => f.specialty === "mobile-ua"),
  ...FOUNDERS.filter(f => isAdaptyExpert(f)),
];

export function personaExpertise(founder: Founder): string {
  if (founder.specialty === "app-review") return "App Review · Guidelines & account risks";
  if (founder.specialty === "search") return "SEO expert · GEO / AEO";
  if (founder.specialty === "paywalls") return "Paywalls · Pricing & A/B tests";
  if (founder.specialty === "subscriptions") return "Subscriptions · LTV & retention";
  if (founder.specialty === "meta-ads") return "Meta Ads · Creative, costs & ROAS";
  if (founder.specialty === "onboarding") return "Onboarding · Completion, drop-off & tests";
  if (founder.specialty === "compliance") return "Compliance · Store review & consumer law";
  if (founder.specialty === "mobile-ua") return "Mobile UA · Ad networks & rankings";
  if (founder.specialty === "ugc") return "UGC · Creator growth";
  if (founder.specialty === "youtube") return "YouTube · Channel strategy & community";
  if (founder.specialty === "launch") return "Launch videos · Storytelling";
  if (founder.specialty === "x-growth") return "X growth · Attention & virality";
  if (founder.specialty === "reddit") return "Reddit · Communities & first users";
  if (founder.specialty === "mini-drama") return "Mini-dramas · AI story videos & indirect promo";
  return founder.tags.slice(0, 2).join(" · ") || founder.headline;
}

export function getFounder(slug: string): Founder | undefined {
  return FOUNDERS.find((f) => f.slug === slug);
}

export function isPaywallExpert(founder: Founder): boolean {
  return founder.specialty === "paywalls";
}

export function isAdaptyExpert(founder: Founder): boolean {
  return isPaywallExpert(founder) || founder.specialty === "subscriptions" || founder.specialty === "meta-ads" || founder.specialty === "onboarding" || founder.specialty === "compliance";
}

/** Analysts grounded in a company's published research, with no personal founder experience. */
export function isReportAnalyst(founder: Founder): boolean {
  return isAdaptyExpert(founder) || founder.specialty === "mobile-ua";
}

/** Source-built experts with no personal founder experience: report analysts and guide-built experts. */
export function isSourceBuiltExpert(founder: Founder): boolean {
  return isReportAnalyst(founder) || founder.specialty === "reddit" || founder.specialty === "mini-drama";
}

/** Disclaimer name for report analysts; null for founders and the App Review persona. */
export function reportPublisher(founder: Founder): string | null {
  if (isAdaptyExpert(founder)) return "Adapty";
  if (founder.specialty === "mobile-ua") return "AppsFlyer";
  return null;
}

export function personaSubtitle(founder: Founder): string {
  if (founder.specialty === "app-review") return "Independent AI reviewer · not affiliated with Apple";
  if (isPaywallExpert(founder)) return "AI analyst · State of Paywalls 2026";
  if (founder.specialty === "subscriptions") return "AI analyst · State of In-App Subscriptions 2026";
  if (founder.specialty === "meta-ads") return "AI analyst · Meta Ads benchmarks Q3 2026";
  if (founder.specialty === "onboarding") return "AI analyst · State of Onboarding 2026";
  if (founder.specialty === "compliance") return "AI analyst · Adapty paywall-compliance skill";
  if (founder.specialty === "mobile-ua") return "AI analyst · AppsFlyer Performance Index 2026";
  if (founder.specialty === "search") return "AI persona · SEO / GEO / AEO";
  if (founder.specialty === "ugc") return "AI persona · UGC & creator growth";
  if (founder.specialty === "youtube") return "AI persona · YouTube channel strategy";
  if (founder.specialty === "launch") return "AI persona · Launch videos & strategy";
  if (founder.specialty === "x-growth") return "AI persona · X growth & virality";
  if (founder.specialty === "reddit") return "AI expert · built on Matt Neves's Reddit guide";
  if (founder.specialty === "mini-drama") return "AI expert · built on X creators' AI story-video workflows";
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
