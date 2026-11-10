'use client';

import { useEffect, useState } from 'react';
import { browserTimeZone, enableDevicePush, loadCheckins, pushSupport, type CheckinState, type PushSupport } from '@/lib/checkins/client';
import { midpointDate } from '@/lib/checkins/schedule';
import styles from './CheckInOptIn.module.css';

export type CheckInChoice = { email: boolean; push: boolean };
const shortDate = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const hour = (h: number) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });
const maskEmail = (email: string) => email.replace(/^(.)[^@]*(@.*)$/, '$1•••$2');
export const pushNote: Record<PushSupport, string> = {
  supported: 'Answer from the notification in one tap.',
  'ios-home-screen': 'On iPhone and iPad, notifications only work from the Home Screen. Use email for now.',
  denied: 'Notifications are blocked for this site in your browser settings.',
  unsupported: 'This browser can’t receive notifications.',
};

/** Opt-in for mentor follow-ups on one test. Nothing is sent until the user picks a channel and saves. */
export function CheckInOptIn({ account, accountEmail, reviewOn, mentorName, value, onChange }: {
  account: string | null; accountEmail?: string | null; reviewOn: string; mentorName: string;
  value: CheckInChoice; onChange: (value: CheckInChoice) => void;
}) {
  const [state, setState] = useState<CheckinState | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [support] = useState<PushSupport>(() => pushSupport());
  useEffect(() => {
    if (!account) return;
    let active = true;
    loadCheckins(account).then(s => { if (active) setState(s); }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [account]);
  const zone = state?.settings.timeZone && state.settings.timeZone !== 'UTC' ? state.settings.timeZone : browserTimeZone();
  const midpoint = reviewOn ? midpointDate({ confirmedAt: new Date().toISOString(), reviewOn }, zone) : undefined;
  const quiet = state?.settings ?? { quietStart: 21, quietEnd: 9 };
  const emailReady = !!account && !!state?.emailVerified && state.emailAvailable;
  const pushReady = !!account && !!state?.pushKey && support === 'supported';
  async function togglePush(checked: boolean) {
    if (!checked) { onChange({ ...value, push: false }); return; }
    if (!account || !state?.pushKey) return;
    setBusy(true); setError('');
    try { await enableDevicePush(account, state.pushKey); onChange({ ...value, push: true }); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <fieldset className={styles.box} disabled={!reviewOn}>
    <legend>Mentor check-ins</legend>
    <p className={styles.schedule}>{reviewOn
      ? <>{mentorName}’s AI mentor asks how it’s going {midpoint ? <><strong>{shortDate(midpoint)}</strong> (halfway) and </> : 'on '}<strong>{shortDate(reviewOn)}</strong>{midpoint ? ' (review date)' : ', your review date'}.</>
      : 'Pick a review date to get check-ins.'}</p>
    {!account ? <p className={styles.note}><a href="/workspace?signin=1" target="_blank" rel="noopener">Sign in</a> to get check-ins by email or notification. You can still save the test now.</p> : <>
      <label className={styles.option}>
        <input type="checkbox" checked={value.email && emailReady} disabled={!emailReady} onChange={e => onChange({ ...value, email: e.target.checked })} />
        <span>Email me<small>{!state ? 'Checking your account…' : !state.emailAvailable ? 'Email check-ins aren’t available yet.' : !state.emailVerified ? 'Verify your account email first.' : accountEmail ? maskEmail(accountEmail) : 'Your account email'}</small></span>
      </label>
      <label className={styles.option}>
        <input type="checkbox" checked={value.push && pushReady} disabled={!pushReady || busy} onChange={e => void togglePush(e.target.checked)} />
        <span>Notify this device<small>{busy ? 'Waiting for your browser…' : state && !state.pushKey ? 'Notifications aren’t available yet.' : pushNote[support]}</small></span>
      </label>
    </>}
    <p className={styles.note}>Only between {hour(quiet.quietEnd)} and {hour(quiet.quietStart)} your time · stop anytime from the message or Workspace · AI persona, not the real founder.</p>
    {error && <p role="alert" className={styles.error}>{error}</p>}
  </fieldset>;
}
