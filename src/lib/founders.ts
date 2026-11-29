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
  // When the mentor joined the roster (ISO date or date-time, from content/roster.json).
  addedAt: string;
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

/**
 * What the chat page sends to the browser for one persona. The source library stays on the server
 * (the dossier loads it from /chat/<slug>/sources.json when it opens): sent for the whole roster it
 * made each mentor page ~1.7 MB of HTML. Other mentors keep only their first source link, which
 * personaProfile() falls back to; the host keeps all of them for the dossier's short source list.
 */
export function chatPersona(founder: Founder, host = false): Founder {
  const persona = { ...founder, sources: host ? founder.sources : founder.sources.slice(0, 1) };
  delete persona.library;
  return persona;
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

/** The AI-generated, not-endorsed disclosure shown with every persona. */
export function personaDisclosure(founder: Founder): string {
  if (founder.specialty === "app-review") return "Independent AI reviewer using Apple’s public guidelines, checked before each reply. Not affiliated with Apple and cannot approve apps or guarantee account safety.";
  if (founder.specialty === "compliance") return "Independent AI analyst based on Adapty’s public paywall-compliance skill. Not an official Adapty service, not legal advice, and it cannot approve an app.";
  if (isAdaptyExpert(founder)) return "Independent AI analyst based on Adapty’s published report and skill. Not an official Adapty service.";
  if (founder.specialty === "mobile-ua") return "Independent AI analyst based on AppsFlyer’s published research. Not an official AppsFlyer service or endorsement of any ad network.";
  if (founder.specialty === "reddit") return "Independent AI expert built on Matt Neves’s public Reddit guide and reel. Not Matt Neves, and not affiliated with or endorsed by Reddit.";
  if (founder.specialty === "mini-drama") return "Independent AI expert built on public X posts by AI story-video creators. Not any of those creators, and not affiliated with or endorsed by the tools they name.";
  return `AI simulation built from curated public research. Not affiliated with or endorsed by ${founder.name}.`;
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
