import Link from '@/components/Link';
import { COURSE_STEPS, type CourseStep } from '@/lib/course';
import { termLabel, type GlossaryTerm } from '@/lib/seo/glossary';
import type { Playbook } from '@/lib/seo/playbooks';

/** "Keep learning" under a field note: the glossary terms it uses, its course step, its playbook and the founders' answers on the same topic. */
export function KeepLearning({ terms, step, playbook, hub }: { terms: GlossaryTerm[]; step?: CourseStep; playbook?: Playbook; hub?: { path: string; name: string; count: number } }) {
  if (!terms.length && !step && !playbook && !hub) return null;
  const n = step ? COURSE_STEPS.indexOf(step) + 1 : 0;
  return <section aria-labelledby="keep-learning" className="mt-10 border-t border-line pt-6">
    <h2 id="keep-learning" className="text-2xl font-semibold tracking-tight">Keep learning</h2>
    {terms.length > 0 && <>
      <p className="mt-4 text-sm text-muted">Terms used in this note</p>
      <ul className="mt-2 flex flex-wrap gap-2">{terms.map(term => <li key={term.slug}>
        <Link href={'/glossary/' + term.slug} className="inline-block rounded-full border border-line-strong bg-panel px-3 py-1.5 text-sm text-text hover:border-[#656973] hover:bg-panel-strong">{termLabel(term)}</Link>
      </li>)}</ul>
    </>}
    {(step || playbook || hub) && <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {step && <Link href={'/course/' + step.id} className="group rounded-2xl border border-line-strong bg-panel p-5 hover:border-[#656973] hover:bg-panel-strong">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Course · step {n}</span>
        <span className="mt-2 block font-semibold text-text">{step.title}</span>
        <span className="mt-1 block text-sm leading-6 text-muted">{step.goal}</span>
      </Link>}
      {playbook && <Link href={'/playbooks/' + playbook.slug} className="group rounded-2xl border border-line-strong bg-panel p-5 hover:border-[#656973] hover:bg-panel-strong">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Playbook</span>
        <span className="mt-2 block font-semibold text-text">{playbook.name}</span>
        <span className="mt-1 block text-sm leading-6 text-muted">{playbook.description}</span>
      </Link>}
      {hub && <Link href={hub.path} className="group rounded-2xl border border-line-strong bg-panel p-5 hover:border-[#656973] hover:bg-panel-strong">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Questions</span>
        <span className="mt-2 block font-semibold text-text">{hub.name} questions, answered by founders</span>
        <span className="mt-1 block text-sm leading-6 text-muted">{hub.count} sourced answers, each with its limit and original source.</span>
      </Link>}
    </div>}
  </section>;
}
