'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Avatar } from '@/components/Avatar';
import { stashTeamRoast, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_URL } from '@/lib/roast-entry';
import styles from './HomeRoastBox.module.css';

type Mentor = { slug: string; name: string; avatar: string; accent?: string };

// The first is the static placeholder; "Try an example" fills them one after another.
const EXAMPLES = [
  'A calorie tracker that logs meals from a photo, for busy people who quit food diaries after a week.',
  'My paywall: $9.99/week after a 3-day trial. Most people close it. Too expensive, or the wrong moment?',
  'A habit app for students with ADHD. 2,000 downloads, 4% pay. What would you change first?',
  'An AI headshot app. My TikToks get views but almost no installs. What’s wrong with my hooks?',
  'A tool that chases unpaid invoices for small agencies. How do I get my first 10 customers?',
  'A language app for adult beginners. Only 9% are still here on day 7. Where do they drop?',
  'A Notion template shop for freelancers. Should I launch on Product Hunt or go all in on X?',
];

/** One question on the homepage, answered by a team of three AI mentors in one round. */
export function HomeRoastBox({ mentors }: { mentors: Mentor[] }) {
  const router = useRouter();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const nextExample = useRef(0);
  // The box grows with its text (up to the CSS max-height), so a filled example is fully visible.
  useEffect(() => {
    const box = field.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }, [text]);
  const names = mentors.map(mentor => mentor.name);
  const first = names.map(name => name.split(' ')[0]);
  const team = `${first.slice(0, -1).join(', ')} & ${first.at(-1)}`;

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
    <div className={styles.field}>
      <div className={styles.top}>
        <label htmlFor="home-roast" className={styles.label}>Describe your app or SaaS</label>
        <button type="button" className={styles.example}
          onClick={() => { setText(EXAMPLES[nextExample.current++ % EXAMPLES.length]); setHint(''); field.current?.focus(); }}>Try an example</button>
      </div>
      <textarea id="home-roast" ref={field} className={styles.input} rows={3} maxLength={TEAM_ROAST_MAX_LENGTH} value={text}
        placeholder={`e.g. ${EXAMPLES[0]}`}
        onChange={event => { setText(event.target.value); if (hint) setHint(''); }}
        onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
      {hint && <p className={styles.hint} role="alert">{hint}</p>}
      <div className={styles.foot}>
        <p className={styles.team}>
          <span className={styles.faces} aria-hidden="true">
            {mentors.map(mentor => <Avatar key={mentor.slug} src={mentor.avatar} name={mentor.name} size={34} accent="#141416" ring eager />)}
          </span>
          <span><b>{team}</b><span>AI mentors · they roast it together</span></span>
        </p>
        <button type="submit" className={styles.go} disabled={busy}>
          <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
          <svg className={styles.arrow} width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </form>;
}
