'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { type AppMemory } from '@/lib/app-memory';
import { getAppProfiles } from './app-profile-store';
import styles from './ExperimentEditor.module.css';

const example = { change: 'Move the renewal price beside the trial button.', metric: 'Paid starts per paywall visitor' };

export function ExperimentEditor({ productId, initial, workspace, productPicker, onSaved }: {
  productId: string | null; initial?: Partial<AppMemory>; workspace?: boolean; productPicker?: ReactNode;
  onSaved: (record: AppMemory, productId: string) => void;
}) {
  const id = useId(), changeInput = useRef<HTMLTextAreaElement>(null);
  const [library] = useState(getAppProfiles);
  const [change, setChange] = useState(initial?.detail || initial?.title || ''), [metric, setMetric] = useState(initial?.metric || '');
  const [baseline, setBaseline] = useState(''), [reviewOn, setReviewOn] = useState(''), [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const recordId = useRef<string | null>(null);
  async function save() {
    if (saving || !productId || !change.trim()) return;
    setSaving(true); setError('');
    try {
      const persist = () => {
        if (library !== getAppProfiles()) throw new Error('Your workspace changed. Reopen this test in the correct workspace.');
        recordId.current ??= crypto.randomUUID();
        const record: AppMemory = {
          kind: 'experiment', status: 'planned', outcome: '', evidence: '', observedOn: '', ...initial,
          id: recordId.current, confirmedAt: new Date().toISOString(), title: change.trim().slice(0,120), detail: change.trim(),
          metric: metric.trim(), baseline: baseline.trim(), reviewOn,
        };
        library.updateMemories(productId, records => [...records.filter(m => m.id !== record.id), record]);
        return record;
      };
      const record = navigator.locks ? await navigator.locks.request('sauce-experiment-' + productId, persist) : persist();
      onSaved(record, productId);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save your test. Your draft is still here.'); }
    finally { setSaving(false); }
  }
  return <div className={workspace ? styles.workspace : styles.sheet}>
    <form className={styles.form} onSubmit={event => { event.preventDefault(); void save(); }}>
      {productPicker}
      <label htmlFor={id+'-change'}>What will you change?</label>
      <textarea id={id+'-change'} ref={changeInput} required maxLength={1200} rows={2} value={change} onChange={e=>setChange(e.target.value)} placeholder="e.g. Move the renewal price beside the trial button" />
      <label htmlFor={id+'-metric'}>How will you measure it?</label>
      <input id={id+'-metric'} maxLength={300} value={metric} onChange={e=>setMetric(e.target.value)} placeholder="e.g. Paid starts per paywall visitor" />
      <details className={styles.extra}><summary>Add a baseline or review date</summary>
        <label>Current baseline<input maxLength={300} value={baseline} onChange={e=>setBaseline(e.target.value)} /></label>
        <label>Review date<input type="date" value={reviewOn} onChange={e=>setReviewOn(e.target.value)} /></label>
      </details>
      {initial?.sourceReply && <details className={styles.extra}><summary>Original recommendation</summary><p>{initial.sourceReply}</p></details>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}><button className={styles.save} disabled={!productId || !change.trim() || saving}>{saving ? 'Saving…' : 'Save test'}</button>
        {workspace && <a href="/start">Ask a mentor ↗</a>}
      </div>
    </form>
    {workspace && <aside className={styles.example} aria-label="Example test">
      <small>EXAMPLE TEST</small><h3>Make the trial charge easier to see.</h3>
      <div className={styles.sample} aria-hidden="true"><b>Start free trial</b><span>Then $59.99 per year</span></div>
      <small>MEASURE</small><p>{example.metric}</p>
      <button type="button" onClick={()=>{ setChange(example.change);setMetric(example.metric);changeInput.current?.focus(); }}>Use this example <span aria-hidden="true">→</span></button>
    </aside>}
  </div>;
}
