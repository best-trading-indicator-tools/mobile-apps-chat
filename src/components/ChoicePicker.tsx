'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import styles from './ReplyModePicker.module.css';

type Option<T extends string> = { id: T; label: string; detail?: string; icon?: string; preview?: string };

export function ChoicePicker<T extends string>({ value, options, onChange, label, caption, title = label, field = false, disabled = false, closeLabel }: {
  value: T; options: readonly Option<T>[]; onChange: (value: T) => void;
  label: string; caption?: string; title?: string; field?: boolean; disabled?: boolean; closeLabel?: string;
}) {
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [highlight, setHighlight] = useState<T>(value);
  const search = useRef({ word: '', time: 0 });
  const selected = options.find(item => item.id === value) ?? options[0];
  const active = options.find(item => item.id === highlight) ?? selected;
  const close = () => panel.current?.hidePopover();
  function choose(value: T) {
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
      if (field) el.style.width = Math.min(anchor.width, innerWidth - 16) + 'px';
      const below = innerHeight - anchor.bottom - 12, above = anchor.top - 12;
      const goesUp = below < el.offsetHeight && above > below;
      el.style.left = Math.max(8, Math.min(anchor.left, innerWidth - el.offsetWidth - 8)) + 'px';
      el.style.top = Math.max(8, goesUp ? anchor.top - el.offsetHeight - 6 : Math.min(anchor.bottom + 6, innerHeight - el.offsetHeight - 8)) + 'px';
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true); };
  }, [open, field]);
  useEffect(() => {
    if (open) document.getElementById(id + '-' + highlight)?.scrollIntoView({ block: 'nearest' });
  }, [open, highlight, id]);
  function keys(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') { if (open) close(); return; }
    if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(highlight); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const index = options.findIndex(item => item.id === (open ? highlight : value));
    let next: T | undefined;
    if (e.key === 'ArrowDown') next = options[Math.min(index + 1, options.length - 1)].id;
    else if (e.key === 'ArrowUp') next = options[Math.max(index - 1, 0)].id;
    else if (e.key === 'Home') next = options[0].id;
    else if (e.key === 'End') next = options[options.length - 1].id;
    else if (e.key.length === 1 && e.key !== ' ') {
      const now = Date.now();
      search.current = { word: (now - search.current.time < 600 ? search.current.word : '') + e.key.toLowerCase(), time: now };
      next = options.find(item => item.label.toLowerCase().startsWith(search.current.word))?.id;
    }
    if (!next) return;
    e.preventDefault();
    if (!open) panel.current?.showPopover();
    setHighlight(next);
  }
  if (!selected) return null;
  return <>
    <button type="button" ref={trigger} role="combobox" aria-label={label + ': ' + selected.label} aria-expanded={open} aria-controls={id+'-list'} aria-haspopup="listbox" aria-activedescendant={open ? id+'-'+highlight : undefined}
      disabled={disabled} popoverTarget={id} onClick={() => { if (!open) setHighlight(value); }} onKeyDown={keys} className={field ? styles.field : styles.trigger}>
      {caption && <span className={styles.caption}>{caption}</span>}<strong>{selected.label}</strong>
      {field && selected.detail && <span className={styles.fieldDetail}>{selected.detail}</span>}
      <svg className={styles.chevron} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <div ref={panel} id={id} popover="auto" className={styles.popover} onToggle={e => setOpen(e.newState === 'open')}>
      <header><h2>{title}</h2><button type="button" aria-label={closeLabel ?? 'Close ' + title.toLowerCase()} onClick={() => { close(); trigger.current?.focus(); }}>×</button></header>
      <div className={styles.options} role="listbox" id={id+'-list'} aria-label={label}>
        {options.map(item => <button key={item.id} type="button" role="option" tabIndex={-1} id={id+'-'+item.id} aria-selected={value === item.id} data-highlight={item.id === highlight}
          onPointerMove={e => { if (e.pointerType === 'mouse') setHighlight(item.id); }} onMouseDown={e => e.preventDefault()} onClick={() => choose(item.id)}>
          {item.icon && <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon}/></svg>}
          <span><b>{item.label}</b>{item.detail && <small>{item.detail}</small>}</span>{value === item.id && <i aria-hidden="true">✓</i>}
        </button>)}
      </div>
      {active.preview && <footer><small>{active.label} preview</small><p>{active.preview}</p></footer>}
    </div>
  </>;
}
