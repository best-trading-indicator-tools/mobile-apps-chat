'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { type AppMemory } from '@/lib/app-memory';
import { getAppProfiles } from './app-profile-store';
import { useAccount } from './AccountState';
import { CheckInOptIn, type CheckInChoice } from './CheckInOptIn';
import { setTestCheckin } from '@/lib/checkins/client';
import { checkinMentors } from '@/lib/checkins/schedule';
import roster from '../../content/roster.json';
import styles from './ExperimentEditor.module.css';

/** What happened to the optional mentor check-ins when the test was saved. */
export type CheckInSaveResult = { channels: ('email' | 'push')[] } | { error: string } | undefined;

const example = { change: 'Move the renewal price beside the trial button.', metric: 'Paid starts per paywall visitor' };

export function ExperimentEditor({ productId, initial, workspace, productPicker, team, onSaved }: {
  productId: string | null; initial?: Partial<AppMemory>; workspace?: boolean; productPicker?: ReactNode;
  /** Mentors of the chat where the test was tracked; the reply's author leads the check-ins. */
  team?: string[];
  onSaved: (record: AppMemory, productId: string, checkIns?: CheckInSaveResult) => void;
}) {
  const account = useAccount().user;
  const [checkIns, setCheckIns] = useState<CheckInChoice>({ email: false, push: false });
  const mentorSlugs = checkinMentors({ mentorSlug: initial?.mentorSlug, replyOrigin: initial?.replyOrigin }, team);
  const mentorName = roster.find(person => person.slug === mentorSlugs[0])?.name || 'Your mentor';
  const id = useId(), changeInput = useRef<HTMLTextAreaElement>(null);
  const [library] = useState(getAppProfiles);
  const [change, setChange] = useState(initial?.detail || initial?.title || ''), [metric, setMetric] = useState(initial?.metric || '');
  const [baseline, setBaseline] = useState(''), [reviewOn, setReviewOn] = useState(''), [error, setError] = useState('');
  const [remind,setRemind] = useState(false);
  const [saving, setSaving] = useState(false);
  const recordId = useRef<string | null>(null);
  const blankDraft = !change.trim() && !metric.trim();
  const exampleApplied = change === example.change && metric === example.metric;

  function useExample() {
    setChange(example.change);
    setMetric(example.metric);
    changeInput.current?.focus();
  }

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
          metric: metric.trim(), baseline: baseline.trim(), reviewOn, remind: !!reviewOn && remind,
        };
        library.updateMemories(productId, records => [...records.filter(m => m.id !== record.id), record]);
        return record;
      };
      const record = navigator.locks ? await navigator.locks.request('sauce-experiment-' + productId, persist) : persist();
      let followUp: CheckInSaveResult;
      const channels = (['email', 'push'] as const).filter(channel => checkIns[channel]);
      // The test is already saved locally; a failed opt-in is reported without losing it.
      if (account && reviewOn && channels.length) {
        try { await setTestCheckin(account.id, { productId, testId: record.id, mentors: mentorSlugs, email: checkIns.email, push: checkIns.push }); followUp = { channels: [...channels] }; }
        catch (e) { followUp = { error: (e as Error).message }; }
      }
      onSaved(record, productId, followUp);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save your test. Your draft is still here.'); }
    finally { setSaving(false); }
  }
  return <div className={workspace ? styles.workspace : styles.sheet}>
    <form className={styles.form} onSubmit={event => { event.preventDefault(); void save(); }}>
      {productPicker}
      {workspace ? <div className={styles.changeHeading}>
        <label htmlFor={id+'-change'}>What will you change?</label>
        {blankDraft && <button className={styles.useExample} type="button" onClick={useExample}>
          Use paywall example <span aria-hidden="true">↙</span>
        </button>}
        <span className={styles.exampleStatus} role="status">{exampleApplied ? 'Example added' : ''}</span>
      </div> : <label htmlFor={id+'-change'}>What will you change?</label>}
      <textarea id={id+'-change'} ref={changeInput} required maxLength={1200} rows={2} value={change} onChange={e=>setChange(e.target.value)} placeholder={workspace ? "e.g. Let users try the app before signing up" : "e.g. Move the renewal price beside the trial button"} />
      <label htmlFor={id+'-metric'}>How will you measure it?</label>
      <input id={id+'-metric'} maxLength={300} value={metric} onChange={e=>setMetric(e.target.value)} placeholder={workspace ? "e.g. First sessions completed per new user" : "e.g. Paid starts per paywall visitor"} />
      <details className={styles.extra}><summary>Add a baseline or review date</summary>
        <label>Current baseline<input maxLength={300} value={baseline} onChange={e=>setBaseline(e.target.value)} /></label>
        <label>Review date<input type="date" value={reviewOn} onChange={e=>setReviewOn(e.target.value)} /></label>
        <label className={styles.inlineCheck}><input type="checkbox" disabled={!reviewOn} checked={remind && !!reviewOn} onChange={e=>setRemind(e.target.checked)}/> Remind me in Workspace on the review date</label>
        {remind && reviewOn && <p>See it in Workspace. Connect your calendar there for a reminder while you’re away.</p>}
        <CheckInOptIn account={account?.id ?? null} accountEmail={account?.email} reviewOn={reviewOn} mentorName={mentorName} value={checkIns} onChange={setCheckIns} />
      </details>
      {initial?.sourceReply && <details className={styles.extra}><summary>Original recommendation</summary><p>{initial.sourceReply}</p></details>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}><button className={styles.save} disabled={!productId || !change.trim() || saving}>{saving ? 'Saving…' : 'Save test'}</button>
        {workspace && <a href="/start">Ask a mentor ↗</a>}
      </div>
    </form>
  </div>;
}
