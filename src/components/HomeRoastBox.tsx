'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Avatar } from '@/components/Avatar';
import { stashTeamRoast, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_URL } from '@/lib/roast-entry';
import styles from './HomeRoastBox.module.css';

type Mentor = { slug: string; name: string; avatar: string; accent?: string };

// Typed one after another in the empty box: each shows a different kind of thing to ask.
const EXAMPLES = [
  'A calorie tracker that logs meals from a photo, for busy people who quit food diaries after a week.',
  'My paywall: $9.99/week after a 3-day trial. Most people close it. Too expensive, or the wrong moment?',
  'A habit app for students with ADHD. 2,000 downloads, 4% pay. What would you change first?',
  'An AI headshot app. My TikToks get views but almost no installs. What’s wrong with my hooks?',
  'A tool that chases unpaid invoices for small agencies. How do I get my first 10 customers?',
  'A language app for adult beginners. Only 9% are still here on day 7. Where do they drop?',
  'A Notion template shop for freelancers. Should I launch on Product Hunt or go all in on X?',
];

/** Types each example, holds it, erases it. Paused in background tabs; still for reduced motion. */
function useTypedExample(active: boolean, onIndex: (index: number) => void) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (!active) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout>, index = 0, length = 0, deleting = false;
    onIndex(0);
    function tick() {
      const example = EXAMPLES[index];
      length += deleting ? -1 : 1;
      setShown(example.slice(0, length));
      let delay = deleting ? 14 : 32;
      if (length === example.length) { deleting = true; delay = 2400; }
      else if (length === 0) { deleting = false; index = (index + 1) % EXAMPLES.length; onIndex(index); delay = 400; }
      timer = setTimeout(tick, delay);
    }
    function resume() {
      clearTimeout(timer);
      if (motion.matches) { timer = setTimeout(() => setShown(EXAMPLES[index]), 0); return; }
      if (!document.hidden) timer = setTimeout(tick, 400);
    }
    resume();
    motion.addEventListener('change', resume);
    document.addEventListener('visibilitychange', resume);
    return () => { clearTimeout(timer); motion.removeEventListener('change', resume); document.removeEventListener('visibilitychange', resume); };
  }, [active, onIndex]);
  return shown;
}

/** One question on the homepage, answered by a team of three AI mentors in one round. */
export function HomeRoastBox({ mentors }: { mentors: Mentor[] }) {
  const router = useRouter();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const exampleIndex = useRef(0);
  const [onIndex] = useState(() => (index: number) => { exampleIndex.current = index; });
  const typing = !text && !focused;
  const typed = useTypedExample(typing, onIndex);
  const filledOnFocus = useRef(false);
  // The box grows with its text (up to the CSS max-height), so a filled example is fully visible.
  useEffect(() => {
    const box = field.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }, [text]);
  const names = mentors.map(mentor => mentor.name);
  const team = `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (busy) return;
    if (!text.trim()) { setHint('Describe your app first: what it does and who it’s for.'); field.current?.focus(); return; }
    setBusy(true);
    // Blocked storage still opens the team chat; the visitor sends from there.
    stashTeamRoast(text);
    router.push(TEAM_ROAST_URL);
  }

  return <form className={styles.form} onSubmit={submit} aria-label="Roast my product">
    <div className={styles.row}>
      <div className={styles.field}>
        <label htmlFor="home-roast" className="sr-only">Describe your app</label>
        <div className={styles.inputWrap}>
          <textarea id="home-roast" ref={field} className={styles.input} rows={2} maxLength={TEAM_ROAST_MAX_LENGTH} value={text}
            placeholder={typing ? '' : 'Describe your app: what it does and who it’s for'}
            // Clicking in while an example is typing keeps that whole example, ready to send or edit.
            onFocus={event => {
              setFocused(true);
              if (text) return;
              const example = EXAMPLES[exampleIndex.current], box = event.currentTarget;
              setText(example);
              filledOnFocus.current = true;
              requestAnimationFrame(() => box.setSelectionRange(example.length, example.length));
            }}
            // A mouse click places the caret after focus; keep it at the end of the filled example.
            onClick={event => {
              if (!filledOnFocus.current) return;
              filledOnFocus.current = false;
              const end = event.currentTarget.value.length;
              event.currentTarget.setSelectionRange(end, end);
            }}
            onBlur={() => { setFocused(false); filledOnFocus.current = false; }}
            onChange={event => { setText(event.target.value); if (hint) setHint(''); }}
            onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
          {typing && <span className={styles.typed} aria-hidden="true">{typed}<span className={styles.caret} /></span>}
        </div>
        <button type="submit" className={styles.go} disabled={busy}>
          <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
          <svg className={styles.arrow} width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {/* Outside the box, to its right; hidden (not removed) once there is text, so nothing shifts. */}
      <button type="button" className={`${styles.example} ${text ? styles.hidden : ''}`} tabIndex={text ? -1 : 0} aria-hidden={!!text}
        onClick={() => { setText(EXAMPLES[exampleIndex.current]); setHint(''); field.current?.focus(); }}>Try an example</button>
    </div>
    {hint && <p className={styles.hint} role="alert">{hint}</p>}
    <p className={styles.team}>
      <span className={styles.faces} aria-hidden="true">
        {mentors.map(mentor => <Avatar key={mentor.slug} src={mentor.avatar} name={mentor.name} size={28} accent="#07070a" ring eager />)}
      </span>
      <span>AI versions of {team} roast it together</span>
    </p>
  </form>;
}
