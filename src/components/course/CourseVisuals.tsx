import Link from '@/components/Link';
import { APP_IDEAS, headlineReceipt } from '@/lib/ideas';
import type { GrowthTool } from '@/lib/growth-tools';

/** Real receipts from /ideas: founder-reported figures first, then the largest estimates. */
export function IdeaReceipts({ max = 5, compact = false }: { max?: number; compact?: boolean }) {
  const rows = APP_IDEAS.map(i => ({ i, r: headlineReceipt(i) })).filter(x => x.r)
    .sort((a, b) => Number(b.r!.kind === 'reported') - Number(a.r!.kind === 'reported') || b.r!.monthly - a.r!.monthly).slice(0, max);
  const lo = Math.log10(10_000), hi = Math.log10(Math.max(...rows.map(x => x.r!.monthly), 1e5));
  return <figure className="course-visual course-receipts">
    <figcaption>Monthly revenue founders report in these app ideas</figcaption>
    <ol>{rows.map(({ i, r }) => {
      const row = <><span className="course-receipt-name">{i.short}</span>
        <span className="course-receipt-bar"><span className={r!.kind === 'reported' ? 'is-reported' : ''} style={{ width: `${10 + (Math.log10(r!.monthly) - lo) / (hi - lo) * 90}%` }}>{r!.amount}</span></span></>;
      return <li key={i.slug}>{compact ? <span className="course-receipt-row">{row}</span> : <Link href={`/ideas/${i.slug}`} className="course-receipt-row">{row}</Link>}</li>;
    })}</ol>
  </figure>;
}

/** What the first session has to do, as a flow. A diagram of the lesson, not data. */
export function FirstSessionFlow({ compact = false }: { compact?: boolean }) {
  const nodes = [
    { k: 'Install', d: 'They arrive with the promise of your ad or store page.' },
    { k: 'Screens', d: 'Each one asks for something. Count them.' },
    { k: 'First result', d: 'The moment the promise comes true.' },
    { k: 'Tomorrow', d: 'A plan, a streak or a result to come back for.' },
  ];
  return <figure className="course-visual course-flow">
    <figcaption>The first session, from install to day 1</figcaption>
    <ol>{nodes.map((n, i) => <li key={n.k} className={i === 2 ? 'is-key' : ''}><strong>{n.k}</strong>{!compact && <span>{n.d}</span>}</li>)}</ol>
  </figure>;
}

/** The parts of a page buyers, Google and AI assistants can use, top to bottom, ending in the app. */
export function SearchPage() {
  const parts = [
    { k: 'The buyer’s question as the title', d: '“Best calorie tracker app for vegans”, with the author and the date it was last updated.' },
    { k: 'The answer first', d: 'A short, direct answer at the top, before any introduction.' },
    { k: 'A comparison table', d: 'Real prices, trial, limits and a “best for” line for every app, yours included and labelled as yours.' },
    { k: 'Something only you have', d: 'Screenshots from using each app, your own numbers, quoted reviews.' },
    { k: 'Questions as people ask them', d: 'Short answers to what buyers type into ChatGPT.' },
    { k: 'One button into your app', d: 'The App Store page, or the app already open on the page’s example.' },
  ];
  return <figure className="course-visual course-flow">
    <figcaption>A page that answers a buyer’s search, top to bottom</figcaption>
    <ol>{parts.map((n, i) => <li key={n.k} className={i === parts.length - 1 ? 'is-key' : ''}><strong>{n.k}</strong><span>{n.d}</span></li>)}</ol>
  </figure>;
}

/** The step's main tool, with its own art, as the thing to do now. */
export function ToolVisual({ tool }: { tool: GrowthTool }) {
  return <Link href={`/tools/${tool.slug}`} className="course-visual course-tool">
    {/* eslint-disable-next-line @next/next/no-img-element -- static tool art */}
    <img src={`/tool-art/${tool.slug}.png`} alt={tool.alt} width={1200} height={750} />
    <span className="course-tool-row"><span><strong>{tool.name}</strong><small>{tool.short}</small></span></span>
  </Link>;
}

export function StepVisual({ id, tool, compact = false }: { id: string; tool?: GrowthTool; compact?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- static tool art
  if (tool && compact) return <img className="course-thumb" src={`/tool-art/${tool.slug}.png`} alt="" width={1200} height={750} loading="lazy" decoding="async" />;
  if (tool) return <ToolVisual tool={tool} />;
  if (id === 'idea') return <IdeaReceipts compact={compact} max={compact ? 4 : 5} />;
  if (id === 'first-session') return <FirstSessionFlow compact={compact} />;
  return null;
}
