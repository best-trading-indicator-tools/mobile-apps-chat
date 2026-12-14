'use client';

import Link from '@/components/Link';
import { useEffect, useState } from 'react';
import { SauceLogo } from '@/components/SauceLogo';

type Answer = 'improved' | 'no_change' | 'running';
type View = {
  mentors: { slug: string; name: string; label: string }[];
  stopped: boolean;
  product: string;
  test: { title: string; metric: string; baseline: string; reviewOn: string; status: string; outcome: string; observedOn: string } | null;
  links: { test: string; chat: string; call: string; reply: string | null; settings: string };
};
const answers: { id: Answer; label: string; hint: string }[] = [
  { id: 'improved', label: 'It moved the metric', hint: 'Marks the test completed' },
  { id: 'no_change', label: 'No change', hint: 'Marks the test completed' },
  { id: 'running', label: 'Too early to tell', hint: 'Keeps it running' },
];
const recordedText: Record<Answer, string> = {
  improved: 'Recorded: the metric moved.',
  no_change: 'Recorded: no change on the metric.',
  running: 'Recorded: still running.',
};
const button = 'flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[15px] font-semibold transition disabled:opacity-50';
const secondary = 'inline-flex min-h-11 items-center rounded-full border border-[#3f3f46] bg-[#18181b] px-4 text-sm font-medium text-[#f4f4f5] hover:border-sauce';

async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data as T;
}

/** Reads the token from the URL fragment, so it never reaches server logs, then clears it from the address bar. */
export function CheckInResponse() {
  const [hash, setHash] = useState<URLSearchParams | null>(null);
  const token = hash?.get('t') || '', unsubscribe = hash?.get('u') || '', askStop = hash?.get('stop') === '1';
  const [view, setView] = useState<View | null>(null), [error, setError] = useState('');
  const [busy, setBusy] = useState(false), [note, setNote] = useState('');
  const [done, setDone] = useState('');
  const [unsubscribed, setUnsubscribed] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    if (location.hash) history.replaceState(null, '', location.pathname);
    const recorded = params.get('recorded');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the fragment exists only in the browser
    setHash(params);
    if (recorded && recorded in recordedText) setDone(recordedText[recorded as Answer]);
    else if (recorded === 'error') setError('Your answer from the notification wasn’t saved. Tap it again below.');
    const linked = params.get('t');
    if (linked) post<View>('/api/checkins/respond', { token: linked, action: 'view' }).then(setView).catch(e => setError(e.message));
  }, []);
  async function act(action: Answer | 'stop') {
    setBusy(true); setError('');
    try {
      const next = await post<View>('/api/checkins/respond', { token, action, ...(note.trim() && action !== 'stop' ? { note: note.trim() } : {}) });
      setView(next); setDone(action === 'stop' ? 'Check-ins stopped for this test.' : recordedText[action]);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  async function stopEmails() {
    setBusy(true); setError('');
    try { await post('/api/checkins/unsubscribe', { token: unsubscribe }); setUnsubscribed(true); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  const lead = view?.mentors[0];
  const open = view?.test && ['planned', 'running'].includes(view.test.status);
  return <main className="min-h-dvh bg-[#0b0b0c] px-4 py-8 text-[#e4e4e7] sm:py-14">
    <div className="mx-auto max-w-[520px]">
      <Link href="/" aria-label="GimmeTheSauce home" className="inline-flex"><SauceLogo /></Link>
      {!hash ? <p className="mt-8 text-sm text-[#b4b4bb]" role="status">Opening your check-in…</p> : unsubscribe ? <section className="mt-8 rounded-2xl border border-[#2e2e33] bg-[#121214] p-5 sm:p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#f4f4f5]">{unsubscribed ? 'Check-in emails are off' : 'Turn off check-in emails?'}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#b4b4bb]">{unsubscribed ? 'No mentor will email you about tests. Your tests and any device notifications stay as they are.' : 'This stops every mentor check-in email for your account. Your tests stay saved.'}</p>
        {!unsubscribed && <button type="button" disabled={busy} onClick={() => void stopEmails()} className={`${button} mt-5 border-[#ff7947] bg-[#ff7947] text-[#19110b] justify-center`}>{busy ? 'Turning off…' : 'Turn off check-in emails'}</button>}
        <p className="mt-4 text-sm"><Link className="text-[#ffa478] underline underline-offset-4" href="/workspace#checkins">Manage check-ins in Workspace</Link></p>
      </section> : !token ? <section className="mt-8 rounded-2xl border border-[#2e2e33] bg-[#121214] p-5">
        <h1 className="text-xl font-semibold text-[#f4f4f5]">Open your check-in link</h1>
        <p className="mt-2 text-sm text-[#b4b4bb]">Use the button in your check-in email or notification. You can also <Link className="text-[#ffa478] underline" href="/workspace">review your tests in Workspace</Link>.</p>
      </section> : !view ? <p className="mt-8 text-sm text-[#b4b4bb]" role={error ? 'alert' : 'status'}>{error || 'Opening your check-in…'}</p> : <section className="mt-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-sauce">{lead ? lead.label : 'Mentor check-in'}</p>
        {!view.test ? <>
          <h1 className="mt-2 text-2xl font-semibold text-[#f4f4f5]">This test isn’t available</h1>
          <p className="mt-2 text-sm text-[#b4b4bb]">It may have been deleted, or it hasn’t synced to your account yet. <Link className="text-[#ffa478] underline" href={view.links.test}>Open Workspace</Link></p>
        </> : <>
          <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-[#f4f4f5]">{done ? done : askStop ? 'Stop check-ins for this test?' : open ? 'How did it go?' : 'This test is closed'}</h1>
          <div className="mt-4 rounded-2xl border border-[#2e2e33] bg-[#121214] p-4">
            <p className="text-[15px] font-semibold text-[#f4f4f5]">{view.test.title}</p>
            <dl className="mt-2 grid gap-1 text-sm text-[#b4b4bb]">
              {view.product && <div><dt className="inline text-[#85858f]">Product · </dt><dd className="inline">{view.product}</dd></div>}
              {view.test.metric && <div><dt className="inline text-[#85858f]">Metric · </dt><dd className="inline">{view.test.metric}</dd></div>}
              {view.test.baseline && <div><dt className="inline text-[#85858f]">Baseline · </dt><dd className="inline">{view.test.baseline}</dd></div>}
              {view.test.reviewOn && <div><dt className="inline text-[#85858f]">Review date · </dt><dd className="inline">{view.test.reviewOn}</dd></div>}
              {view.test.outcome && <div><dt className="inline text-[#85858f]">Your result · </dt><dd className="inline">{view.test.outcome}</dd></div>}
            </dl>
          </div>
          {askStop && !done ? <button type="button" disabled={busy || view.stopped} onClick={() => void act('stop')} className={`${button} mt-4 border-[#ff7947] bg-[#ff7947] text-[#19110b] justify-center`}>{view.stopped ? 'Check-ins already stopped' : busy ? 'Stopping…' : 'Stop check-ins for this test'}</button>
            : open && (!done || done === recordedText.running) && <div className="mt-5">
              <label htmlFor="checkin-note" className="text-sm font-semibold text-[#f4f4f5]">What did you see? <span className="font-normal text-[#85858f]">Optional</span></label>
              <input id="checkin-note" value={note} maxLength={600} onChange={e => setNote(e.target.value)} placeholder="e.g. 4.1% paid starts vs 3.2% baseline, 900 visitors"
                className="mt-2 block min-h-12 w-full rounded-xl border border-[#414145] bg-[#17181a] px-4 text-base text-[#f5f3ef] placeholder:text-[#8a8a8f] focus:outline-2 focus:outline-[#b7724e]" />
              <div className="mt-4 grid gap-2.5" role="group" aria-label="Record your result in one tap">
                {answers.map((answer, i) => <button key={answer.id} type="button" disabled={busy} onClick={() => void act(answer.id)}
                  className={`${button} ${i === 0 ? 'border-[#ff7947] bg-[#ff7947] text-[#19110b] hover:bg-[#ff966d]' : 'border-[#3f3f46] bg-[#18181b] text-[#f4f4f5] hover:border-sauce'}`}>
                  <span>{answer.label}</span><span className={`text-xs font-normal ${i === 0 ? 'text-[#4a2410]' : 'text-[#a1a1aa]'}`}>{answer.hint}</span>
                </button>)}
              </div>
            </div>}
          {error && <p role="alert" className="mt-3 text-sm text-[#ffac9e]">{error}</p>}
          <div className="mt-7 border-t border-[#26262b] pt-5">
            <p className="text-sm font-semibold text-[#f4f4f5]">Talk it through with {lead ? lead.label : 'your AI mentor'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a className={secondary} href={view.links.chat}>Reply in chat ↗</a>
              <a className={secondary} href={view.links.call}>Answer on a voice call ↗</a>
              {view.links.reply && <a className={secondary} href={view.links.reply}>Original reply ↗</a>}
              <a className={secondary} href={view.links.test}>Open test ↗</a>
            </div>
            {view.mentors.length > 1 && <p className="mt-3 text-xs text-[#a1a1aa]">Also following this test: {view.mentors.slice(1).map(m => m.label).join(', ')}.</p>}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-[#85858f]">{lead ? `${lead.label} is an AI persona built from public research. ${lead.name} isn’t involved and hasn’t seen your results. ` : ''}What you record here is your own report on the test, not proof of cause.{!askStop && !view.stopped && open && <> <a href={'#t=' + token + '&stop=1'} onClick={e => { e.preventDefault(); void act('stop'); }} className="underline">Stop check-ins for this test</a>.</>} <Link href="/workspace#checkins" className="underline">Check-in settings</Link></p>
        </>}
      </section>}
    </div>
  </main>;
}
