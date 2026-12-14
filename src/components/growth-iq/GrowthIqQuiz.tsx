'use client';
import Link from '@/components/Link';
import { useEffect, useRef, useState } from 'react';
import { refreshAccount, useAccount } from '@/components/AccountState';
import { handleProblem, rankTitle, type TrackId } from '@/lib/growth-iq/tracks';

type Q = { id: string; prompt: string; options: string[] };
type Result = { score: number; total: number; passed: boolean; results: { id: string; chosen: number; correct: number; right: boolean; explanation: string; href: string; source: string }[] };

const saved = (track: string) => `sauce:growth-iq:${track}`;

export function GrowthIqQuiz({ track, name, questions }: { track: TrackId; name: string; questions: Q[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [handle, setHandle] = useState('');
  const [posted, setPosted] = useState<{ player: string; best: number } | null>(null);
  const account = useAccount();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { void refreshAccount(); }, []);

  async function send(action: 'grade' | 'submit', list: number[]) {
    const response = await fetch('/api/growth-iq', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(account.user ? { 'x-sauce-account': account.user.id } : {}) },
      body: JSON.stringify(action === 'grade' ? { action, track, answers: list } : { action, track, answers: list, handle }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Something went wrong. Try again.');
    return data;
  }

  async function finish(list: number[]) {
    setBusy(true); setError('');
    try {
      setResult(await send('grade', list));
      requestAnimationFrame(() => heading.current?.focus());
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  // Coming back from sign-in: restore the finished attempt instead of asking again.
  useEffect(() => {
    const raw = sessionStorage.getItem(saved(track));
    if (!raw) return;
    sessionStorage.removeItem(saved(track));
    try {
      const list = JSON.parse(raw) as number[];
      if (Array.isArray(list) && list.length === questions.length) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore of an attempt saved before the sign-in redirect
        setAnswers(list); void finish(list);
      }
    } catch { /* ignore a malformed draft */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function choose(option: number) {
    setAnswers(a => a.map((x, i) => (i === index ? option : x)));
  }

  async function post() {
    const problem = handleProblem(handle);
    if (problem) return setError(problem);
    setBusy(true); setError('');
    try {
      const data = await send('submit', answers as number[]);
      setPosted({ player: data.player, best: data.best });
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  // Keep the finished attempt across the Google round trip, then come back to this track.
  async function google() {
    setBusy(true); setError('');
    sessionStorage.setItem(saved(track), JSON.stringify(answers));
    try {
      const response = await fetch('/api/account/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ next: '/growth-iq/' + track }) });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || 'Google sign-in is unavailable. Try again.');
      window.location.assign(data.url);
    } catch (e) { sessionStorage.removeItem(saved(track)); setError((e as Error).message); setBusy(false); }
  }

  function retake() {
    setAnswers(questions.map(() => null)); setIndex(0); setResult(null); setPosted(null); setError('');
  }

  if (result) {
    const shareUrl = posted ? `https://gimmethesauce.com/growth-iq/p/${posted.player}` : 'https://gimmethesauce.com/growth-iq';
    const shareText = `i scored ${result.score}/${result.total} on the gimmethesauce growth iq (${name.toLowerCase()}). think you know your app benchmarks?`;
    return <section aria-labelledby="iq-result" className="mt-8">
      <div className="rounded-3xl border border-line-strong bg-panel p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">{name}</p>
        <h2 id="iq-result" ref={heading} tabIndex={-1} className="iq-pop mt-2 text-6xl font-semibold tabular-nums tracking-tight outline-none">{result.score}<span className="text-dim">/{result.total}</span></h2>
        <p className={`mt-2 text-lg font-semibold ${result.passed ? 'text-[#6fe0a0]' : 'text-[#f5c26b]'}`}>{rankTitle(result.score, result.total)} · {result.passed ? 'Passed' : 'Not passed yet (70% needed)'}</p>

        {account.user ? (posted
          ? <div className="mt-6">
              <p className="text-text">Posted as <b>@{handle}</b>. Best on this track: {posted.best}/{result.total}.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Share on X ↗</a>
                <Link href={'/growth-iq/p/' + posted.player} className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm font-medium hover:bg-panel-strong">Your score card</Link>
                <Link href="/growth-iq#board" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm font-medium hover:bg-panel-strong">Leaderboard</Link>
              </div>
            </div>
          : <form className="mt-6" onSubmit={e => { e.preventDefault(); void post(); }}>
              <label htmlFor="iq-handle" className="text-sm font-medium">Post to the board as</label>
              <div className="mt-1.5 flex max-w-md flex-col gap-2 sm:flex-row">
                <span className="flex min-h-12 flex-1 items-center rounded-xl border border-line-strong bg-[#0f0f12] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sauce">
                  <span className="ps-3 text-dim">@</span>
                  <input id="iq-handle" value={handle} onChange={e => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20))} autoComplete="off" placeholder="yourhandle" className="w-full bg-transparent px-1 text-base text-text outline-none" />
                </span>
                <button type="submit" disabled={busy || handle.length < 3} className="min-h-12 rounded-xl bg-sauce px-5 font-semibold text-bg hover:bg-[#ff824d] disabled:opacity-50">{busy ? 'Posting…' : 'Post my score'}</button>
              </div>
              <p className="mt-2 text-xs text-dim">Only your @handle and scores are public. Your best score per track counts.</p>
            </form>)
          : account.ready && <div className="mt-6 rounded-2xl border border-line bg-bg p-5">
              <p className="font-medium">Sign in to put your score on the board.</p>
              <p className="mt-1 text-sm text-muted">Free account. You’ll come back to this result.</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => void google()} disabled={busy} className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-text px-5 font-semibold text-bg hover:bg-white disabled:opacity-60">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                  {busy ? 'Opening Google…' : 'Continue with Google'}
                </button>
                <Link href="/workspace" className="text-sm text-muted underline underline-offset-4 hover:text-text">Or sign in with email</Link>
              </div>
            </div>}
        {error && <p role="alert" className="mt-4 text-sm text-[#ff8f8f]">{error}</p>}
      </div>

      <h3 className="mt-10 text-xl font-semibold">Your answers</h3>
      <ol className="mt-4 space-y-3">{result.results.map((r, i) => <li key={r.id} className={`rounded-2xl border p-4 ${r.right ? 'border-[#2c4a3a]' : 'border-[#5a3434]'}`}>
        <p className="font-medium">{i + 1}. {questions[i].prompt}</p>
        <p className="mt-2 text-sm">{r.right ? <span className="text-[#6fe0a0]">✓ {questions[i].options[r.correct]}</span>
          : <><span className="text-[#ff8f8f] line-through">{questions[i].options[r.chosen]}</span> <span className="text-[#6fe0a0]">→ {questions[i].options[r.correct]}</span></>}</p>
        <p className="mt-2 text-sm leading-6 text-muted">{r.explanation} <Link href={r.href} className="text-sauce underline underline-offset-4">Benchmark ↗</Link></p>
        <p className="mt-1 text-xs text-dim">{r.source}</p>
      </li>)}</ol>
      <button type="button" onClick={retake} className="mt-6 min-h-11 rounded-full border border-line-strong px-5 text-sm font-medium hover:bg-panel-strong">Retake</button>
    </section>;
  }

  const q = questions[index];
  const chosen = answers[index];
  const last = index === questions.length - 1;
  return <section aria-label={`Question ${index + 1} of ${questions.length}`} className="mt-8">
    <div className="flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1c1c21]"><div className="h-full rounded-full bg-sauce transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(index + (chosen !== null ? 1 : 0)) / questions.length * 100}%` }} /></div>
      <span className="text-sm tabular-nums text-dim">{index + 1}/{questions.length}</span>
    </div>
    <div key={q.id} className="preview-swap mt-6">
      <h2 className="text-2xl font-semibold leading-snug">{q.prompt}</h2>
      <div role="radiogroup" aria-label="Answers" className="mt-5 grid gap-2">{q.options.map((o, i) => <button key={o} type="button" role="radio" aria-checked={chosen === i} onClick={() => choose(i)}
        className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 text-left text-lg transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce ${chosen === i ? 'border-text bg-text text-bg' : 'border-line-strong bg-panel hover:border-[#5a6068]'}`}>
        <span className={`grid size-7 shrink-0 place-items-center rounded-full border text-sm ${chosen === i ? 'border-bg' : 'border-line-strong text-dim'}`}>{'ABCD'[i]}</span>{o}
      </button>)}</div>
    </div>
    <div className="mt-6 flex items-center justify-between">
      <button type="button" onClick={() => setIndex(i => i - 1)} disabled={index === 0} className="min-h-11 px-2 text-sm text-muted hover:text-text disabled:invisible">← Back</button>
      <button type="button" disabled={chosen === null || busy} onClick={() => last ? void finish(answers as number[]) : setIndex(i => i + 1)}
        className="min-h-12 rounded-full bg-sauce px-6 font-semibold text-bg hover:bg-[#ff824d] disabled:opacity-40">{last ? (busy ? 'Scoring…' : 'See my score') : 'Next'}</button>
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-[#ff8f8f]">{error}</p>}
  </section>;
}
