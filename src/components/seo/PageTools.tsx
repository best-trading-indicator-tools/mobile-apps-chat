import Link from '@/components/Link';
import type { ToolArt, ToolCard } from '@/lib/seo/page-tools';
import s from './PageTools.module.css';

const PLATFORM: Record<string, { name: string; color: string }> = {
  apple: { name: 'App Store', color: '#9fb8ff' }, 'google-play': { name: 'Google Play', color: '#9fe0b4' }, stripe: { name: 'Stripe', color: '#c7a6ff' },
};
const day = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Art({ art }: { art: ToolArt }) {
  switch (art.type) {
    case 'rule': return <>
      <span className={s.ruleTop}><span><i className={s.dot} style={{ background: PLATFORM[art.platform].color }} />{PLATFORM[art.platform].name}</span><span>Checked {day(art.checked)}</span></span>
      <span className={s.ruleValue}>{art.value}</span>
    </>;
    case 'flow': return <span className={s.flow}>
      <span className={s.inputs}>{art.inputs.map(i => <span key={i} className={s.input}>{i}</span>)}</span>
      <span className={s.arrow} />
      <span className={s.output}>{art.output}</span>
    </span>;
    case 'quartiles': return <>
      <span className={s.qwrap}><span className={s.qbar}><span /><span /><span /><span /></span><span className={s.pin} /></span>
      <span className={s.qlabels}><span>p25</span><span>median</span><span>p75</span></span>
      <span className={s.qnote}>Your number, placed in its quarter</span>
    </>;
    case 'quiz': return <>
      <span className={s.dots}>{Array.from({ length: art.questions }, (_, i) => <i key={i} className={i < 7 ? s.ok : i === 8 ? s.miss : ''} />)}</span>
      <span className={s.quizNote}>{art.questions} questions · pass at {art.pass} · answers from benchmark data</span>
    </>;
    case 'bars': { const max = Math.max(1, ...art.items.map(i => i.n)); return <span className={s.bars}>{art.items.map(i => <span key={i.label} className={s.barRow}>
      <span>{i.label}</span><span className={s.barTrack}><span className={s.barFill} style={{ width: i.n / max * 100 + '%' }} /></span><span className={s.barN}>{i.n}</span>
    </span>)}</span>; }
    case 'chips': return <span className={s.chips}>{art.items.map(i => <span key={i} className={s.chip}>{i}</span>)}</span>;
  }
}

/** "Tools for this page": up to four calculators, checkers or references for the current topic. */
export function PageTools({ tools, heading = 'Tools for this page' }: { tools: ToolCard[]; heading?: string }) {
  if (!tools.length) return null;
  return <nav aria-labelledby="page-tools" className="mt-12">
    <h2 id="page-tools" className="text-xl font-semibold tracking-tight">{heading}</h2>
    <ul className={s.grid}>{tools.map(t => <li key={t.href}>
      <Link href={t.href} className={s.card}>
        <span className={s.art} aria-hidden="true"><Art art={t.art} /></span>
        <span className={s.body}>
          <span className={s.kind}>{t.kind}</span>
          <span className={`${s.title} block`}>{t.title}</span>
          <span className={`${s.short} block`}>{t.short}</span>
          <span className={s.open}>Open <span aria-hidden="true">→</span></span>
        </span>
      </Link>
    </li>)}</ul>
  </nav>;
}
