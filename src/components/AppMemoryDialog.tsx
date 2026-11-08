'use client';
import { useEffect, useRef, useState } from 'react';
import { cleanAppMemories, MAX_APP_MEMORIES, type AppMemory } from '@/lib/app-memory';
import { getAppProfiles, useAppProfiles } from './app-profile-store';
import Link from 'next/link';
import { useAccount } from './AccountState';
import { trapDialogFocus } from './dialog-focus';

export function openAppMemory(id: string, draft?: Partial<AppMemory>, recordId?: string, addResult = false) { window.dispatchEvent(new CustomEvent('sauce:open-memory', { detail: { id, draft, recordId, addResult } })); }
const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-sm outline-none focus:border-sauce';
const button = 'rounded-xl border border-line px-3 py-2 text-sm text-muted hover:bg-panel-strong hover:text-text disabled:opacity-40';
export function AppMemoryDialog() {
  const apps = useAppProfiles();
  const account = useAccount();
  const [appId, setAppId] = useState<string | null>(null);
  const profile = apps.profiles.find(p => p.id === appId);
  const [draft, setDraft] = useState<AppMemory | null>(null);
  const [addingResult, setAddingResult] = useState(false);
  const [editingVersion, setEditingVersion] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [removed, setRemoved] = useState<AppMemory | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const show = (event: Event) => {
      const data = (event as CustomEvent<{id:string;draft?:Partial<AppMemory>;recordId?:string;addResult?:boolean}>).detail; setAppId(data.id);
      setAddingResult(Boolean(data.addResult));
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
  return <dialog ref={dialog} aria-labelledby="memory-title" onCancel={e => { e.preventDefault(); setAppId(null); }} onKeyDown={trapDialogFocus}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-line-strong bg-[#111114] p-5 text-text shadow-2xl backdrop:bg-bg sm:p-7">
    <div className="flex items-start justify-between gap-3"><div><p className="eyebrow text-sauce">{profile?.name || 'Product unavailable'}</p><h2 id="memory-title" className="mt-2 text-2xl font-semibold">{addingResult && draft ? "Add a result" : "Product memory"}</h2><p className="mt-2 text-sm leading-relaxed text-muted">Keep track of decisions, tests and what actually happened. You review every record before it is saved.</p></div><button aria-label="Close product memory" onClick={() => setAppId(null)} className="px-2 text-xl text-muted">×</button></div>
    {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
    {notice && <p role="status" className="mt-4 text-sm text-emerald-200">{notice}</p>}
    {!profile ? <p className="mt-5 text-sm text-muted">This product profile is no longer available.</p> : draft ? <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); save(); }}>
      <p className="text-xs font-medium uppercase tracking-widest text-sauce">{editingVersion ? 'Edit' : 'New'} {draft.kind}</p>
      <label className="block text-sm">Title<input autoFocus required className={field} value={draft.title} maxLength={120} onChange={e => update({ title: e.target.value })} placeholder="e.g. Keep the annual plan as the default" /></label>
      <label className="block text-sm">{draft.kind === 'decision' ? 'What did you decide, and why?' : 'What did you try or plan to try?'}<textarea className={field} rows={3} value={draft.detail} maxLength={1200} onChange={e => update({ detail: e.target.value })} placeholder="Include the audience, version and reasoning. Plans are not completed work." /></label>
      {draft.kind === 'experiment' && <label className="block text-sm">Test status<select className={field} value={draft.status} onChange={e => update({ status: e.target.value as AppMemory['status'] })}>{['planned', 'running', 'completed', 'stopped'].map(status => <option key={status} value={status}>{status}</option>)}</select></label>}
      {(draft.kind === 'result' || (draft.kind === 'experiment' && ['completed', 'stopped'].includes(draft.status))) && <label className="block text-sm">Observed outcome<textarea required={draft.kind === 'result' || draft.kind === 'experiment'} className={field} rows={3} value={draft.outcome} maxLength={1200} onChange={e => update({ outcome: e.target.value })} placeholder="What happened? Include the metric, sample and uncertainty. No clear result is valid." /></label>}
      <label className="block text-sm">Date of decision or observation <span className="text-dim">(optional)</span><input type="date" className={field} value={draft.observedOn} onChange={e => update({ observedOn: e.target.value })} /></label>
      <label className="block text-sm">Evidence and limits <span className="text-dim">(optional)</span><textarea className={field} rows={2} value={draft.evidence} maxLength={600} onChange={e => update({ evidence: e.target.value })} placeholder="e.g. Dashboard, Oct 1–14, 620 installs; traffic mix also changed." /></label>
      {draft.kind === 'experiment' && <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm">Metric to watch<input className={field} value={draft.metric || ''} maxLength={300} onChange={e => update({metric:e.target.value})} placeholder="e.g. Paid conversion, same traffic cohort" /></label><label className="block text-sm">Current baseline (if known)<input className={field} value={draft.baseline || ''} maxLength={300} onChange={e => update({baseline:e.target.value})} placeholder="Include the period and sample" /></label><label className="block text-sm">Review date (optional)<input type="date" className={field} value={draft.reviewOn || ''} onChange={e => update({reviewOn:e.target.value})} /><span className="mt-1 block text-xs text-dim">A check-in, not a guaranteed result date.</span></label></div>}
      {draft.sourceReply && <details className="rounded-xl border border-line p-3 text-sm"><summary>Original mentor suggestion</summary><p className="mt-3 whitespace-pre-wrap text-muted">{draft.sourceReply}</p></details>}
      <p className="text-xs leading-relaxed text-dim">Save only what you confirm. AI recommendations do not become actions or results automatically.</p>
      <div className="flex gap-3"><button type="submit" className="rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg">Confirm & save</button><button type="button" className={button} onClick={() => { setDraft(null); setError(''); }}>Cancel</button></div>
    </form> : <>
      <div className="mt-5 flex flex-wrap gap-2">{(['decision', 'experiment', 'result'] as const).map(kind => <button key={kind} disabled={(profile.memories?.length || 0) >= MAX_APP_MEMORIES} className={button} onClick={() => start(kind)}>+ {kind === 'experiment' ? 'Test' : kind === 'result' ? 'Result' : 'Decision'}</button>)}</div>
      <div className="mt-5 space-y-3">{[...(profile.memories || [])].sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt)).map(record => <article key={record.id} className="rounded-2xl border border-line p-4 bg-panel">
        <p className="text-xs text-sauce">{record.kind}{record.kind === 'experiment' ? ` · ${record.status}` : ''}{record.observedOn ? ` · ${record.observedOn}` : ''}</p><h3 className="mt-1 font-medium">{record.title}</h3>
        {record.detail && <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{record.detail}</p>}{record.outcome && <p className="mt-2 whitespace-pre-wrap text-sm"><span className="text-emerald-200">Reported outcome: </span>{record.outcome}</p>}
        {record.evidence && <p className="mt-2 whitespace-pre-wrap text-xs text-dim">Evidence: {record.evidence}</p>}
        <div className="mt-3 flex gap-4 text-xs"><button className="text-muted" aria-label={`Edit ${record.title}`} onClick={() => { setDraft(record); setEditingVersion(record.confirmedAt); setError(''); setNotice(''); }}>Edit</button><button className="text-dim hover:text-red-300" aria-label={`Remove ${record.title}`} onClick={() => { try { persist(records => records.filter(m => m.id !== record.id)); setRemoved(record); setNotice(''); } catch (e) { setError((e as Error).message); } }}>Remove</button></div>
      </article>)}</div>
      {!profile.memories?.length && <p className="mt-6 rounded-2xl border border-dashed border-line p-5 text-sm leading-relaxed text-muted bg-panel">Nothing saved yet. Start with a decision you made, a test you are running, or a result you want your mentors to remember.</p>}
      <p className="mt-3 text-xs text-dim">{profile.memories?.length || 0} / {MAX_APP_MEMORIES} records</p>
    </>}
    {removed && <p role="status" className="mt-4 text-sm text-muted">Record removed. <button className="text-sauce underline" onClick={() => { try { persist(records => records.some(m => m.id === removed.id) ? records : [...records, removed]); setRemoved(null); } catch (e) { setError((e as Error).message); } }}>Undo</button></p>}
    <p className="mt-5 text-sm text-muted">{account.user ? account.sync : 'Saved on this device.'} <Link className="text-sauce underline" href="/workspace" onClick={() => setAppId(null)}>{account.user ? 'Open my workspace' : 'Sign in to save across devices'}</Link></p>
    <p className="mt-6 text-xs leading-relaxed text-dim">Available on this device and shared with all mentors when this product is selected. Existing messages keep their original context. These are your reports, not independently verified results.</p>
  </dialog>;
}
