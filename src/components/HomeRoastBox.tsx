'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { Avatar } from '@/components/Avatar';
import { stashTeamRoast, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_URL } from '@/lib/roast-entry';
import styles from './HomeRoastBox.module.css';

type Mentor = { slug: string; name: string; avatar: string; accent?: string };

const EXAMPLE = 'A calorie tracker that logs meals from a photo, for busy people who quit food diaries after a week.';

/** One question on the homepage, answered by a team of three AI mentors in one round. */
export function HomeRoastBox({ mentors }: { mentors: Mentor[] }) {
  const router = useRouter();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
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
        <textarea id="home-roast" ref={field} className={styles.input} rows={2} maxLength={TEAM_ROAST_MAX_LENGTH} value={text}
          placeholder="Describe your app: what it does and who it’s for"
          onChange={event => { setText(event.target.value); if (hint) setHint(''); }}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
        <button type="submit" className={styles.go} disabled={busy}>
          <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
          <svg className={styles.arrow} width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {/* Outside the box, to its right; hidden (not removed) once there is text, so nothing shifts. */}
      <button type="button" className={`${styles.example} ${text ? styles.hidden : ''}`} tabIndex={text ? -1 : 0} aria-hidden={!!text}
        onClick={() => { setText(EXAMPLE); setHint(''); field.current?.focus(); }}>Try an example</button>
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
