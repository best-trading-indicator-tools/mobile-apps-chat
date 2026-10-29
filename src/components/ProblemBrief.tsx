'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import { PROBLEM_TOPICS, detectProblemTopics, inferProblemProduct, recommendMentors, problemBriefDraft, cleanProblemRoute, type ProblemRoute, type ProblemBrief as Brief } from '@/lib/problem-brief';
import { Avatar } from './Avatar';
import { getChatHistory } from './chat-history-store';
import { useAppProfiles, openAppProfiles } from './app-profile-store';
import { activeConnection, openSettings, useSettings } from './settings-store';

const field = 'w-full rounded-xl border border-line-strong bg-bg/70 px-3 py-2.5 text-sm outline-none focus:border-sauce';
export function ProblemBrief({ roster }: { roster: Founder[] }) {
  const router = useRouter(); const apps = useAppProfiles();
  const connection = activeConnection(useSettings());
  const [appId, setAppId] = useState<string | null>(null);
  const selectedAppId = appId === null ? apps.defaultId : appId;
  const app = apps.profiles.find(p => p.id === selectedAppId);
  const [problem, setProblem] = useState('');
  const [selection, setSelection] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<{ key: string; route: ProblemRoute; source: 'ai' | 'local' } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const analysisAbort = useRef<AbortController | null>(null);
  const resultHeading = useRef<HTMLHeadingElement | null>(null);
  const problemField = useRef<HTMLTextAreaElement | null>(null);
  const product = inferProblemProduct(problem);
  const inputKey = JSON.stringify([problem, app?.id, app?.updatedAt]);
  const route = analysis?.key === inputKey ? analysis.route : null;
  const showingMatch = !!route && !route.clarification;
  useEffect(() => () => { analysisAbort.current?.abort(); }, [inputKey]);
  useEffect(() => { if (showingMatch) resultHeading.current?.focus(); }, [showingMatch]);
  const topic = PROBLEM_TOPICS.find(t => t.id === route?.topicId);
  const selected = selection ?? route?.mentors.map(m => m.slug) ?? [];
  const brief: Brief = { problem, outcome: '', constraints: '', topicId: route?.topicId || '', secondaryTopicId: route?.secondaryTopicId || undefined, stage: app?.stage || '', product, team: selected.length > 1 };

  async function analyze() {
    if (!problem.trim() || busy === inputKey) return;
    setError(''); setSelection(null);
    if (!connection) {
      const [main, related] = detectProblemTopics(problem);
      if (!main) { openSettings(); return; }
      const mentors = recommendMentors({ ...brief, topicId: main.id, secondaryTopicId: related?.id, team: !!related }, roster);
      setAnalysis({ key: inputKey, source: 'local', route: { topicId: main.id, secondaryTopicId: related?.id || null, reasoning: main.description, clarification: null, mentors } });
      return;
    }
    analysisAbort.current?.abort();
    const ctrl = new AbortController(); analysisAbort.current = ctrl;
    setBusy(inputKey);
    try {
      const response = await fetch('/api/advice-route', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sauce-key': connection.apiKey },
        body: JSON.stringify({ provider: connection.provider, model: connection.model, problem, stage: brief.stage, product, app }), signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(35_000)]) });
      const data = await response.json(); ctrl.signal.throwIfAborted();
      if (!response.ok) throw new Error(data.error || 'Could not match mentors. Try again.');
      setAnalysis({ key: inputKey, source: 'ai', route: cleanProblemRoute(data.route, roster) });
    } catch (e) { if (!ctrl.signal.aborted) setError((e as Error).message); }
    finally { if (analysisAbort.current === ctrl) { analysisAbort.current = null; setBusy(null); } }
  }
  function toggle(slug: string) { setSelection(selected.includes(slug) ? selected.filter(id => id !== slug) : selected.length < 3 ? [...selected, slug] : selected); }
  function editProblem() {
    setAnalysis(null); setSelection(null); setError('');
    requestAnimationFrame(() => problemField.current?.focus());
  }
  function openChat() {
    if (!selected.length) { setError('Choose at least one mentor.'); return; }
    if (selectedAppId && !app) { setError('This app profile was removed. Choose another app or continue without one.'); return; }
    try {
      const draft = problemBriefDraft(brief, selected.slice(1), app);
      const history = getChatHistory(roster.map(p => p.slug));
      const chat = history.create(selected[0], 'normal', app?.id || null);
      history.update(chat.slug, chat.id, { messages: [], draft, mode: 'normal', appProfileId: app?.id || null });
      history.rename(chat.slug, chat.id, topic?.label || 'My app problem');
      router.push(`/chat/${chat.slug}?chat=${chat.id}`);
    } catch (e) { setError((e as Error).message); }
  }
  return <div className="min-h-dvh">
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" className="font-serif text-[28px] italic sauce-text">sauce</Link><Link href="/#founders" className="text-xs text-muted hover:text-text sm:text-sm">Browse mentors ↗</Link></header>
    <main className="mx-auto max-w-2xl px-5 pb-6 pt-3 sm:pt-6">
      {showingMatch ? <>
        <h1 ref={resultHeading} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none sm:text-4xl">Here’s who can help.</h1>
        <div className="mt-3 flex items-start justify-between gap-4"><p className="line-clamp-2 text-sm leading-relaxed text-muted">{problem}</p><button onClick={editProblem} className="shrink-0 py-1 text-sm text-sauce">Edit problem</button></div>
        <section aria-label="Your matched mentors" className="mt-5 rounded-2xl border border-sauce/20 bg-gradient-to-b from-sauce/[0.06] to-transparent p-4 sm:p-5">
          <p className="text-xs text-muted">{app && <span>{app.name} · </span>}{topic?.label}{route.secondaryTopicId && <span> + {PROBLEM_TOPICS.find(t => t.id === route.secondaryTopicId)?.label.toLowerCase()}</span>}</p>
          <div className="mt-4 space-y-3">{selected.map((slug, index) => { const persona = roster.find(p => p.slug === slug)!; return <div key={slug} className="flex items-start gap-3"><Avatar src={persona.avatar} name={persona.name} size={36} /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{persona.name}<span className="ml-2 text-[10px] uppercase text-dim">{index === 0 ? 'Lead' : 'Guest'}</span></p><p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{route.mentors.find(m => m.slug === slug)?.reason || 'Added by you for another perspective.'}</p></div></div>; })}</div>
          {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
          <button disabled={!apps.ready || !selected.length} onClick={openChat} className="mt-5 min-h-11 w-full rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">Open chat →</button>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-dim">Review your draft before sending.{selected.length > 1 && ` Sending requests ${selected.length} AI replies.`}</p>
          <details className="mt-4 border-t border-line pt-3"><summary className="cursor-pointer text-xs text-muted">Why these mentors? / Change team</summary><p className="mt-3 text-xs leading-relaxed text-muted">{route.reasoning}</p><p className="mt-3 text-xs text-dim">Choose up to three. The first selected mentor leads.</p><div className="mt-2 max-h-48 space-y-1 overflow-y-auto">{roster.map(p => <label key={p.slug} className="flex gap-2 rounded-lg px-2 py-2 text-sm text-muted hover:bg-white/5"><input type="checkbox" checked={selected.includes(p.slug)} disabled={!selected.includes(p.slug) && selected.length >= 3} onChange={() => toggle(p.slug)} className="accent-orange-500" />{p.name}</label>)}</div></details>
        </section>
        {analysis?.source === 'local' && <p className="mt-3 text-center text-xs text-dim">Suggested from topic matching. <button onClick={() => { editProblem(); openSettings(); }} className="text-muted underline underline-offset-2">Connect AI for a tailored match</button></p>}
        <p className="mt-3 text-center text-[11px] text-dim">Independent AI personas, not the real people.</p>
      </> : <>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">What’s holding your app back?</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Describe the problem. We’ll find the right mentors.</p>
        <form onSubmit={e => { e.preventDefault(); void analyze(); }} className="mt-5 space-y-4 rounded-2xl border border-line bg-white/[0.025] p-4 sm:p-5">
          <div><div className="mb-2 flex items-center justify-between"><label htmlFor="brief-app" className="text-xs font-medium">App <span className="font-normal text-dim">(optional)</span></label>{app && <button type="button" className="text-xs text-muted hover:text-sauce" onClick={() => openAppProfiles({ id: app.id, onSelect: id => setAppId(id || '') })}>Edit app</button>}</div><div className="flex items-center gap-3"><select id="brief-app" className={`${field} min-w-0 flex-1`} value={selectedAppId || ''} onChange={e => { setAppId(e.target.value); setError(''); }}><option value="">An idea / no saved app</option>{selectedAppId && !app && <option value={selectedAppId}>Removed profile</option>}{apps.profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button type="button" className="min-h-11 shrink-0 text-xs text-sauce" onClick={() => openAppProfiles({ quickSelect: true, onSelect: id => setAppId(id || '') })}>+ Add app</button></div></div>
          <label className="block text-sm font-medium">What’s happening?<textarea ref={problemField} className={`${field} mt-2 min-h-24 resize-y`} rows={3} maxLength={2000} required value={problem} onChange={e => { setProblem(e.target.value); setError(''); }} placeholder="e.g. People install my fitness app but leave during onboarding. Very few reach the paywall." /></label>
          {route?.clarification && <p role="status" className="text-sm leading-relaxed text-sauce">{route.clarification} <span className="text-muted">Add that detail above.</span></p>}
          {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
          <button type="submit" disabled={!apps.ready || !problem.trim() || busy === inputKey} className="min-h-11 w-full rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">{busy === inputKey ? 'Finding your mentors…' : 'Find my mentors →'}</button>
          <p className="text-center text-[11px] leading-relaxed text-dim">{connection ? 'Uses your connected AI provider. ' : ''}You can add screenshots and more details in chat.</p>
        </form>
      </>}
    </main>
  </div>;
}
