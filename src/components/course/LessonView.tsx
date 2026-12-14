import Link from '@/components/Link';
import { Fragment } from 'react';
import type { ChartId, Lesson } from '@/lib/course-lessons';

// Screenshots need the full width to stay readable; charts sit beside the text.
const WIDE = new Set<ChartId>(['duolingo-filmstrip', 'paywall-gallery', 'store-showcase', 'hook-wall']);
import type { Note } from '@/lib/course-lessons-server';
import { LessonFigure } from './LessonCharts';

/** Paragraph text with [key] markers turned into numbered note links. */
function Cited({ text, notes }: { text: string; notes: Note[] }) {
  // A note number sits right after its word, with no space before it.
  const parts = text.replace(/\s+(\[[a-z0-9-]+\])/g, '$1').split(/(\[[a-z0-9-]+\])/g);
  return <>{parts.map((part, i) => {
    const m = /^\[([a-z0-9-]+)\]$/.exec(part);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const note = notes.find(n => n.key === m[1]);
    return note ? <sup key={i} className="course-ref"><a href={`#note-${note.n}`} aria-label={`Source ${note.n}`}>{note.n}</a></sup> : null;
  })}</>;
}

/** `skip`: a chart already shown at the top of the page is not shown again in the lesson. */
export function LessonView({ lesson, notes, skip }: { lesson: Lesson; notes: Note[]; skip?: ChartId }) {
  return <article className="course-lesson" id="lesson">
    <p className="course-lesson-intro"><Cited text={lesson.intro} notes={notes} /></p>
    {lesson.sections.map(x => x.fig && 'chart' in x.fig && x.fig.chart === skip ? { ...x, fig: undefined } : x).map((s, i) => <section key={s.h} id={`part-${i + 1}`} className={`course-lesson-section ${s.fig ? (s.fig && 'chart' in s.fig && WIDE.has(s.fig.chart) ? 'is-wide' : 'has-fig') : ''} ${i % 2 ? 'is-flip' : ''}`}>
      <div className="course-lesson-text">
        <h2>{s.h}</h2>
        {s.p.map((p, k) => <p key={k}><Cited text={p} notes={notes} /></p>)}
      </div>
      {s.fig && <div className="course-lesson-fig">{'chart' in s.fig ? <LessonFigure chart={s.fig.chart} /> : <LessonFigure visual={s.fig.visual} />}</div>}
    </section>)}
    <aside className="course-takeaway"><span>In one line</span><p><Cited text={lesson.takeaway} notes={notes} /></p></aside>
  </article>;
}

/** Sources stay at the bottom, folded: the lesson is readable on Sauce without leaving it. */
export function LessonNotes({ notes }: { notes: Note[] }) {
  if (!notes.length) return null;
  return <details className="course-notes" id="sources">
    <summary>Sources for this lesson ({notes.length})</summary>
    <ol>{notes.map(n => <li key={n.key} id={`note-${n.n}`}>
      <span className="course-note-n">{n.n}</span>
      <span>
        {n.chat ? <Link href={`/chat/${n.chat}`} className="course-note-label">{n.label}</Link> : n.internal ? <Link href={n.url} className="course-note-label">{n.label}</Link> : <span className="course-note-label">{n.label}</span>}
        {n.detail && <span className="course-note-detail"> · {n.detail}</span>}
        {!n.internal && n.url && <> · <a href={n.url} target="_blank" rel="noopener nofollow" className="course-note-out">original source ↗</a></>}
      </span>
    </li>)}</ol>
    <p>Editorial summaries of public material, checked against each source. None proves a result for your app.</p>
  </details>;
}
