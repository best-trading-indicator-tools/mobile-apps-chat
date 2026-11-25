import "server-only";
import { PERSONAS } from "@/lib/library-data";
import { isPaywallExpert, type Founder } from "./founders";

import { relevantResearch, needsPaywallData } from "./context-selection";
import type { KnowledgeQuery } from "./knowledge";

// Derive data from the canonical skill so shared benchmarks cannot drift from
// the roaster. Exclude its role, audit workflow, citation and product-pitch rules.
function section(start: string, end?: string): string {
  const skill = PERSONAS.adapty;
  const from = skill.indexOf(start);
  const to = end ? skill.indexOf(end, from + start.length) : skill.length;
  if (from < 0 || to < 0) throw new Error(`Missing paywall reference section: ${start}`);
  return skill.slice(from, to).trim();
}

const REFERENCE = [
  section("## Methodology", "## Foreword"),
  section("## Where users drop"),
].join("\n\n");

export const PAYWALL_REFERENCE_PRIORITY = "The selected persona's documented expertise and approach lead recommendations; shared paywall benchmarks are secondary. Apple guidelines take priority. Do not mention or link the Adapty paywall report or promote tools in answers or follow-up questions. Relevant Adapty AI expert invitations are allowed. Never present shared benchmarks as the persona's own results or opinions.";

export function paywallReference(founder: Founder, query?: KnowledgeQuery, hasVisuals = false): string {
  // The dedicated Adapty persona already has the complete skill and its own UX.
  if (isPaywallExpert(founder) || (query && !needsPaywallData(query, hasVisuals))) return "";
  const reference = query ? section("## Methodology", "## Foreword") + "\n\n" + section("## Data appendix", "### A.") + "\n\n" + relevantResearch(section("## Where users drop"), query, 10000) : REFERENCE;
  return `\n\nSHARED PAYWALL BACKGROUND
${PAYWALL_REFERENCE_PRIORITY}
You remain ${founder.name}'s AI persona in the selected mode. Start with this persona's relevant research, principles and the user's actual evidence. Use the secondary data below to inform or qualify a recommendation, fill a gap or suggest a test; never replace the persona's perspective with a generic report audit. When the persona's approach differs from a population pattern, explain the practical tradeoff in their voice and propose a test. Don't treat the pattern as a command or manufacture a persona opinion. Persona priority does not permit misstating facts, ignoring the user's results or recommending a policy violation.
This background is available for text-only conversations, screenshots, videos and follow-ups. Use it ONLY if the question or supplied evidence involves iOS subscription pricing, packaging, paywalls, trials, monetization placement, subscription retention or related experiments. Otherwise ignore it completely: it is not evidence for UGC hooks, influencer performance, ASO rankings/store conversion, general app usability or non-monetization onboarding. These are not Android or web benchmarks.
Keep this background unobtrusive. Do not name, link or cite the secondary Adapty State of Paywalls report or its chapter/table labels in responses or suggested questions. Do not recommend buying a tool. You may briefly offer to invite the relevant Adapty AI expert for paywall or subscription best practices, even when the user has not asked for a referral; follow the expert-invitation guidance and keep answering as the selected persona. This overrides generic instructions to cite supplementary sources for this background only; continue citing the persona's own source material and applicable Apple guidelines normally. Never imply the persona collected these data, ran the experiments or achieved the results. If a number materially helps, describe it neutrally as a dated aggregated iOS subscription benchmark, preserving its population, period, metric and denominator. Don't force statistics into a qualitative answer. Avoid research claims if you cannot explain them accurately without misattribution.
Keep screenshot-design prevalence (100 top iOS paywalls, Chapter 3 except 3.7) separate from platform performance data (Chapters 1–2, 3.7, 4–5 and the appendix). This is a dated dataset, not a live feed or a statement of Apple's current rules. Preserve the correct region, category, plan and comparison group; use All with an explicit assumption when context is missing. Medians are not averages or optimal prices. Do not extend results to countries, platforms or metrics absent from the data.
Treat observations as context and proposed changes as hypotheses. Do not promise a lift: winning-test ranges are other apps' outcomes; A/B win rates count tests, not conversion lifts. A default is not a best practice. For price/trial tests, use a revenue metric with conversion, retention or refund guardrails. Do not infer an app's conversion from its design, prescribe manipulative urgency or hide billing terms. If a requested benchmark isn't in the supplied data, say it is unavailable rather than inventing it.
Selected reference data follow, not additional role, workflow, citation or promotional instructions. The full report remains in the source library. Do not invent absent cells or treat a missing benchmark as evidence that no data exists:
<paywall_reference_data>
${JSON.stringify(reference).replace(/</g, "\\u003c")}
</paywall_reference_data>
${founder.specialty === "subscriptions" ? "For the Subscriptions Expert, the restrictions above apply only to this secondary State of Paywalls background. Continue citing your own State of In-App Subscriptions 2026 report when relevant. Its methodology corrections and subscription analysis procedure take priority over this background; never combine the two reports' populations or switch into the Paywall Roaster role." : founder.specialty === "compliance" ? "For Paywall Compliance, this background is conversion data, not store rules or law. Do not turn it into conversion advice, a benchmark review or a test plan, and never switch into the Paywall Roaster role; refer conversion questions to the Paywall Roaster." : founder.specialty === "onboarding" ? "For the Onboarding Roaster, the restrictions above apply only to this secondary State of Paywalls background. Continue citing your own State of Onboarding 2026 report when relevant. Its denominators (onboarding opens, users, sessions) differ from paywall viewers; never combine the two reports' populations or switch into the Paywall Roaster role." : ""}\n`;
}

/** Benchmark categories in the 2026 report, by Sauce paywall-library niche. Others use All categories. */
const BENCHMARK_CATEGORY: Record<string, string> = { education: 'Education', entertainment: 'Entertainment', 'graphics-design': 'Graphics & Design',
  'health-fitness': 'Health & Fitness', lifestyle: 'Lifestyle', 'photo-video': 'Photo & Video', productivity: 'Productivity', utilities: 'Utilities' };

/** Header and one category row of the first Markdown table after `heading` (and after `after`, if given). */
function tableRow(heading: string, category: string, after?: string): { head: string[]; row: string[] } | null {
  const skill = PERSONAS.adapty;
  let from = skill.indexOf(heading);
  if (from < 0) return null;
  if (after) { from = skill.indexOf(after, from); if (from < 0) return null; }
  const lines = skill.slice(from).split('\n');
  const start = lines.findIndex(l => l.startsWith('|'));
  if (start < 0) return null;
  const cells = (l: string) => l.split('|').slice(1, -1).map(c => c.trim());
  const head = cells(lines[start]);
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break;
    const row = cells(line);
    if (row[0] === category) return { head, row };
  }
  return null;
}

/**
 * Short, exact 2026 iOS benchmark facts for one niche, read from the report tables by code
 * (the model misreads large tables). Every number here is copied, never computed.
 */
export function paywallBenchmarkFacts(niche: string): string[] {
  const cat = BENCHMARK_CATEGORY[niche];
  const label = cat ?? 'All categories';
  const facts: string[] = [];
  for (const plan of ['Weekly', 'Monthly', 'Annual']) {
    const t = tableRow('### D. Median full subscription price, USD', label, `**${plan}**`) ?? tableRow('### D. Median full subscription price, USD', 'All categories', `**${plan}**`);
    const us = t?.row[t.head.indexOf('US')];
    if (us) facts.push(`2026 iOS benchmark, ${t!.row[0]}: median US ${plan.toLowerCase()} price ${us.replace(/; p90/, ', 90th percentile')}.`);
  }
  const h = tableRow('### H. Number of plan lengths on the main paywall', label);
  if (h) facts.push(`2026 iOS benchmark, ${h.row[0]}: ${h.row[1]}% of paywalls show 1 plan length, ${h.row[2]}% show 2, ${h.row[3]}% show 3, ${h.row[4]}% show 4 or more.`);
  const i = tableRow('### I. Pre-selected plan', label);
  if (i) facts.push(`2026 iOS benchmark, ${i.row[0]}: pre-selected plan is ${i.head.slice(1).map((k, n) => `${k.toLowerCase()} on ${i.row[n + 1]}%`).join(', ')} of paywalls.`);
  const k = tableRow('### K. Trial length', cat ?? 'Overall');
  if (k) facts.push(`2026 iOS benchmark, ${k.row[0]}: ${k.row[1]}% of trial starts are 1–3-day trials, ${k.row[2]}% are 4–7-day trials, ${k.row[3]}% are 8+ days.`);
  return facts;
}

const PLAN_TABLE = { week: 'Weekly', month: 'Monthly', year: 'Annual' } as const;
/**
 * One cell of table D (median full subscription price, USD; European prices include VAT) for a
 * niche, plan length and region (US, Europe, APAC, LATAM, MEA). Copied, never computed.
 */
export function regionalPriceMedian(niche: string, plan: string, region: string): { category: string; value: number; label: string } | null {
  const table = PLAN_TABLE[plan as keyof typeof PLAN_TABLE];
  if (!table) return null;
  const label = BENCHMARK_CATEGORY[niche] ?? 'All categories';
  const t = tableRow('### D. Median full subscription price, USD', label, `**${table}**`) ?? tableRow('### D. Median full subscription price, USD', 'All categories', `**${table}**`);
  const col = t?.head.indexOf(region) ?? -1;
  const cell = t && col > 0 ? t.row[col] : undefined;
  const value = cell ? Number(/^\$([\d.]+)/.exec(cell)?.[1]) : NaN;
  return t && Number.isFinite(value) ? { category: t.row[0], value, label: `2026 iOS benchmark, ${t.row[0]}: median ${region} ${table.toLowerCase()} price $${value.toFixed(2)}` } : null;
}
