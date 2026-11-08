'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { MODES, publicMode, type ModeId } from '@/lib/mode-catalog';
import styles from './ReplyModePicker.module.css';

const samples: Record<ModeId, [string, string]> = {
  normal: ['M4 4h16v12H9l-5 4V4Z', 'Move the renewal price beside the trial button. It’s easy to miss below it.'],
  unhinged: ['M2 15h4l3-12 4 18 3-14 2 6h4', 'Your renewal price is playing hide-and-seek. Put it beside the button and let it do its job.'],
  roast: ['M13 2c0 6 3 9 5 6 5 7 1 13-6 13-8 0-11-7-5-13 0 4 2 5 3 5 0-5 3-7 3-11Z', 'Your subscription price has been demoted to fine print. Give it a seat beside the trial button.'],
  deep: ['m2 8 10-5 10 5-10 5-10-5Zm1 5 9 5 9-5m-18 4 9 5 9-5', 'Keep the offer fixed. Move the charge beside the CTA, then compare paid starts per visitor after the trial ends.'],
  angry: ['m14 2-10 12h7l-2 8L21 9h-8l1-7Z', 'Tell people what they’ll pay before asking them to tap. Put the renewal price on the button line.'],
  drama: ['M3 4h17l-1 10-7 7-7-6-2-11Zm3 5 3 1m5 0 3-1m-8 5q3 3 6 0', 'The trial gets the spotlight. The price enters after the curtain falls. Put them in the same scene.'],
  conspiracy: ['m4 17 6-12 10 10-16 2Zm6-12 3 15', 'The button and the charge look unrelated. Test that ordinary explanation before blaming the offer.'],
  hype: ['m2 18 7-7 4 4 9-11m-7 0h7v7', 'You’ve got a clear offer. Put the renewal price beside the button and get this version in front of people.'],
};

export function ReplyModePicker({ mode, onChange, label }: { mode: ModeId; onChange: (mode: ModeId) => void; label: string }) {
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [highlight, setHighlight] = useState<ModeId>(mode);
  const search = useRef({ word: '', time: 0 });
  const active = publicMode(highlight);
  const selected = publicMode(mode);
  const close = () => panel.current?.hidePopover();
  function choose(value: ModeId) {
    onChange(value);
    close();
    trigger.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (!open) return;
    function position() {
      const el = panel.current, button = trigger.current;
      if (!el || !button || window.matchMedia('(max-width: 639px)').matches) return;
      const anchor = button.getBoundingClientRect();
      const below = innerHeight - anchor.bottom - 12, above = anchor.top - 12;
      const goesUp = below < el.offsetHeight && above > below;
      el.style.left = Math.max(8, Math.min(anchor.left, innerWidth - el.offsetWidth - 8)) + 'px';
      el.style.top = Math.max(8, goesUp ? anchor.top - el.offsetHeight - 6 : Math.min(anchor.bottom + 6, innerHeight - el.offsetHeight - 8)) + 'px';
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true); };
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(id + '-' + highlight)?.scrollIntoView({ block: 'nearest' });
  }, [open, highlight, id]);
  function keys(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') { if (open) close(); return; }
    if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(highlight); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const index = MODES.findIndex(item => item.id === (open ? highlight : mode));
    let next: ModeId | undefined;
    if (e.key === 'ArrowDown') next = MODES[Math.min(index + 1, MODES.length - 1)].id;
    else if (e.key === 'ArrowUp') next = MODES[Math.max(index - 1, 0)].id;
    else if (e.key === 'Home') next = MODES[0].id;
    else if (e.key === 'End') next = MODES[MODES.length - 1].id;
    else if (e.key.length === 1 && e.key !== ' ') {
      const now = Date.now();
      search.current = { word: (now - search.current.time < 600 ? search.current.word : '') + e.key.toLowerCase(), time: now };
      next = MODES.find(item => item.label.toLowerCase().startsWith(search.current.word))?.id;
    }
    if (!next) return;
    e.preventDefault();
    if (!open) panel.current?.showPopover();
    setHighlight(next);
  }
  return <>
    <button type="button" ref={trigger} role="combobox" aria-label={label + ': ' + selected.label} aria-expanded={open} aria-controls={id+'-list'} aria-haspopup="listbox" aria-activedescendant={open ? id+'-'+highlight : undefined}
      popoverTarget={id} onClick={() => { if (!open) setHighlight(mode); }} onKeyDown={keys} className={styles.trigger}>
      <span className={styles.caption}>Mode</span><strong>{selected.label}</strong><span className={styles.chevron} aria-hidden="true">⌄</span>
    </button>
    <div ref={panel} id={id} popover="auto" className={styles.popover} onToggle={e => setOpen(e.newState === 'open')}>
      <header><h2>Reply mode</h2><button type="button" aria-label="Close reply modes" onClick={() => { close(); trigger.current?.focus(); }}>×</button></header>
      <div className={styles.options} role="listbox" id={id+'-list'} aria-label={label}>
        {MODES.map(item => <button key={item.id} type="button" role="option" tabIndex={-1} id={id+'-'+item.id} aria-selected={mode === item.id} data-highlight={item.id === highlight}
          onPointerMove={e => { if (e.pointerType === 'mouse') setHighlight(item.id); }} onMouseDown={e => e.preventDefault()} onClick={() => choose(item.id)}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={samples[item.id][0]}/></svg>
          <span><b>{item.label}</b><small>{item.blurb}</small></span>{mode === item.id && <i aria-hidden="true">✓</i>}
        </button>)}
      </div>
      <footer><small>{active.label} preview</small><p>{samples[active.id][1]}</p></footer>
    </div>
  </>;
}
