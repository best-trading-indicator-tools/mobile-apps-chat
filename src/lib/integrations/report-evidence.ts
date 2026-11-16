import 'server-only';
import tables from '@/data/public-report-tables.json';
import paywallSources from '../../../content/founders/adapty/source.json';
import { getFounder } from '@/lib/founders';

type Report = keyof typeof tables;

// Dated excerpts of the public report tables only. The website's mentor packs also
// contain editorial instructions and must never be imported into the public tools.
export const REPORT_SCOPES: Record<Report, string> = {
  'adapty-meta-ads': 'Adapty State of Meta Ads 2026, Q3 2026 (July-September); April-June appears only in the monthly trend. Sample: 5,000 apps connected to Adapty, 45 countries; 27 qualify for D7 ROAS. App medians with P25-P75 ranges, not pooled averages or forecasts. Meta installs: 7-day click plus 1-day view, with partly modelled iOS installs. Trial/payer metrics use Adapty D7 install cohorts. D7 ROAS is seven-day gross revenue divided by spend, not profit or lifetime value. Frequency covers Q3. Each table retains its own cohort and page citation; do not combine separate medians to invent a funnel or assume that cost per payer and payers per $1,000 reconcile. Page 17 platform CPM and page 20 iOS-app CPM differ; the PDF does not reconcile them. Observational comparisons do not establish causal effects. Country quadrant cutoffs ($7.10 CPM, 83% D7 ROAS) are medians of 27 countries, not the overall app medians ($8.87, 39%). Missing slices are not zero.',
  adapty: 'Methodology: App Store, October 2025–September 2026. For view-to-paid, the denominator is paywall viewers per app; the numerator is viewers who paid within 30 days. Reported medians are across qualifying apps, not pooled users. Appendix A–C cells show median (p25–p75; p90). A dash means fewer than 20 qualifying apps. Install-to-paid uses a different denominator. Regional differences and layout frequencies in the design survey do not establish conversion lift.',
  'adapty-subscriptions': 'State of In-App Subscriptions 2026, covering 2025 transactions. Subscriber LTV and install LTV have different denominators; compare equal time windows. Upfront cash does not establish longer-term LTV.',
};

export function reportEvidence(report: Report, question: string) {
  const terms = [...new Set(question.toLowerCase().match(/[a-z0-9]+/g) || [])]
    .filter(t => !['by', 'for', 'the', 'of', 'in', 'to', 'and', 'a', 'i', 'with', 'what'].includes(t));
  const ranked = tables[report].map(table => {
    const title = table.title.toLowerCase(), slice = table.slice.toLowerCase();
    const words = new Set((title + ' ' + slice + ' ' + table.rows[0].toLowerCase()).match(/[a-z0-9]+/g));
    const score = terms.reduce((n, term) => n + (words.has(term) ? 1 : 0) + (title.includes(term) ? 1 : 0), 0);
    const plan = ['weekly', 'monthly', 'annual', 'lifetime'].includes(slice);
    const fit = plan ? (terms.includes(slice) ? 5 : -3) : 0;
    return { table, score: score + fit };
  }).sort((a, b) => b.score - a.score);
  const selected = ranked.slice(0, 3).map(({ table }) => [table.title, table.slice, ...table.rows].filter(Boolean).join('\n'));
  return { source: report === 'adapty' ? paywallSources.report : getFounder(report)!.sources[0].url, context: [REPORT_SCOPES[report], ...selected].join('\n\n') };
}
