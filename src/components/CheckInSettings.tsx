'use client';

import { useEffect, useState } from 'react';
import type { AppProfile } from '@/lib/app-profile';
import { browserTimeZone, devicePushEnabled, disableDevicePush, enableDevicePush, loadCheckins, pushSupport, saveCheckinSettings, setTestCheckin, type CheckinState } from '@/lib/checkins/client';
import { checkinMentors, followable } from '@/lib/checkins/schedule';
import { pushNote } from './CheckInOptIn';
import roster from '../../content/roster.json';

const hours = Array.from({ length: 24 }, (_, h) => h);
const hourLabel = (h: number) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });
const mentorName = (slug: string) => roster.find(person => person.slug === slug)?.name || slug;

/** Account-wide check-in channels, quiet hours and per-test switches for the selected product. */
export function CheckInSettings({ account, email, product }: { account: string | null; email?: string | null; product?: AppProfile }) {
  const [state, setState] = useState<CheckinState | null>(null), [device, setDevice] = useState(false);
  const [notice, setNotice] = useState(''), [busy, setBusy] = useState(false);
  const [support] = useState(() => pushSupport());
  useEffect(() => {
    if (!account) return;
    let active = true;
    loadCheckins(account, true).then(s => { if (active) setState(s); }).catch(e => { if (active) setNotice(e.message); });
    void devicePushEnabled().then(on => { if (active) setDevice(on); }).catch(() => {});
    return () => { active = false; };
  }, [account]);
  async function run(work: () => Promise<unknown>, done?: string) {
    if (!account) return;
    setBusy(true); setNotice('');
    try { await work(); setState(await loadCheckins(account, true)); if (done) setNotice(done); }
    catch (e) { setNotice((e as Error).message); }
    finally { setBusy(false); }
  }
  const tests = (product?.memories || []).filter(followable);
  const zone = browserTimeZone();
  return <details className="ws-sync-panel ws-utility" id="checkins" open={typeof location !== 'undefined' && location.hash === '#checkins' ? true : undefined}>
    <summary>Mentor check-ins</summary>
    <p>The mentors behind a test ask for an update halfway and on its review date, with one tap to record the result. They are AI personas, not the real founders.</p>
    {!account ? <p>Sign in to get check-ins by email or notification.</p> : !state ? <p role="status">{notice || 'Loading check-ins…'}</p> : <>
      <label className="ws-checkin-row">
        <input type="checkbox" disabled={busy || !state.emailAvailable || !state.emailVerified} checked={state.settings.emailEnabled}
          onChange={e => void run(() => saveCheckinSettings(account, { emailEnabled: e.target.checked }), e.target.checked ? 'Email check-ins on.' : 'Email check-ins off.')} />
        <span>Email{email ? ' · ' + email : ''}<small>{!state.emailAvailable ? 'Not available yet.' : !state.emailVerified ? 'Verify your account email first.' : 'Every email has a one-click unsubscribe.'}</small></span>
      </label>
      <p className="ws-checkin-email-link"><a href="#workspace-account" onClick={() => { const panel = document.getElementById('workspace-account') as HTMLDetailsElement | null; if (panel) panel.open = true; }}>Change the email address</a> in Account & sync.</p>
      <label className="ws-checkin-row">
        <input type="checkbox" disabled={busy || !state.pushKey || support !== 'supported'} checked={device && state.settings.pushEnabled}
          onChange={e => void run(async () => {
            if (e.target.checked) { await enableDevicePush(account, state.pushKey!); setDevice(true); }
            else { await disableDevicePush(account); setDevice(false); }
          }, e.target.checked ? 'Notifications on for this device.' : 'This device won’t get notifications.')} />
        <span>Notifications on this device<small>{!state.pushKey ? 'Not available yet.' : pushNote[support]}{state.devices ? ` · ${state.devices} device${state.devices === 1 ? '' : 's'} on your account` : ''}</small></span>
      </label>
      <div className="ws-checkin-quiet">
        <label>Quiet from<select disabled={busy} value={state.settings.quietStart} onChange={e => void run(() => saveCheckinSettings(account, { quietStart: Number(e.target.value) }))}>{hours.map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}</select></label>
        <label>until<select disabled={busy} value={state.settings.quietEnd} onChange={e => void run(() => saveCheckinSettings(account, { quietEnd: Number(e.target.value) }))}>{hours.map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}</select></label>
      </div>
      <p>Time zone: {state.settings.timeZone}{state.settings.timeZone !== zone && <> · <button type="button" className="ws-quiet" disabled={busy} onClick={() => void run(() => saveCheckinSettings(account, { timeZone: zone }), 'Time zone updated.')}>Use {zone}</button></>}</p>
      {product && <>
        <p className="ws-checkin-heading">Tests in {product.name} with a review date</p>
        {!tests.length && <p>Add a review date to a planned or running test to get check-ins.</p>}
        {tests.map(record => {
          const saved = state.tests.find(t => t.productId === product.id && t.testId === record.id);
          const on = { email: !!saved && !saved.optedOut && saved.email, push: !!saved && !saved.optedOut && saved.push };
          const mentors = saved?.mentors || checkinMentors(record);
          const toggle = (channel: 'email' | 'push', value: boolean) => void run(() => setTestCheckin(account, { productId: product.id, testId: record.id, mentors, ...on, [channel]: value }));
          return <div key={record.id} className="ws-checkin-test">
            <div><strong>{record.title}</strong><small>{mentors.map(mentorName).join(', ')} · review {record.reviewOn}</small></div>
            <label><input type="checkbox" disabled={busy || !state.emailVerified || !state.emailAvailable} checked={on.email} onChange={e => toggle('email', e.target.checked)} /> Email</label>
            <label><input type="checkbox" disabled={busy || !state.pushKey || (!device && !on.push)} checked={on.push} onChange={e => toggle('push', e.target.checked)} /> Notify</label>
          </div>;
        })}
      </>}
    </>}
    {notice && state && <p role="status">{notice}</p>}
  </details>;
}
