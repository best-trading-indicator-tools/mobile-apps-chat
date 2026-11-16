import { z } from 'zod';
import { canonical, type Page } from './sources.mjs';
import { digest } from './budget.mjs';

// DeepSeek does not enforce length or count limits in the response format (maxLength,
// minLength and maxItems are ignored), so a limit there voids a whole paid reply. Limits are
// described to the model and enforced where content is published: checkedDocument,
// revenueUpdate and the discovery callers. Out-of-range content is held for review.
export const LIMITS = { scope: 100, title: 200, summary: 1800, quoteMin: 10, quote: 350, caveatMin: 20, caveat: 700, topics: 8, limitations: 8, urls: 4, gaps: 8 } as const;
export const SCOPE_LIMIT = LIMITS.scope;
const chars = (max: number, min?: number) => min ? `${min}–${max} characters.` : `At most ${max} characters.`;
export const discoverySchema = z.object({ urls: z.array(z.string()).describe(`At most ${LIMITS.urls} URLs.`), gaps: z.array(z.string()).describe(`At most ${LIMITS.gaps} gaps.`) });
const revenueSchema = z.object({ amount: z.number().positive(), currency: z.enum(['USD', 'other']),
  amountUpper: z.number().positive().nullable(), precision: z.enum(['exact', 'approximate', 'lower_bound', 'range']),
  metric: z.enum(['MRR', 'ARR', 'monthly_revenue', 'annual_revenue', 'annualized_revenue', 'other']), scope: z.string().describe(`Company or product the figure covers, ${chars(LIMITS.scope, 2)}`),
  period: z.string(), publishedAt: z.string(), evidenceQuote: z.string().describe(chars(LIMITS.quote, LIMITS.quoteMin)), caveat: z.string().describe(chars(LIMITS.caveat, LIMITS.caveatMin)) });
export const extractionSchema = z.object({ relevant: z.boolean(), original: z.boolean(), speaker: z.string(),
  title: z.string().describe(chars(LIMITS.title)), publishedAt: z.string().nullable(), summary: z.string().describe(chars(LIMITS.summary)),
  evidenceQuote: z.string().describe(chars(LIMITS.quote)), topics: z.array(z.string()).describe(`At most ${LIMITS.topics} topics.`),
  decision: z.object({ question: z.string(), guidance: z.string(), answerBoundary: z.string() }).nullable(),
  revenue: revenueSchema.nullable(), limitations: z.array(z.string()).describe(`At most ${LIMITS.limitations} limitations.`) });
export type Extraction = z.infer<typeof extractionSchema>;
// DeepSeek answers null or prose for a check that does not apply (comparableToPrior with no
// prior figure). Only an explicit true passes a gate; anything else is read as false.
const flag = z.preprocess(v => v === true || v === 'true', z.boolean());
export const verificationSchema = z.object({ faithful: flag, correctPerson: flag, originalSource: flag,
  publicationDateSupported: flag, revenueSupported: flag, comparableToPrior: flag,
  // DeepSeek does not enforce string length limits in the response format, so a long
  // explanation must not void a whole verification: it is shortened where it is stored.
  decisionSupported: flag, reason: z.string().describe('Brief explanation, at most 800 characters.') });
export const REASON_LIMIT = 800;
export type Verification = z.infer<typeof verificationSchema>;
export type Meta = { name?: string; apps: { name: string }[]; mrr: null | { monthly: number; monthlyUpper?: number; label: string; asOf: string; source: string }; revenueNote: string;
  sources: { title: string; url: string; type: string }[]; [key: string]: unknown };
export type Document = { id: string; url: string; title: string; type: 'article' | 'x' | 'youtube'; evidence: string; summary: string; checkedAt: string; publishedAt?: string; topics?: string[] };
const normalize = (s: string) => s.normalize('NFKC').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
export function quotedSourceWords(e: Pick<Extraction, 'summary' | 'evidenceQuote' | 'revenue'>) {
  const quotes = [...e.summary.matchAll(/“([^”]+)”|"([^"\n]+)"|‘([^’]+)’/g)].map(m => normalize(m[1] || m[2] || m[3]));
  for (const quote of [e.evidenceQuote, e.revenue?.evidenceQuote].filter((q): q is string => !!q)) {
    const normalized = normalize(quote);
    if (!quotes.some(q => q.includes(normalized))) quotes.push(normalized);
  }
  return [...new Set(quotes)].reduce((n, q) => n + words(q), 0);
}
export function containedQuote(text: string, quote: string) { return words(quote) >= 3 && words(quote) <= 25 && normalize(text).includes(normalize(quote)); }
export function quotedAmount(quote: string, amount: number) {
  const matches = [...quote.matchAll(/(?:\$|USD\s*)([\d,]+(?:\.\d+)?)\s*(k|m|b|thousand|million|billion)?\b/gi),
    ...quote.matchAll(/\b([\d,]+(?:\.\d+)?)\s*(k|m|b|thousand|million|billion)\b/gi)];
  return matches.some(m => {
    const multiplier = /^(k|thousand)$/i.test(m[2] || '') ? 1000 : /^(m|million)$/i.test(m[2] || '') ? 1e6 : /^(b|billion)$/i.test(m[2] || '') ? 1e9 : 1;
    return Math.abs(Number(m[1].replaceAll(',', '')) * multiplier - amount) < 0.01;
  });
}
export function validDate(value: string, today: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value && value <= today; }
export function publicationDay(value: string, today: string): string | null {
  // Publisher metadata commonly supplies ISO timestamps. Keep the publisher's
  // explicit calendar date; never substitute the crawl date or invent a month.
  const day = value.slice(0, 10);
  if (!validDate(day, today)) return null;
  if (value === day) return day;
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value)) ? day : null;
}
export function claimPeriod(value: string): string | null {
  if (/checked|corrected.*before/i.test(value)) return null;
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const match = /\b(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)\s+(?:\d{1,2},?\s+)?(20\d{2})\b/i.exec(value.split(';')[0]);
  if (match) return `${match[2]}-${String(months.indexOf(match[1].slice(0, 3).toLowerCase()) + 1).padStart(2, '0')}`;
  return /^20\d{2}-(?:0[1-9]|1[0-2])$/.test(value) ? value : null;
}
export function revenueUpdate(meta: Meta, e: Extraction, v: Verification, page: Page, today: string) {
  const r = e.revenue;
  const publishedAt = r ? publicationDay(r.publishedAt, today) : null;
  if (!r || !v.faithful || !v.correctPerson || !v.originalSource || !v.publicationDateSupported || !v.revenueSupported
    || !e.original || !e.relevant || !containedQuote(page.text, r.evidenceQuote) || !quotedAmount(r.evidenceQuote, r.amount) || r.currency !== 'USD'
    || !/\bUSD\b|\bU\.?S\.?\s*dollars?\b|\bUS\$/i.test(page.text) || r.metric === 'other'
    || r.scope.trim().length < 2 || r.scope.length > LIMITS.scope || r.evidenceQuote.length < LIMITS.quoteMin || r.evidenceQuote.length > LIMITS.quote
    || r.caveat.trim().length < LIMITS.caveatMin || r.caveat.length > LIMITS.caveat || !/^20\d{2}-(?:0[1-9]|1[0-2])$/.test(r.period) || r.period > today.slice(0, 7)
    || !publishedAt || publishedAt.slice(0, 7) < r.period || r.amount > 1_000_000_000_000) return null;
  if (r.precision === 'range' ? !r.amountUpper || r.amountUpper <= r.amount || r.amountUpper > 1e12 || !quotedAmount(r.evidenceQuote, r.amountUpper) : r.amountUpper !== null) return null;
  if (meta.mrr) {
    const prior = claimPeriod(meta.mrr.asOf);
    if (!prior || r.period <= prior || !v.comparableToPrior) return null;
  }
  const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
  const amount = `${r.precision === 'approximate' ? '≈' : ''}${money(r.amount)}${r.precision === 'lower_bound' ? '+' : r.precision === 'range' ? '–' + money(r.amountUpper!) : ''}`;
  const unit = { MRR: 'MRR', ARR: 'ARR', monthly_revenue: 'monthly revenue', annual_revenue: 'annual revenue', annualized_revenue: 'annualized revenue' }[r.metric];
  const divisor = ['ARR', 'annual_revenue', 'annualized_revenue'].includes(r.metric) ? 12 : 1;
  return { mrr: { monthly: r.amount / divisor, ...(r.amountUpper ? { monthlyUpper: r.amountUpper / divisor } : {}),
    label: `${amount} ${unit} · ${r.scope}`, asOf: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${r.period}-01T00:00:00Z`)), source: page.url },
    revenueNote: `Self-reported ${r.period} ${unit} for ${r.scope}. ${r.caveat} Original source published ${publishedAt}; checked ${today}.` };
}
export function checkedDocument(e: Extraction, v: Verification, page: Page, today: string): Document | null {
  if (!e.relevant || !e.original || !v.faithful || !v.correctPerson || !v.originalSource || !containedQuote(page.text, e.evidenceQuote)
    || words(e.summary) < 35 || words(e.summary) > 180 || quotedSourceWords(e) > 25 || !e.title.trim()
    || e.title.length > LIMITS.title || e.summary.length > LIMITS.summary || e.evidenceQuote.length > LIMITS.quote || e.limitations.length > LIMITS.limitations) return null;
  const type = new URL(page.url).hostname === 'x.com' ? 'x' : new URL(page.url).hostname === 'youtube.com' ? 'youtube' : 'article';
  const publishedAt = e.publishedAt && v.publicationDateSupported ? publicationDay(e.publishedAt, today) : null;
  return { id: digest(canonical(page.url)).slice(0, 16), url: page.url, title: e.title, type, evidence: 'verified',
    summary: `${e.summary}\nCoverage: ${page.coverage}${e.limitations.length ? ` Limits: ${e.limitations.join(' ')}` : ''}`,
    checkedAt: today, ...(publishedAt ? { publishedAt } : {}), topics: e.topics.slice(0, LIMITS.topics) };
}
export function realPeople<T extends { slug: string }>(roster: T[]) { return roster.filter(p => !['adapty', 'adapty-subscriptions', 'apple-reviewer'].includes(p.slug)); }
