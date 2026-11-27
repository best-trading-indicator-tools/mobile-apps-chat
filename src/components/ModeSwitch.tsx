'use client';

import { useState } from 'react';
import styles from './HomeV2.module.css';

type Mode = { id: string; label: string; emoji: string; blurb: string; sample: string };

/** The reply modes as one switch: pick a mode, read how the same mentor sounds in it. */
export function ModeSwitch({ modes, initial = 'roast' }: { modes: Mode[]; initial?: string }) {
  const [selected, setSelected] = useState(initial);
  const mode = modes.find(item => item.id === selected) ?? modes[0];
  return <div className={styles.modes}>
    <div>
      <h3 className={styles.h3}>{modes.length} modes. Same <span className={styles.serif}>sauce</span>.</h3>
      <div className={styles.modeChips} role="group" aria-label="Choose a reply mode">
        {modes.map(item => <button key={item.id} type="button" aria-pressed={item.id === mode.id} className={styles.modeChip} onClick={() => setSelected(item.id)}>
          <span aria-hidden="true">{item.emoji}</span>{item.label}
        </button>)}
      </div>
    </div>
    <blockquote key={mode.id} className={styles.quote} aria-live="polite">
      <p>“{mode.sample}”</p>
      <span><b>{mode.label}.</b> {mode.blurb}</span>
    </blockquote>
  </div>;
}
