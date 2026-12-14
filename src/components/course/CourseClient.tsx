'use client';

import Link from '@/components/Link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { chapterOpen, chapterPassed, nextChapter, quizKey, stepFinished, stepOpen, updateCourse, useCourse, type CourseMap } from './progress';

export type StepRef = { id: string; n: number; short: string; title: string; roasts: string[]; goal?: string };
export type ClientQuestion = { q: string; options: string[]; answer: number; why: string };
const ROAST_NAME: Record<string, string> = { 'app-store': 'App Store Roast', paywall: 'Paywall Roast', hook: 'Hook Roast', onboarding: 'Onboarding Roast', retention: 'Retention Doctor' };

function lastScore(roasts: string[], scores: Record<string, { score: number; at: string }>) {
  return roasts.map(kind => scores[kind] && { kind, ...scores[kind] }).filter(Boolean).sort((a, b) => b!.at.localeCompare(a!.at))[0] ?? null;
}
const chapterHref = (step: string, chapter: string) => `/course/${step}/${chapter}`;
const Lock = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" /></svg>;

/** Hero card on /course: chapters passed and the one chapter to open next. */
export function CourseResume({ map }: { map: CourseMap }) {
  const { progress } = useCourse();
  const total = map.reduce((n, s) => n + s.chapters.length, 0);
  const passed = map.reduce((n, s) => n + s.chapters.filter(c => chapterPassed(progress, s.id, c.id)).length, 0);
  const next = nextChapter(progress, map);
  const r = 26, c = 2 * Math.PI * r;
  return <div className="course-resume">
    <div className="course-ring" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r={r} className="course-ring-track" /><circle cx="32" cy="32" r={r} className="course-ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - (total ? passed / total : 0))} /></svg>
      <span>{map.filter(s => stepFinished(progress, map, s.id)).length}<small>/{map.length}</small></span>
    </div>
    <div className="min-w-0">
      <p className="course-resume-label">{!next ? 'Course complete' : passed ? `${passed} of ${total} chapters passed` : `${map.length} steps · ${total} chapters, each with a quiz`}</p>
      {next
        ? <Link href={chapterHref(next.step.id, next.chapter.id)} className="course-primary">{passed ? `Continue: ${next.chapter.title}` : 'Start chapter 1'} <span aria-hidden="true">→</span></Link>
        : <Link href="/course/certificate" className="course-primary">Get your certificate <span aria-hidden="true">→</span></Link>}
      <p className="course-resume-note">Pass a chapter’s quiz to open the next one. Progress stays in this browser.{passed > 0 && <> <button type="button" className="course-link-button" onClick={() => { if (confirm('Clear your course progress in this browser?')) updateCourse(() => ({ done: {}, moves: {}, quizzes: {} })); }}>Reset</button></>}</p>
    </div>
  </div>;
}

/** State chip on a path row: finished, in progress, or locked. */
export function StepBadge({ map, step }: { map: CourseMap; step: StepRef }) {
  const { ready, progress, scores } = useCourse();
  if (!ready) return null;
  const s = map.find(x => x.id === step.id)!;
  const passed = s.chapters.filter(c => chapterPassed(progress, s.id, c.id)).length;
  const score = lastScore(step.roasts, scores);
  if (stepFinished(progress, map, s.id)) return <span className="course-badge is-done">Finished{score ? ` · ${ROAST_NAME[score.kind] ?? 'score'} ${score.score}` : ''}</span>;
  if (!stepOpen(progress, map, s.id)) return <span className="course-badge is-locked"><Lock /> Locked</span>;
  return <span className="course-badge is-open">{passed} of {s.chapters.length} chapters</span>;
}

/** The steps as a compact rail: finished, current, open or locked. */
export function StepRail({ map, current }: { map: CourseMap; current: string }) {
  const { ready, progress } = useCourse();
  const rail = useRef<HTMLElement>(null);
  // On a phone the rail scrolls: keep the current step in view.
  useEffect(() => { rail.current?.querySelector<HTMLElement>('[aria-current="step"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [current]);
  return <nav ref={rail} aria-label="Course steps" className="course-rail">
    <ol>{map.map(s => {
      const done = ready && stepFinished(progress, map, s.id), locked = ready && !stepOpen(progress, map, s.id);
      return <li key={s.id}>
        <Link href={`/course/${s.id}`} aria-current={s.id === current ? 'step' : undefined} className={`${s.id === current ? 'is-current' : ''} ${done ? 'is-done' : ''} ${locked ? 'is-locked' : ''}`}>
          <span className="course-rail-n">{done ? '✓' : locked ? <Lock /> : s.n}</span><span className="course-rail-name">{s.short}</span>
        </Link>
      </li>;
    })}</ol>
  </nav>;
}

/** The step's main button: the chapter to read now, or the next step once this one is finished. */
export function StepStart({ map, step }: { map: CourseMap; step: string }) {
  const { ready, progress } = useCourse();
  const s = map.find(x => x.id === step)!;
  const i = map.indexOf(s);
  if (ready && stepFinished(progress, map, step)) {
    const next = map[i + 1];
    return next ? <Link href={`/course/${next.id}`} className="course-primary">Step finished · go to step {next.n} <span aria-hidden="true">→</span></Link>
      : <Link href="/course/certificate" className="course-primary">Course finished · get your certificate <span aria-hidden="true">→</span></Link>;
  }
  if (ready && !stepOpen(progress, map, step)) return <span className="course-locked-note"><Lock /> Opens when step {map[i - 1]?.n} is finished</span>;
  const c = s.chapters.find(x => !chapterPassed(progress, step, x.id)) ?? s.chapters[0];
  const k = s.chapters.indexOf(c);
  return <Link href={chapterHref(step, c.id)} className="course-primary">{k === 0 ? 'Start chapter 1' : `Continue: chapter ${k + 1}`} <span aria-hidden="true">→</span></Link>;
}

/** The chapters of a step with their state. */
export function ChapterList({ map, step, chapters }: { map: CourseMap; step: string; chapters: { id: string; title: string; summary: string; minutes: number; sections: string[]; questions: number }[] }) {
  const { ready, progress } = useCourse();
  return <ol className="course-chapters">{chapters.map((c, i) => {
    const result = progress.quizzes[quizKey(step, c.id)];
    const passed = !!result?.passed, open = !ready || chapterOpen(progress, map, step, c.id);
    return <li key={c.id} className={`${passed ? 'is-passed' : ''} ${open ? '' : 'is-locked'}`}>
      <Link href={chapterHref(step, c.id)} className="course-chapter">
        <span className="course-chapter-n" aria-hidden="true">{passed ? '✓' : open ? i + 1 : <Lock />}</span>
        <span className="course-chapter-body">
          <strong>{c.title}</strong>
          <span className="course-chapter-summary">{c.summary}</span>
          <span className="course-chapter-subs">{c.sections.join(' · ')}</span>
          <span className="course-chapter-meta">{c.minutes} min · quiz of {c.questions}{passed && result ? ` · passed ${result.score}/${result.total}` : ''}{!open ? ' · pass the chapter before to open it' : ''}</span>
        </span>
      </Link>
    </li>;
  })}</ol>;
}

/** Shows the content when this step (and chapter) is open; otherwise says what to finish first. */
export function Gate({ map, step, chapter, children }: { map: CourseMap; step: string; chapter?: string; children: React.ReactNode }) {
  const { ready, progress } = useCourse();
  const open = !ready || (chapter ? chapterOpen(progress, map, step, chapter) : stepOpen(progress, map, step));
  const next = nextChapter(progress, map);
  return <>
    {!open && <div className="course-lock" role="status">
      <span className="course-lock-icon" aria-hidden="true"><Lock /></span>
      <div>
        <p className="course-lock-title">{chapter ? 'This chapter opens when you pass the one before it' : 'This step opens when you finish the step before it'}</p>
        <p className="course-lock-body">Each chapter ends with a short quiz. Pass it to move on{next ? `: you are at “${next.chapter.title}”, step ${next.step.n}.` : '.'}</p>
      </div>
      {next && <Link href={chapterHref(next.step.id, next.chapter.id)} className="course-primary">Continue where you are <span aria-hidden="true">→</span></Link>}
    </div>}
    <div hidden={!open}>{children}</div>
  </>;
}

/** Text with [n] note markers turned into note links (quiz explanations). */
function WithNotes({ text }: { text: string }) {
  return <>{text.replace(/\s+(\[\d+\])/g, '$1').split(/(\[\d+\])/g).map((part, i) => {
    const m = /^\[(\d+)\]$/.exec(part);
    return m ? <sup key={i} className="course-ref"><a href={`#note-${m[1]}`}>{m[1]}</a></sup> : <Fragment key={i}>{part}</Fragment>;
  })}</>;
}

/** The chapter quiz. Passing it records the result and opens the next chapter or step. */
export function Quiz({ map, step, chapter, questions, passMark, next }: { map: CourseMap; step: string; chapter: string; questions: ClientQuestion[]; passMark: number; next: { href: string; label: string } | null }) {
  const { progress } = useCourse();
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const best = progress.quizzes[quizKey(step, chapter)];
  const score = picks.filter((p, i) => p === questions[i].answer).length;
  const passed = checked && score >= passMark;
  const all = picks.every(p => p !== null);
  function check() {
    setChecked(true);
    const s = picks.filter((p, i) => p === questions[i].answer).length;
    updateCourse(p => {
      const key = quizKey(step, chapter), prev = p.quizzes[key];
      const result = { score: s, total: questions.length, passed: s >= passMark, at: new Date().toISOString() };
      const keep = prev && (prev.passed && !result.passed || prev.score > result.score) ? prev : result;
      const quizzes = { ...p.quizzes, [key]: keep };
      const done = { ...p.done };
      const after = { ...p, quizzes };
      if (stepFinished(after, map, step)) done[step] = done[step] ?? result.at;
      return { ...after, done };
    });
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
  }
  function retry() { setPicks(questions.map(() => null)); setChecked(false); }
  return <div className="course-quiz-box" ref={top}>
    <div className="course-quiz-head">
      <p className="course-eyebrow">Chapter quiz</p>
      <h2 id="quiz">{questions.length} questions · {passMark} right answers to pass</h2>
      {best && !checked && <p className="course-quiz-best">{best.passed ? `Passed ${best.score}/${best.total}. You can retake it any time.` : `Last try: ${best.score}/${best.total}. ${passMark} needed.`}</p>}
    </div>
    {checked && <div className={`course-quiz-result ${passed ? 'is-pass' : 'is-fail'}`} role="status">
      <p className="course-quiz-score">{score}/{questions.length}</p>
      <div>
        <p className="course-quiz-verdict">{passed ? 'Passed. The next chapter is open.' : `Not yet: ${passMark} right answers are needed.`}</p>
        <p className="course-quiz-hint">{passed ? 'Each answer below shows why, with its source.' : 'Read the explanations below, then try again. Nothing is lost.'}</p>
      </div>
      <div className="course-quiz-actions">
        {passed && next && <Link href={next.href} className="course-primary">{next.label} <span aria-hidden="true">→</span></Link>}
        {!passed && <button type="button" className="course-primary" onClick={retry}>Try again</button>}
      </div>
    </div>}
    <ol className="course-questions">{questions.map((q, i) => <li key={i} className={checked ? (picks[i] === q.answer ? 'is-right' : 'is-wrong') : ''}>
      <fieldset disabled={checked}>
        <legend><span className="course-q-n">{i + 1}</span>{q.q}</legend>
        <div className="course-options">{q.options.map((o, k) => {
          const state = checked ? (k === q.answer ? 'is-answer' : picks[i] === k ? 'is-picked-wrong' : '') : picks[i] === k ? 'is-picked' : '';
          return <label key={k} className={`course-option ${state}`}>
            <input type="radio" name={`q${i}`} checked={picks[i] === k} onChange={() => setPicks(p => p.map((x, j) => j === i ? k : x))} />
            <span>{o}</span>
          </label>;
        })}</div>
        {checked && <p className="course-q-why"><strong>{picks[i] === q.answer ? 'Right.' : 'The answer:'}</strong> <WithNotes text={q.why} /></p>}
      </fieldset>
    </li>)}</ol>
    {!checked && <div className="course-quiz-submit">
      <button type="button" className="course-primary" disabled={!all} onClick={check}>Check my answers</button>
      {!all && <span>{picks.filter(p => p === null).length} left to answer</span>}
    </div>}
  </div>;
}

/** The step's moves as a checklist, each with the control that does it. */
export function StepActions({ step, moves, actions }: { step: StepRef; moves: string[]; actions: ({ href: string; label: string } | null)[] }) {
  const { progress, scores } = useCourse();
  const ticked = new Set(progress.moves[step.id] ?? []);
  const score = lastScore(step.roasts, scores);
  const roastAction = actions.find(a => a && /roast|doctor/.test(a.href));
  const toggle = (i: number) => updateCourse(p => {
    const set = new Set(p.moves[step.id] ?? []);
    if (set.has(i)) set.delete(i); else set.add(i);
    return { ...p, moves: { ...p.moves, [step.id]: [...set].sort() } };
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
