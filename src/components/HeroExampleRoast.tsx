'use client';

import type { CSSProperties } from 'react';
import { Avatar } from './Avatar';
import type { HomeExample } from '@/lib/home-examples';
import styles from './HomeV2.module.css';

type Person = { slug: string; name: string; avatar: string };
const step = (index: number) => ({ '--i': index }) as CSSProperties;

/** Beside the roast box: what comes back. One tab per example; each is a short, labeled sample, not a live session. */
export function HeroExampleRoast({ examples, people, index, replay, onSelect, onReplay }: {
  examples: readonly HomeExample[]; people: Person[]; index: number; replay: number; onSelect: (index: number) => void; onReplay: () => void;
}) {
  const example = examples[index] ?? examples[0];
  const person = (slug: string) => people.find(item => item.slug === slug);
  return <aside className={styles.ex} aria-label="Example roasts from AI personas">
    <div className={styles.exTop}>
      <div className={styles.exTabs} role="group" aria-label="Choose an example">
        {examples.map((item, i) => <button key={item.id} type="button" aria-pressed={i === index} className={styles.exTab} onClick={() => onSelect(i)}>{item.label}</button>)}
      </div>
      <button type="button" className={styles.exReplay} onClick={onReplay} aria-label="Replay this example" title="Replay">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3" /></svg>
      </button>
    </div>
    <div key={`${example.id}-${replay}`} className={styles.exBody} aria-live="polite">
      <p className={styles.exQ} style={step(0)}>{example.question}</p>
      {example.mentors.map((mentor, i) => {
        const who = person(mentor.slug);
        return <div key={mentor.slug} className={styles.exR} style={step(i + 1)}>
          <Avatar src={who?.avatar ?? `/avatars/${mentor.slug}.jpg`} name="" size={34} />
          <div><b>{who?.name ?? mentor.slug}</b><p>{mentor.line}</p></div>
        </div>;
      })}
      <div className={styles.exV} style={step(example.mentors.length + 1)}><span>Test first</span><p>{example.verdict}</p></div>
    </div>
    <p className={styles.exNote}>Example roasts. AI personas, not the real founders.</p>
  </aside>;
}
