import Link from '@/components/Link';
import { Avatar } from '@/components/Avatar';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { PERSONA_ROSTER, type Founder } from '@/lib/founders';
import type { MentorDecision } from '@/lib/seo/founder-profile';

export function Breadcrumb({ items }: { items: { name: string; href?: string }[] }) {
  return <nav aria-label="Breadcrumb" className="text-sm text-dim">
    {items.map((item, i) => <span key={item.name}>{i > 0 && ' / '}{item.href ? <Link href={item.href} className="hover:text-text">{item.name}</Link> : <span className="text-muted">{item.name}</span>}</span>)}
  </nav>;
}

export function PageHeader({ eyebrow, title, lede }: { eyebrow: string; title: string; lede: React.ReactNode }) {
  return <header className="mt-6">
    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">{eyebrow}</p>
    <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
    <div className="mt-5 text-lg leading-8 text-[#d8d7d5]">{lede}</div>
  </header>;
}

export function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return <h2 id={id} className="mt-14 text-2xl font-semibold tracking-tight">{children}</h2>;
}

export function MentorList({ mentors }: { mentors: Founder[] }) {
  return <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">{mentors.map(person => <li key={person.slug} className="min-w-0">
    <Link href={'/chat/' + person.slug} className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:bg-panel">
      <Avatar src={person.avatar} name={person.name} size={44} accent={person.accent} />
      <span className="min-w-0"><span className="block truncate font-medium">{person.name}</span><span className="block truncate text-xs text-dim">{person.headline}</span></span>
    </Link>
  </li>)}</ul>;
}

export function DecisionCards({ decisions }: { decisions: (MentorDecision & { founder: Founder })[] }) {
  return <div className="mt-6 space-y-4">{decisions.map(decision => <article key={decision.founder.slug + decision.question} className="rounded-2xl border border-line p-5">
    <Link href={'/chat/' + decision.founder.slug} className="group inline-flex items-center gap-2.5 text-sm text-muted hover:text-text">
      <Avatar src={decision.founder.avatar} name={decision.founder.name} size={32} accent={decision.founder.accent} />
      <span>{decision.founder.name}{decision.founder.apps[0] ? <span className="text-dim"> · {decision.founder.apps[0].name}</span> : null}</span>
    </Link>
    <h3 className="mt-3 font-semibold leading-snug">{decision.question}</h3>
    <p className="mt-2 text-[0.975rem] leading-7 text-[#d8d7d5]">{decision.guidance}</p>
    {decision.answerBoundary && <p className="mt-2 text-sm leading-6 text-dim"><span className="text-muted">Limit:</span> {decision.answerBoundary}</p>}
    <a href={decision.sourceUrl} rel="nofollow noopener" target="_blank" className="mt-3 inline-block text-sm text-sauce underline underline-offset-4">{decision.sourceTitle} ↗</a>
  </article>)}</div>;
}

export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return <div className="mt-4 divide-y divide-line border-y border-line">{items.map(item => <details key={item.question} className="group">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">{item.question}<span aria-hidden="true" className="shrink-0 text-xl text-muted group-open:rotate-45">+</span></summary>
    <p className="pb-5 pr-6 text-sm leading-relaxed text-muted">{item.answer}</p>
  </details>)}</div>;
}

export function displayDay(date: string) {
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/**
 * The page's main action: opens a named mentor with an editable, unsent draft about this topic,
 * the same artifact the visitor sees once inside the product.
 */
export function MentorAction({ mentors, heading, body, label, title, prompt }: { mentors: Founder[]; heading: string; body: string; label: string; title: string; prompt: string }) {
  if (!mentors.length) return null;
  return <aside className="mt-10 rounded-2xl border border-line-strong bg-panel p-6">
    <div className="flex items-center gap-3">
      <span className="flex -space-x-2">{mentors.slice(0, 2).map(m => <Avatar key={m.slug} src={m.avatar} name={m.name} size={40} accent={m.accent} ring />)}</span>
      <span className="text-sm text-muted">{mentors.slice(0, 2).map(m => m.name).join(' and ')} · AI {mentors.length > 1 ? 'mentors' : 'mentor'}</span>
    </div>
    <h2 className="mt-4 text-xl font-semibold">{heading}</h2>
    <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
    <BlogMentorLink mentors={mentors.slice(0, 2).map(m => m.slug)} roster={PERSONA_ROSTER.map(p => p.slug)} title={title} prompt={prompt} label={label} />
    <p className="mt-3 text-xs text-dim">Opens an editable draft. Nothing is sent until you press send.</p>
  </aside>;
}
