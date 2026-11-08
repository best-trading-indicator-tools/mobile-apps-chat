'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { AppMemory } from '@/lib/app-memory';
import { ExperimentEditor } from './ExperimentEditor';
import { openAppProfiles, useAppProfiles } from './app-profile-store';
import { trapDialogFocus } from './dialog-focus';
import styles from './SaveReplyTestDialog.module.css';

export function SaveReplyTestDialog({ initial, contextId, mentor, onClose }: {
  initial: Partial<AppMemory>; contextId?: string; mentor: string; onClose: () => void;
}) {
  const { profiles, defaultId } = useAppProfiles(), dialog = useRef<HTMLDialogElement>(null);
  const [productId, setProductId] = useState<string | null>(() => profiles.find(p=>p.id===contextId)?.id || defaultId || (profiles.length===1 ? profiles[0].id : null));
  const [choosing, setChoosing] = useState(false);
  const [saved, setSaved] = useState<{ id:string; productId:string; title:string } | null>(null);
  const product = profiles.find(p=>p.id===productId);
  useEffect(()=>{ const el=dialog.current; el?.showModal(); return ()=>el?.close(); },[]);
  const picker=<div className={styles.picker}>
    <span>Product</span><button type="button" aria-expanded={choosing} onClick={()=>setChoosing(!choosing)}>{product?.name || 'Choose a product'} <span aria-hidden="true">⌄</span></button>
    {(choosing || !product) && <div className={styles.choices}>{profiles.map(p=><button key={p.id} type="button" aria-pressed={p.id===productId} onClick={()=>{setProductId(p.id);setChoosing(false);}}>{p.name}</button>)}
      <button type="button" onClick={()=>openAppProfiles({quickSelect:true,onSelect:id=>{if(id){setProductId(id);setChoosing(false);}}})}>+ Add product</button>
    </div>}
  </div>;
  return <dialog ref={dialog} aria-label={saved?'Test saved':'Save this test'} className={styles.dialog} onKeyDown={trapDialogFocus} onCancel={e=>{e.preventDefault();onClose();}}>
    <header><div><h2>{saved?'Test saved':'Save this test'}</h2><p>From {mentor}’s reply</p></div><button type="button" aria-label="Close test" onClick={onClose}>×</button></header>
    {saved ? <div className={styles.success}><strong>{saved.title}</strong><Link href={'/workspace?product='+encodeURIComponent(saved.productId)+'&test='+encodeURIComponent(saved.id)}>Open in Workspace →</Link></div> :
      <ExperimentEditor productId={product?.id ?? null} initial={initial} productPicker={picker} onSaved={(record,id)=>setSaved({id:record.id,productId:id,title:record.title})}/>}
  </dialog>;
}
