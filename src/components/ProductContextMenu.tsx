'use client';

import { useId, useRef, useState } from 'react';
import type { AppProfile } from '@/lib/app-profile';
import { openAppMemory } from './AppMemoryDialog';
import { openAppProfiles } from './app-profile-store';
import styles from './ProductContextMenu.module.css';

export function ProductContextMenu({ profiles, selectedId, disabled, onSelect, onEdit }: {
  profiles: AppProfile[]; selectedId: string | null; disabled?: boolean;
  onSelect: (id: string | null) => void; onEdit: (id: string | null) => void;
}) {
  const profile = profiles.find(product => product.id === selectedId);
  const [expanded, setChoosing] = useState<boolean | null>(null);
  const choosing = expanded ?? !profile;
  const choicesId = useId(), toggle = useRef<HTMLButtonElement>(null);
  const name = profile?.name ?? (selectedId ? 'Removed product' : 'Choose a product');
  const icon = profile?.listings.find(listing => listing.icon)?.icon;
  function choose(id: string | null) { onSelect(id); setChoosing(false); toggle.current?.focus(); }
  return <div className={styles.menu}>
    <div className={styles.top}>
      <button type="button" ref={toggle} disabled={disabled} aria-label={'Switch product: ' + name} aria-expanded={choosing} aria-controls={choicesId} onClick={() => setChoosing(!choosing)} className={styles.switcher}>
        <span className={styles.mark} aria-hidden="true">{icon ?
          // eslint-disable-next-line @next/next/no-img-element -- the store listing supplies its own icon.
          <img src={icon} alt="" /> : profile ? profile.name.slice(0, 2).toUpperCase() : '+'}</span>
        <strong>{name}</strong><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </button>
      {profile && <button type="button" disabled={disabled} aria-label="Edit product" className={styles.edit} onClick={() => openAppProfiles({ id: profile.id, onSelect: onEdit })}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 13 9-9 3 3-9 9-4 1zM11 6l3 3" /></svg>Edit</button>}
    </div>
    {choosing && <div id={choicesId} className={styles.choices} onKeyDown={event => { if (event.key === 'Escape' && choosing) { event.stopPropagation(); setChoosing(false); toggle.current?.focus(); } }}>
      {profiles.map(product => <button type="button" key={product.id} disabled={disabled} aria-pressed={product.id === selectedId} onClick={() => choose(product.id)}>{product.name}{product.id === selectedId && <span>✓</span>}</button>)}
      {selectedId && <button type="button" disabled={disabled} onClick={() => choose(null)}>Use no product</button>}
      <button type="button" disabled={disabled} onClick={() => openAppProfiles({ quickSelect: true, onSelect: id => { onEdit(id); setChoosing(false); } })}>+ Add product</button>
    </div>}
    {profile && <button type="button" disabled={disabled} className={styles.log} onClick={() => openAppMemory(profile.id)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h13v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 4v16m3-10h5m-5 4h4" /></svg>
      <span><strong>Product log</strong><small>Decisions, tests and results</small></span>{!!profile.memories?.length && <small>{profile.memories.length}</small>}<span aria-hidden="true">›</span>
    </button>}
  </div>;
}
