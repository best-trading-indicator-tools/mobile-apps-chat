'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { openHomeRoast } from '@/lib/home-roast-events';
import styles from './HomeV2.module.css';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Numbers marked data-count count up once, when the block that holds them arrives.
function countUp(scope: Element) {
  scope.querySelectorAll<HTMLElement>('[data-count]').forEach((element, index) => {
    const target = Number(element.dataset.count);
    const decimals = Number(element.dataset.countDecimals ?? 1);
    if (!Number.isFinite(target)) return;
    const start = performance.now() + index * 150;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / 1000));
      element.textContent = (target * (1 - Math.pow(1 - progress, 3))).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/**
 * Homepage motion, in one place:
 * - blocks marked data-rv arrive as they enter the screen (siblings arriving together are staggered);
 * - links marked data-roast-up send the visitor back to the roast box;
 * - a floating "Roast it" follows along while no roast box or in-page button is on screen.
 * Without JavaScript or with reduced motion nothing is hidden: the hiding CSS only applies once html has the "rv" class.
 */
export function HomeMotion() {
  const pill = useRef<HTMLAnchorElement>(null);

  useBrowserLayoutEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const blocks = [...document.querySelectorAll<HTMLElement>('[data-rv]')];
    // Whatever is already on screen (a reload mid-page, an anchor link) stays put.
    const line = window.innerHeight * 0.92;
    blocks.forEach(block => { if (block.getBoundingClientRect().top < line) block.dataset.in = ''; });
    root.classList.add('rv');
    const observer = new IntersectionObserver(entries => {
      const arriving = entries.filter(entry => entry.isIntersecting).map(entry => entry.target as HTMLElement);
      const byParent = new Map<Element | null, HTMLElement[]>();
      arriving.forEach(block => byParent.set(block.parentElement, [...(byParent.get(block.parentElement) ?? []), block]));
      byParent.forEach(group => group.forEach((block, index) => {
        observer.unobserve(block);
        block.style.transitionDelay = `${Math.min(index, 7) * 90}ms`;
        block.dataset.in = '';
        countUp(block);
      }));
    }, { rootMargin: '0px 0px -12% 0px' });
    blocks.filter(block => block.dataset.in === undefined).forEach(block => observer.observe(block));
    return () => { observer.disconnect(); root.classList.remove('rv'); };
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('[data-roast-up]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      // A button can bring its own team: data-roast-team="slug,slug".
      const team = (link as HTMLElement).dataset.roastTeam?.split(',').filter(Boolean);
      openHomeRoast(team?.length ? { team } : {});
    };
    document.addEventListener('click', onClick);

    // The floating button shows only while no roast box or in-page Roast it button is on screen.
    const onScreen = new Set<Element>();
    const watch = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
      pill.current?.classList.toggle(styles.floatOn, onScreen.size === 0);
    }) : null;
    document.querySelectorAll('#roast-box, #final-roast, [data-roast-up]:not([data-float])').forEach(element => watch?.observe(element));
    return () => { document.removeEventListener('click', onClick); watch?.disconnect(); };
  }, []);

  return <a ref={pill} href="#roast" data-roast-up data-float className={styles.float} aria-hidden="true" tabIndex={-1}>
    <span>Roast <em>it</em></span>
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
  </a>;
}
