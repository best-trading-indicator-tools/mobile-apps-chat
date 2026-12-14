'use client';
import { useEffect, useRef, useState } from 'react';
import { cleanAppMemories, MAX_APP_MEMORIES, type AppMemory } from '@/lib/app-memory';
import { getAppProfiles, useAppProfiles } from './app-profile-store';
import Link from '@/components/Link';
import styles from './ProductLog.module.css';
import { useAccount } from './AccountState';
import { trapDialogFocus } from './dialog-focus';

export function openAppMemory(id: string, draft?: Partial<AppMemory>, recordId?: string, addResult = false) { window.dispatchEvent(new CustomEvent('sauce:open-memory', { detail: { id, draft, recordId, addResult } })); }
const field = styles.field;
const entries = [
  { kind: 'decision', name: 'Decision', action: 'Record a decision', detail: 'What you chose and why.' },
  { kind: 'experiment', name: 'Test', action: 'Plan a test', detail: 'One change and a metric to watch.' },
  { kind: 'result', name: 'Result', action: 'Log a result', detail: 'What happened and what you learned.' },
] as const;
function EntryIcon({ kind }: { kind: AppMemory['kind'] }) {
  const paths = { decision: 'm5 12 4 4L19 6', experiment: 'M9 3h6m-5 0v6l-6 10a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V3M7 15h10', result: 'M4 19h16M7 16v-4m5 4V8m5 8V4' };
  return <svg className={styles.entryIcon} viewBox="0 0 24 24" aria-hidden="true"><path d={paths[kind]} /></svg>;
}
const button = 'rounded-xl border border-line px-3 py-2 text-sm text-muted hover:bg-panel-strong hover:text-text disabled:opacity-40';
export function AppMemoryDialog() {
  const apps = useAppProfiles();
  const account = useAccount();
  const [appId, setAppId] = useState<string | null>(null);
  const profile = apps.profiles.find(p => p.id === appId);
  const [draft, setDraft] = useState<AppMemory | null>(null);
  const [addingResult, setAddingResult] = useState(false);
  const [chooseKind, setChooseKind] = useState(false);
  const [editingVersion, setEditingVersion] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [removed, setRemoved] = useState<AppMemory | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const show = (event: Event) => {
      const data = (event as CustomEvent<{id:string;draft?:Partial<AppMemory>;recordId?:string;addResult?:boolean}>).detail; setAppId(data.id);
      setAddingResult(Boolean(data.addResult)); setChooseKind(false);
      const existing = getAppProfiles().getSnapshot().profiles.find(p=>p.id===data.id)?.memories?.find(m=>m.id===data.recordId);
      setDraft((data.addResult && existing?.kind === 'experiment' ? { ...existing, status: 'completed' as const } : existing) || (data.draft ? { id: crypto.randomUUID(), kind: 'experiment', title: '', detail: '', status: 'planned', outcome: '', evidence: '', observedOn: '', confirmedAt: '', ...data.draft } : null));
      setEditingVersion(existing?.confirmedAt || null); setError(''); setNotice(''); setRemoved(null);
    };
    window.addEventListener('sauce:open-memory', show);
    return () => window.removeEventListener('sauce:open-memory', show);
  }, []);
  useEffect(() => {
    if (!appId) return;
    const el = dialog.current; const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; el?.showModal();
    return () => { el?.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, [appId]);
  function update(changes: Partial<AppMemory>) { setDraft(current => current ? { ...current, ...changes } : current); }
  function start(kind: AppMemory['kind']) {
    setChooseKind(false); setAddingResult(false);
    setDraft({ id: crypto.randomUUID(), kind, title: '', detail: '', status: 'planned', outcome: '', evidence: '', observedOn: '', confirmedAt: '' });
    setEditingVersion(null); setError(''); setNotice('');
  }
  function persist(change: (records: AppMemory[]) => AppMemory[]) {
    if (!appId) throw new Error('Select a product before saving.');
    getAppProfiles().updateMemories(appId, change);
  }
  function save() {
    if (!draft) return;
    try {
      const [record] = cleanAppMemories([{ ...draft, confirmedAt: new Date().toISOString() }]);
      persist(records => {
        const existing = records.find(m => m.id === record.id);
        if (editingVersion && existing?.confirmedAt !== editingVersion) throw new Error('This record changed in another tab. Cancel and reopen it to review the latest version.');
        return [...records.filter(m => m.id !== record.id), record];
      });
      setAddingResult(false); setDraft(null); setError(''); setNotice('Saved. This product’s mentors will receive it on your next message.');
    } catch (e) { setError((e as Error).message); }
  }
  if (!appId) return null;
  const records = [...(profile?.memories || [])].sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt));
  const atLimit = records.length >= MAX_APP_MEMORIES;
  const entry = entries.find(item => item.kind === draft?.kind);
  const title = !draft ? 'Product log' : addingResult ? 'Add a result' : editingVersion ? 'Edit ' + entry?.name.toLowerCase() : entry?.action;
  const choices = <div className={styles.entryChoices}>{entries.map(item =>
    <button type="button" key={item.kind} disabled={atLimit} onClick={() => start(item.kind)}>
      <EntryIcon kind={item.kind} /><span><strong>{item.action}</strong><small>{item.detail}</small></span><span aria-hidden="true">›</span>
    </button>)}</div>;
  return <dialog ref={dialog} aria-labelledby="memory-title" onCancel={e => { e.preventDefault(); setAppId(null); }} onKeyDown={trapDialogFocus}
    className={styles.dialog}>
    <header className={styles.header}><div><p>{profile?.name || 'Product unavailable'}</p><h2 id="memory-title">{title}</h2></div>
      <button type="button" aria-label="Close product log" onClick={() => setAppId(null)}>×</button></header>
    {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
    {notice && <p role="status" className="mt-4 text-sm text-emerald-200">{notice}</p>}
    {!profile ? <p className="mt-5 text-sm text-muted">This product profile is no longer available.</p> : draft ? <form className={styles.form} onSubmit={e => { e.preventDefault(); save(); }}>
      <label className="block text-sm">Title<input autoFocus required className={field} value={draft.title} maxLength={120} onChange={e => update({ title: e.target.value })} placeholder="e.g. Keep the annual plan as the default" /></label>
      <label className="block text-sm">{draft.kind === 'decision' ? 'What did you decide, and why?' : draft.kind === 'result' ? 'What did you measure?' : 'What will you change?'}<textarea className={field} rows={3} value={draft.detail} maxLength={1200} onChange={e => update({ detail: e.target.value })} placeholder="Include the audience, version and reasoning. Plans are not completed work." /></label>
      {draft.kind === 'experiment' && <fieldset className={styles.status}><legend>Test status</legend>
        {(['planned', 'running', 'completed', 'stopped'] as const).map(status => <label key={status}><input type="radio" name="log-test-status" checked={draft.status === status} onChange={() => update({ status })} />{status}</label>)}
      </fieldset>}
      {(draft.kind === 'result' || (draft.kind === 'experiment' && ['completed', 'stopped'].includes(draft.status))) && <label className="block text-sm">Observed outcome<textarea required={draft.kind === 'result' || draft.kind === 'experiment'} className={field} rows={3} value={draft.outcome} maxLength={1200} onChange={e => update({ outcome: e.target.value })} placeholder="What happened? Include the metric, sample and uncertainty. No clear result is valid." /></label>}
      {draft.kind === 'experiment' && <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm">Metric to watch<input className={field} value={draft.metric || ''} maxLength={300} onChange={e => update({metric:e.target.value})} placeholder="e.g. Paid conversion, same traffic cohort" /></label><label className="block text-sm">Current baseline (if known)<input className={field} value={draft.baseline || ''} maxLength={300} onChange={e => update({baseline:e.target.value})} placeholder="Include the period and sample" /></label><label className="block text-sm">Review date (optional)<input type="date" className={field} value={draft.reviewOn || ''} onChange={e => update({reviewOn:e.target.value})} /><span className="mt-1 block text-xs text-dim">Review this test on that date.</span></label><label><input type="checkbox" disabled={!draft.reviewOn} checked={!!draft.remind && !!draft.reviewOn} onChange={e=>update({remind:e.target.checked})}/> Remind me on the review date</label></div>}
      <details className={styles.optional}><summary>Dates and evidence</summary>
      <label className="block text-sm">Date of decision or observation <span className="text-dim">(optional)</span><input type="date" className={field} value={draft.observedOn} onChange={e => update({ observedOn: e.target.value })} /></label>
      <label className="block text-sm">Evidence and limits <span className="text-dim">(optional)</span><textarea className={field} rows={2} value={draft.evidence} maxLength={600} onChange={e => update({ evidence: e.target.value })} placeholder="e.g. Dashboard, Oct 1–14, 620 installs; traffic mix also changed." /></label>
      </details>
      {draft.sourceReply && <details className="rounded-xl border border-line p-3 text-sm"><summary>Original mentor suggestion</summary><p className="mt-3 whitespace-pre-wrap text-muted">{draft.sourceReply}</p></details>}

      <div className={styles.actions}><button type="submit">Confirm & save</button><button type="button" className={button} onClick={() => { setDraft(null); setError(''); }}>Cancel</button></div>
    </form> : <>
      {records.length === 0 ? <section className={styles.first}><h3>Add your first entry</h3>{choices}</section> : <section className={styles.history}>
        <div className={styles.tools}><span>{records.length} {records.length === 1 ? 'entry' : 'entries'}</span>
          <button type="button" disabled={atLimit} aria-expanded={chooseKind} onClick={() => setChooseKind(!chooseKind)}>+ New entry</button></div>
        {chooseKind && choices}
        {atLimit && <p className={styles.limit}>You’ve reached the {MAX_APP_MEMORIES}-entry limit. Remove an entry to add another.</p>}
        {records.map(record => <details key={record.id} className={styles.record}>
          <summary><EntryIcon kind={record.kind} /><span><small>{entries.find(item => item.kind === record.kind)?.name}{record.kind === 'experiment' ? ' · ' + record.status : ''}{record.observedOn ? ' · ' + record.observedOn : ''}</small><strong>{record.title}</strong></span><span className={styles.chevron} aria-hidden="true">›</span></summary>
          <div className={styles.recordBody}>
            {record.detail && <p>{record.detail}</p>}{record.outcome && <p><b>Reported outcome</b>{record.outcome}</p>}
            {record.metric && <p><b>Metric</b>{record.metric}</p>}{record.baseline && <p><b>Baseline</b>{record.baseline}</p>}
            {record.reviewOn && <p><b>Review date</b>{record.reviewOn}</p>}{record.evidence && <p><b>Evidence</b>{record.evidence}</p>}
            <div><button type="button" aria-label={'Edit ' + record.title} onClick={() => { setDraft(record); setEditingVersion(record.confirmedAt); setAddingResult(false); setError(''); setNotice(''); }}>Edit</button>
              <button type="button" aria-label={'Remove ' + record.title} onClick={() => { try { persist(latest => latest.filter(item => item.id !== record.id)); setRemoved(record); setNotice(''); } catch (e) { setError((e as Error).message); } }}>Remove</button></div>
          </div>
        </details>)}
      </section>}
    </>}
    {removed && <p role="status" className="mt-4 text-sm text-muted">Record removed. <button className="text-sauce underline" onClick={() => { try { persist(records => records.some(m => m.id === removed.id) ? records : [...records, removed]); setRemoved(null); } catch (e) { setError((e as Error).message); } }}>Undo</button></p>}
    <footer className={styles.foot}><div><span>{account.user ? account.sync : 'Saved on this device'}</span>
      <Link href={account.user ? '/workspace' : '/workspace?signin=1#workspace-account'} onClick={() => setAppId(null)}>{account.user ? 'Open workspace' : 'Sign in to sync'} <span aria-hidden="true">↗</span></Link></div>
      <details><summary>How mentors use this log</summary><p>Your entries are shared with mentors when this product is selected. Earlier messages keep their original context. Results are recorded as your observations.</p></details>
    </footer>
  </dialog>;
}
