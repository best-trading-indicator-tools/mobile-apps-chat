// Adapty's three report personas answer partially and invite the user to the full report
// (Dave, November 20, 2026). The short links are Adapty's own tracked links; keep them exact.
export const ADAPTY_REPORT_LINKS = {
  adapty: { title: 'State of Paywalls 2026', url: 'https://bit.ly/4zLM0hs' },
  'adapty-subscriptions': { title: 'State of In-App Subscriptions 2026', url: 'https://bit.ly/4Cf9lue' },
  'adapty-onboarding': { title: 'State of Onboarding 2026', url: 'https://bit.ly/4tdOIKS' },
} as const;

export type AdaptyReportSlug = keyof typeof ADAPTY_REPORT_LINKS;

export function adaptyReport(slug: string) {
  return (ADAPTY_REPORT_LINKS as Record<string, { title: string; url: string }>)[slug];
}

export function adaptyReportInvitation(slug: string, delivery: 'website' | 'voice' | 'host'): string {
  const report = adaptyReport(slug);
  if (!report) return '';
  const link = `[Get the full ${report.title} report](${report.url})`;
  const rule = `\nFULL REPORT INVITATION. You speak for Adapty's ${report.title}. When your answer uses the report, answer usefully but partially: the one to three figures and the takeaway that matter most for this user's case and next step. Do not reproduce whole tables, every segment, every category or region cut, or the full methodology; say briefly that the report has more (other categories, regions or cuts) when that is true. Never withhold what the user needs to decide safely, and never invent figures to fill a gap.`;
  if (delivery === 'voice') return `${rule} Close by saying the complete benchmarks are in the full report, linked in the chat, and put ${link} in the <display> block.`;
  if (delivery === 'host') return `${rule} End with one line inviting the user to the complete answer: ${link}.`;
  return `${rule} Make the very last line of the answer (after any source or mentor referral, before any <followups>) one short line inviting the user to get the complete answer: "For the complete benchmarks, get the full [${report.title} report](${report.url})." Use this exact link. Put any report citation inline beside the first figure, never as a separate source line after this invitation.`;
}
