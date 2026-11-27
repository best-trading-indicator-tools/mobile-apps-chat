'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AI_LOGOS } from '@/lib/ai-logos';
import styles from './HomeV2.module.css';

const REDUCED = '(prefers-reduced-motion: reduce)';
const watchMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const Down = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>;

/** Hero line: "Runs on the <AI> you already pay for". The logo and name change every couple of seconds; the sentence stays. */
export function RunsOnAi() {
  const still = useSyncExternalStore(watchMotion, () => window.matchMedia(REDUCED).matches, () => false);
  const [turn, setTurn] = useState({ current: 0, leaving: -1 });
  const slot = useRef<HTMLSpanElement>(null);
  const items = useRef<(HTMLSpanElement | null)[]>([]);
  const held = useRef(false);

  // The slot takes the width of the current name, so the words after it glide instead of jumping.
  useBrowserLayoutEffect(() => {
    const fit = () => { const item = items.current[turn.current]; if (slot.current && item) slot.current.style.width = `${Math.ceil(item.offsetWidth)}px`; };
    fit();
    void document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [turn.current, still]);

  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(() => {
      if (held.current || document.hidden) return;
      setTurn(value => ({ current: (value.current + 1) % AI_LOGOS.length, leaving: value.current }));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [still]);

  // No motion: the plain sentence.
  if (still) return <a href="#free" className={styles.runs}>Runs on the ChatGPT, Claude or Grok plan you already pay for <Down /></a>;

  return <a href="#free" className={styles.runs} aria-label={`Runs on the AI you already pay for: ${AI_LOGOS.map(ai => ai.name).join(', ')}`}
    onMouseEnter={() => { held.current = true; }} onMouseLeave={() => { held.current = false; }}
    onFocus={() => { held.current = true; }} onBlur={() => { held.current = false; }}>
    <span aria-hidden="true">Runs on the</span>
    <span ref={slot} className={styles.aiSlot} aria-hidden="true">
      {AI_LOGOS.map((ai, index) => <span key={ai.file} ref={element => { items.current[index] = element; }}
        className={`${styles.aiItem} ${index === turn.current ? styles.aiOn : index === turn.leaving ? styles.aiOut : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo, already sized */}
        <img src={`/brand/ai/${ai.file}.png`} alt="" width={28} height={28} loading="eager" decoding="async" />
        {ai.name}
      </span>)}
    </span>
    <span className={styles.runsTail} aria-hidden="true">you already pay for <Down /></span>
  </a>;
}
