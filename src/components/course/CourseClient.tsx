'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { updateCourse, useCourse } from './progress';

export type StepRef = { id: string; n: number; short: string; title: string; roasts: string[]; goal?: string };
const ROAST_NAME: Record<string, string> = { 'app-store': 'App Store Roast', paywall: 'Paywall Roast', hook: 'Hook Roast', onboarding: 'Onboarding Roast', retention: 'Retention Doctor' };

function lastScore(roasts: string[], scores: Record<string, { score: number; at: string }>) {
  return roasts.map(kind => scores[kind] && { kind, ...scores[kind] }).filter(Boolean).sort((a, b) => b!.at.localeCompare(a!.at))[0] ?? null;
}

/** Hero card on /course: how far you are and the one step to open next. */
export function CourseResume({ steps }: { steps: StepRef[] }) {
  const { progress } = useCourse();
  const done = steps.filter(s => progress.done[s.id]).length;
  const next = steps.find(s => !progress.done[s.id]);
  const started = done > 0 || Object.values(progress.moves).some(m => m.length);
  const r = 26, c = 2 * Math.PI * r;
  return <div className="course-resume">
    <div className="course-ring" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r={r} className="course-ring-track" /><circle cx="32" cy="32" r={r} className="course-ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - done / steps.length)} /></svg>
      <span>{done}<small>/{steps.length}</small></span>
    </div>
    <div className="min-w-0">
      <p className="course-resume-label">{done === steps.length ? 'Course complete' : started ? 'Your progress' : 'Eight steps, at your own pace'}</p>
      {next
        ? <Link href={`/course/${next.id}`} className="course-primary">{started ? `Continue: Step ${next.n} · ${next.short}` : 'Start step 1'} <span aria-hidden="true">→</span></Link>
        : <Link href="/workspace" className="course-primary">Review your tests in the workspace <span aria-hidden="true">→</span></Link>}
      <p className="course-resume-note">Progress stays in this browser.{started && <> <button type="button" className="course-link-button" onClick={() => { if (confirm('Clear your course progress in this browser?')) updateCourse(() => ({ done: {}, moves: {} })); }}>Reset</button></>}</p>
    </div>
  </div>;
}

/** State chip on a path row: done, or the last score of the step's roast. */
export function StepBadge({ step }: { step: StepRef }) {
  const { progress, scores } = useCourse();
  const score = lastScore(step.roasts, scores);
  if (progress.done[step.id]) return <span className="course-badge is-done">Done{score ? ` · ${score.score}` : ''}</span>;
  if (score) return <span className="course-badge">{ROAST_NAME[score.kind] ?? 'Score'} {score.score}</span>;
  return null;
}

/** The eight steps as a compact rail, current one highlighted. */
export function StepRail({ steps, current }: { steps: StepRef[]; current: string }) {
  const { progress } = useCourse();
  const rail = useRef<HTMLElement>(null);
  // On a phone the rail scrolls: keep the current step in view.
  useEffect(() => { rail.current?.querySelector<HTMLElement>('[aria-current="step"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [current]);
  return <nav ref={rail} aria-label="Course steps" className="course-rail">
    <ol>{steps.map(s => <li key={s.id}>
      <Link href={`/course/${s.id}`} aria-current={s.id === current ? 'step' : undefined} className={`${s.id === current ? 'is-current' : ''} ${progress.done[s.id] ? 'is-done' : ''}`}>
        <span className="course-rail-n">{progress.done[s.id] ? '✓' : s.n}</span><span className="course-rail-name">{s.short}</span>
      </Link>
    </li>)}</ol>
  </nav>;
}

/** The step's moves as a checklist, each with the control that does it, then the checkpoint. */
export function StepActions({ step, moves, actions, done, next, total }: { step: StepRef; moves: string[]; actions: ({ href: string; label: string } | null)[]; done: string; next: StepRef | null; total: number }) {
  const { progress, scores } = useCourse();
  const ticked = new Set(progress.moves[step.id] ?? []);
  const finished = !!progress.done[step.id];
  const doneCount = Object.keys(progress.done).length;
  const score = lastScore(step.roasts, scores);
  const roastAction = actions.find(a => a && /roast|doctor/.test(a.href));
  const toggle = (i: number) => updateCourse(p => {
    const set = new Set(p.moves[step.id] ?? []);
    if (set.has(i)) set.delete(i); else set.add(i);
    return { ...p, moves: { ...p.moves, [step.id]: [...set].sort() } };
  });
  const mark = (on: boolean) => updateCourse(p => {
    const doneMap = { ...p.done };
    if (on) doneMap[step.id] = new Date().toISOString(); else delete doneMap[step.id];
    // Finishing a step ticks its moves, so the checklist agrees with the checkpoint.
    return { done: doneMap, moves: on ? { ...p.moves, [step.id]: moves.map((_, k) => k) } : p.moves };
  });
  return <div className="course-actions">
    <ol className="course-moves">{moves.map((m, i) => {
      const a = actions[i];
      return <li key={i} className={ticked.has(i) ? 'is-ticked' : ''}>
        <label>
          <input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} />
          <span className="course-move-n" aria-hidden="true">{ticked.has(i) ? '✓' : i + 1}</span>
          <span>{m}</span>
        </label>
        {a && <Link href={a.href} className="course-move-go">{a.label} <span aria-hidden="true">→</span></Link>}
      </li>;
    })}</ol>
    {score && <p className="course-score">Your last {ROAST_NAME[score.kind] ?? 'score'}: <strong>{score.score}/100</strong> <span>· {new Date(score.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
      {roastAction && <> · <Link href={roastAction.href}>Roast again to see if it moved</Link></>}</p>}
    {finished
      ? <div className="course-check is-done" role="status">
          <p className="course-done-line"><span className="course-done-badge" aria-hidden="true">✓</span>Step {step.n} done · {doneCount} of {total} steps finished</p>
          <span className="course-done-bar" aria-hidden="true"><span style={{ width: `${(doneCount / total) * 100}%` }} /></span>
          {next
            ? <div className="course-next">
                <p><span>Next: step {next.n}</span><strong>{next.title}</strong>{next.goal && <em>{next.goal}</em>}</p>
                <Link href={`/course/${next.id}`} className="course-primary">Start step {next.n} <span aria-hidden="true">→</span></Link>
              </div>
            : <div className="course-next">
                <p><span>That was the last step</span><strong>Keep your tests and results in one place</strong></p>
                <Link href="/workspace" className="course-primary">Open your workspace <span aria-hidden="true">→</span></Link>
              </div>}
          <button type="button" className="course-link-button" onClick={() => mark(false)}>Mark as not done</button>
        </div>
      : <div className="course-check">
          <p><span>Done when</span>{done}</p>
          <div className="course-check-row">
            <button type="button" className="course-primary" onClick={() => mark(true)}>Mark step done</button>
            {next && <Link href={`/course/${next.id}`} className="course-secondary">Skip to {next.short} <span aria-hidden="true">→</span></Link>}
          </div>
        </div>}
  </div>;
}

/** Opens the folded sources when a note number in the lesson is followed. */
export function OpenNotesOnHash() {
  useEffect(() => {
    const open = () => {
      if (!location.hash.startsWith('#note-')) return;
      const details = document.getElementById('sources') as HTMLDetailsElement | null;
      if (details && !details.open) { details.open = true; document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' }); }
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  return null;
}
