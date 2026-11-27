'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { trackHomeRoast } from '@/lib/datafast-browser';
import { openHomeRoast } from '@/lib/home-roast-events';
import { stashTeamRoast, TEAM_ROAST_MAX_LENGTH, teamRoastUrl } from '@/lib/roast-entry';
import styles from './HomeV2.module.css';

/** The closing box: one line and the same button. With text it opens the default team roast; empty, it sends the visitor back up to the full box. */
export function FinalRoast() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const question = text.trim();
    if (!question) { openHomeRoast(); return; }
    setBusy(true);
    trackHomeRoast('home_roast_submit', { team: 'default', mentors: '3', starter: 'final', screenshots: '0' });
    // Blocked storage still opens the team chat; the visitor sends from there.
    stashTeamRoast(question);
    router.push(teamRoastUrl());
  }

  return <form id="final-roast" className={styles.finalForm} onSubmit={submit} aria-label="Roast my product">
    <label htmlFor="final-roast-input" className="sr-only">Describe your app or SaaS</label>
    <input id="final-roast-input" type="text" value={text} maxLength={TEAM_ROAST_MAX_LENGTH} onChange={event => setText(event.target.value)}
      placeholder="A calorie tracker that logs meals from a photo…" autoComplete="off" />
    <button type="submit" className={styles.finalGo} disabled={busy}>
      <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" /></svg>
    </button>
  </form>;
}
