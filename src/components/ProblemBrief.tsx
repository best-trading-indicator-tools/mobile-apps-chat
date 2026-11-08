'use client';
import Link from 'next/link';
import { SauceLogo } from './SauceLogo';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import { PROBLEM_TOPICS, detectProblemTopics, inferProblemProduct, recommendMentors, problemBriefDraft, cleanProblemRoute, type ProblemRoute, type ProblemBrief as Brief } from '@/lib/problem-brief';
import { Avatar } from './Avatar';
import { ProblemQuestion } from './ProblemQuestion';
import { getChatHistory } from './chat-history-store';
import { useAppProfiles, openAppProfiles } from './app-profile-store';
import { activeConnection, openSettings, useSettings } from './settings-store';
import { requestMentorMatch } from '@/lib/mentor-match-request';
import { countUsage } from '@/lib/usage';

const field = 'w-full rounded-xl border border-line-strong bg-[#0b0b0e] px-3 py-2.5 text-sm outline-none focus:border-sauce';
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
  const [slowKey, setSlowKey] = useState<string | null>(null);
  const analysisAbort = useRef<AbortController | null>(null);
  const resultHeading = useRef<HTMLHeadingElement | null>(null);
  const problemField = useRef<HTMLTextAreaElement | null>(null);
  const product = inferProblemProduct(problem, app);
  const inputKey = JSON.stringify([problem, app?.id, app?.updatedAt]);
  const route = analysis?.key === inputKey ? analysis.route : null;
  const showingMatch = !!route && !route.clarification;
  useEffect(() => () => { analysisAbort.current?.abort(); }, [inputKey]);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlowKey(busy), 8000);
    return () => clearTimeout(timer);
  }, [busy]);
  useEffect(() => { if (showingMatch) resultHeading.current?.focus(); }, [showingMatch]);
  const topic = PROBLEM_TOPICS.find(t => t.id === route?.topicId);
  const selected = route?.mentors.filter(m => selection === null || selection.includes(m.slug)).map(m => m.slug) ?? [];
  const isMatching = busy === inputKey;
  const brief: Brief = { problem, outcome: '', constraints: '', topicId: route?.topicId || '', secondaryTopicId: route?.secondaryTopicId || undefined, stage: app?.stage || '', product, team: selected.length > 1 };

  function quickMatch() {
      const [main, related] = detectProblemTopics(problem);
      if (!main) { setError('Add one concrete detail about what you need help with, or connect AI for a tailored match.'); return false; }
      const mentors = recommendMentors({ ...brief, topicId: main.id, secondaryTopicId: related?.id, team: true }, roster);
      setError(''); setSelection(null);
      setAnalysis({ key: inputKey, source: 'local', route: { topicId: main.id, secondaryTopicId: related?.id || null, reasoning: main.description, clarification: null, mentors } });
      countUsage({ name: 'Mentors Matched', props: { mentors: mentors.length, source: 'local' } });
      return true;
  }
  function cancelMatch() {
    analysisAbort.current?.abort(); analysisAbort.current = null;
    setBusy(null); setSlowKey(null);
  }
  async function analyze() {
    if (!problem.trim() || isMatching) return;
    setError(''); setSelection(null); setSlowKey(null);
    if (!connection?.apiKey) { if (!quickMatch()) openSettings(); return; }
    analysisAbort.current?.abort();
    const ctrl = new AbortController(); analysisAbort.current = ctrl;
    setBusy(inputKey);
    try {
      const matched = await requestMentorMatch({ provider: connection.provider, model: connection.model, problem, stage: brief.stage, product, app }, connection.apiKey, ctrl.signal);
      ctrl.signal.throwIfAborted();
      const matchedRoute = cleanProblemRoute(matched, roster);
      setAnalysis({ key: inputKey, source: 'ai', route: matchedRoute });
      countUsage({ name: 'Mentors Matched', props: { mentors: matchedRoute.mentors.length, source: 'ai' } });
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
    if (selectedAppId && !app) { setError('This product profile was removed. Choose another product or continue without one.'); return; }
    try {
      const draft = problemBriefDraft(brief, [], app);
      const history = getChatHistory(roster.map(p => p.slug));
      const chat = history.create(selected[0], 'normal', app?.id || null);
      history.update(chat.slug, chat.id, { messages: [], draft, mode: 'normal', appProfileId: app?.id || null, mentorSlugs: selected.slice(1) });
      history.rename(chat.slug, chat.id, topic?.label || 'My product problem');
      router.push(`/chat/${chat.slug}?chat=${chat.id}`);
    } catch (e) { setError((e as Error).message); }
  }
  return <div className="min-h-dvh">
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" aria-label="Sauce home" className="shrink-0"><SauceLogo /></Link><Link href="/#founders" className="text-xs text-muted hover:text-text sm:text-sm">Browse mentors ↗</Link></header>
    <main className="mx-auto max-w-2xl px-5 pb-6 pt-3 sm:pt-6">
      {showingMatch ? <>
        <h1 ref={resultHeading} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none sm:text-4xl">Choose your mentors</h1>
        <div className="mt-3 flex items-start justify-between gap-4"><p className="line-clamp-2 text-sm leading-relaxed text-muted">{problem}</p><button onClick={editProblem} className="shrink-0 py-1 text-sm text-sauce">Edit problem</button></div>
        <section aria-label="Your matched mentors" className="mt-5 rounded-2xl border border-line-strong bg-[#101014] p-4 sm:p-5">
          <p className="text-xs text-muted">{app && <span>{app.name} · </span>}{topic?.label}{route.secondaryTopicId && <span> + {PROBLEM_TOPICS.find(t => t.id === route.secondaryTopicId)?.label.toLowerCase()}</span>}</p>
          <p id="mentor-choice-help" className="mt-3 text-sm text-muted">{route.mentors.length} relevant {route.mentors.length === 1 ? 'match' : 'matches'}. Keep the ones you want.</p>
          <fieldset aria-label="Choose your mentors" aria-describedby="mentor-choice-help" className="mt-3 space-y-2">{route.mentors.map(match => { const persona = roster.find(p => p.slug === match.slug)!; const checked = selected.includes(match.slug); return <label key={match.slug} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${checked ? 'border-[#ba542a] bg-[#28201d]' : 'border-[#3b3b43] bg-[#1a1a20] hover:bg-[#24242a]'}`}>
            <input type="checkbox" aria-label={persona.name} checked={checked} onChange={() => toggle(match.slug)} className="mt-2 h-4 w-4 shrink-0 accent-orange-500" />
            <Avatar src={persona.avatar} name={persona.name} size={36} /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{persona.name}{checked && <span className="ml-2 text-[10px] uppercase text-dim">{selected[0] === match.slug ? 'Lead' : 'Guest'}</span>}</p><p className="mt-1 text-xs leading-relaxed text-muted">{match.reason}</p></div>
          </label>; })}</fieldset>
          {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
          <button disabled={!apps.ready || !selected.length} onClick={openChat} className="mt-4 min-h-11 w-full rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">{selected.length ? `Chat with ${selected.length} ${selected.length === 1 ? 'mentor' : 'mentors'} →` : 'Choose at least one mentor'}</button>
          <p aria-live="polite" className="mt-2 text-center text-[11px] leading-relaxed text-dim">{selected.length ? `Review your draft before sending.${selected.length > 1 ? ` Sending requests ${selected.length} AI replies.` : ''}` : 'Select a card above to continue.'}</p>
          <details className="mt-3 border-t border-line pt-3"><summary className="cursor-pointer text-xs text-muted">Why these matches?</summary><p className="mt-3 text-xs leading-relaxed text-muted">{route.reasoning}</p></details>
        </section>
        {analysis?.source === 'local' && <p className="mt-3 text-center text-xs text-dim">Suggested from topic matching. <button onClick={() => { editProblem(); openSettings(); }} className="text-muted underline underline-offset-2">Connect AI for a tailored match</button></p>}
        <p className="mt-3 text-center text-[11px] text-dim">Independent AI personas, not the real people.</p>
      </> : <>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">What’s holding your app or SaaS back?</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Describe the decision you’re facing. We’ll suggest mentors who can help.</p>
        <form onSubmit={e => { e.preventDefault(); void analyze(); }} className="mt-5 space-y-3 rounded-2xl border border-line bg-[#101014] p-4 sm:p-5">
          <ProblemQuestion value={problem} inputRef={problemField} onChange={value => { setProblem(value); setError(''); }} />
          <details className="rounded-xl border border-line px-3 py-2">
            <summary className="cursor-pointer text-sm text-muted">{app ? `Product · ${app.name}` : 'Add product context (optional)'}</summary>
            <div className="mt-3"><div><div className="mb-2 flex items-center justify-between"><label htmlFor="brief-app" className="text-xs font-medium">Product <span className="font-normal text-dim">(optional)</span></label>{app && <button type="button" className="text-xs text-muted hover:text-sauce" onClick={() => openAppProfiles({ id: app.id, onSelect: id => setAppId(id || '') })}>Edit product</button>}</div><div className="flex items-center gap-3"><select id="brief-app" className={`${field} min-w-0 flex-1`} value={selectedAppId || ''} onChange={e => { setAppId(e.target.value); setError(''); }}><option value="">An idea / no saved product</option>{selectedAppId && !app && <option value={selectedAppId}>Removed profile</option>}{apps.profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button type="button" className="min-h-11 shrink-0 text-xs text-sauce" onClick={() => openAppProfiles({ quickSelect: true, onSelect: id => setAppId(id || '') })}>+ Add product</button></div></div></div>
          </details>
          {route?.clarification && <p role="status" className="text-sm leading-relaxed text-sauce">{route.clarification} <span className="text-muted">Add that detail above.</span></p>}
          {error && <div role="alert" className="space-y-2"><p className="text-sm text-red-200">{error}</p>{detectProblemTopics(problem).length > 0 && <button type="button" onClick={quickMatch} className="min-h-10 rounded-lg border border-[#3b3b43] bg-[#24242a] px-3 text-sm text-text">Use a quick match</button>}</div>}
          {isMatching && <div className="flex items-center justify-between gap-3"><p role="status" className="text-xs leading-relaxed text-muted">{slowKey === inputKey ? 'Still waiting for your provider. You can cancel and retry.' : 'Matching your problem with relevant expertise…'}</p><button type="button" onClick={cancelMatch} className="min-h-10 px-2 text-xs text-sauce">Cancel</button></div>}
          <button type="submit" disabled={!apps.ready || !problem.trim() || isMatching} className="min-h-11 w-full rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">{isMatching ? 'Finding your mentors…' : error && connection ? 'Try matching again →' : 'Find my mentors →'}</button>
          <p className="text-center text-[11px] leading-relaxed text-dim">{connection ? 'Uses your connected AI provider. ' : ''}You can add screenshots and more details in chat.</p>
        </form>
      </>}
    </main>
  </div>;
}
