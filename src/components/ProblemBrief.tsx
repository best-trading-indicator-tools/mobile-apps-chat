'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Founder } from '@/lib/founders';
import { APP_STAGES } from '@/lib/app-memory';
import { PROBLEM_TOPICS, detectProblemTopics, recommendMentors, problemBriefDraft, cleanProblemRoute, type ProblemRoute, type ProblemBrief as Brief } from '@/lib/problem-brief';
import { Avatar } from './Avatar';
import { getChatHistory } from './chat-history-store';
import { useAppProfiles, openAppProfiles } from './app-profile-store';
import { activeConnection, openSettings, useSettings } from './settings-store';

const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg/70 px-3.5 py-3 text-sm outline-none focus:border-sauce';
export function ProblemBrief({ roster }: { roster: Founder[] }) {
  const router = useRouter(); const apps = useAppProfiles();
  const connection = activeConnection(useSettings());
  const [appId, setAppId] = useState<string | null>(null);
  const selectedAppId = appId === null ? apps.defaultId : appId;
  const app = apps.profiles.find(p => p.id === selectedAppId);
  const [problem, setProblem] = useState(''); const [outcome, setOutcome] = useState(''); const [constraints, setConstraints] = useState('');
  const [focus, setFocus] = useState(''); const [secondary, setSecondary] = useState(''); const [stage, setStage] = useState<string | null>(null);
  const [product, setProduct] = useState<'mobile' | 'saas'>('mobile');
  const [teamMode, setTeamMode] = useState<'auto' | 'solo' | 'team'>('auto');
  const [selection, setSelection] = useState<{ key: string; slugs: string[] } | null>(null);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<{ key: string; route: ProblemRoute } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const analysisAbort = useRef<AbortController | null>(null);
  const inputKey = JSON.stringify([problem, outcome, constraints, product, stage, app?.id, app?.updatedAt]);
  const route = analysis?.key === inputKey ? analysis.route : null;
  useEffect(() => () => { analysisAbort.current?.abort(); }, [inputKey]);
  const detected = detectProblemTopics(problem);
  const topicId = focus || (route ? route.topicId || '' : detected[0]?.id || '');
  const topic = PROBLEM_TOPICS.find(t => t.id === topicId);
  const secondaryId = secondary === 'none' ? '' : secondary || (route ? route.secondaryTopicId || '' : detected.find(t => t.id !== topicId)?.id || '');
  const team = teamMode === 'team' || (teamMode === 'auto' && (route ? route.mentors.length > 1 : !!secondaryId));
  const brief: Brief = { problem, outcome, constraints, topicId, secondaryTopicId: team ? secondaryId : undefined, stage: stage ?? app?.stage ?? '', product, team };
  const recommended = route && !focus && !secondary && teamMode === 'auto' ? route.mentors : recommendMentors(brief, roster);
  const selectionKey = `${topicId}/${secondaryId}/${team}/${product}/${recommended.map(m => m.slug).join(',')}`;
  const selected = selection?.key === selectionKey ? selection.slugs : recommended.map(m => m.slug);
  async function analyze() {
    if (!connection) { openSettings(); return; }
    analysisAbort.current?.abort();
    const ctrl = new AbortController(); analysisAbort.current = ctrl;
    setBusy(inputKey); setError('');
    try {
      const response = await fetch('/api/advice-route', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sauce-key': connection.apiKey },
        body: JSON.stringify({ provider: connection.provider, model: connection.model, problem, outcome, constraints, stage: brief.stage, product, app }), signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(35_000)]) });
      const data = await response.json(); ctrl.signal.throwIfAborted();
      if (!response.ok) throw new Error(data.error || 'Could not match mentors. Try again.');
      setAnalysis({ key: inputKey, route: cleanProblemRoute(data.route, roster) }); setFocus(''); setSecondary(''); setTeamMode('auto'); setSelection(null);
    } catch (e) { if (!ctrl.signal.aborted) setError((e as Error).message); }
    finally { if (analysisAbort.current === ctrl) { analysisAbort.current = null; setBusy(null); } }
  }
  function toggle(slug: string) { setSelection({ key: selectionKey, slugs: selected.includes(slug) ? selected.filter(id => id !== slug) : selected.length < 3 ? [...selected, slug] : selected }); }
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
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6"><Link href="/" className="font-serif text-[28px] italic sauce-text">sauce</Link><Link href="/#founders" className="text-sm text-muted hover:text-text">Browse all mentors ↗</Link></header>
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-7 sm:pt-12">
      <p className="eyebrow text-sauce">START WITH YOUR PROBLEM</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What’s holding your app back?</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">Tell us what’s happening. We’ll help frame the question and bring in the right AI mentors.</p>
      <div className="mt-9 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6 rounded-3xl border border-line bg-white/[0.025] p-5 sm:p-7">
          <div><label htmlFor="brief-app" className="text-sm font-medium">Which app?</label><div className="flex items-center gap-3"><select id="brief-app" className={`${field} min-w-0 flex-1`} value={selectedAppId || ''} onChange={e => setAppId(e.target.value)}><option value="">An idea / no saved app</option>{selectedAppId && !app && <option value={selectedAppId}>Removed profile</option>}{apps.profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button className="mt-2 shrink-0 text-xs text-sauce" onClick={() => openAppProfiles({ quickSelect: true, onSelect: id => setAppId(id || '') })}>+ Add app</button></div>{app && <div className="mt-2 flex flex-wrap items-center gap-3 text-xs"><p className="text-dim">Your saved audience, goals and {app.memories?.length || 0} memory records will travel with the brief.</p><button className="text-sauce" onClick={() => openAppProfiles({ id: app.id, onSelect: id => setAppId(id || '') })}>Edit app</button></div>}</div>
          <label className="block text-sm font-medium">What is happening?<textarea className={field} rows={4} maxLength={2000} value={problem} onChange={e => setProblem(e.target.value)} placeholder="e.g. People install my fitness app, but most leave before finishing onboarding. I don’t know which screen is the problem." /></label>
          {route?.clarification ? <div className="rounded-xl border border-sauce/20 bg-sauce/[0.05] p-4"><p className="text-sm font-medium">{route.clarification}</p><p className="mt-2 text-xs text-muted">Add that detail to your description, then match again.</p></div> : topic ? <div className="rounded-xl border border-sauce/15 bg-sauce/[0.04] p-4"><p className="text-xs text-dim">{focus ? 'Your chosen focus' : route ? 'Understood from your description' : 'Suggested from your description'}</p><p className="mt-1 text-sm font-medium">{topic.label}{secondaryId && <span className="font-normal text-muted"> · also {PROBLEM_TOPICS.find(t => t.id === secondaryId)?.label.toLowerCase()}</span>}</p>{route && <p className="mt-2 text-sm leading-relaxed text-muted">{route.reasoning}</p>}
            <details className="mt-3"><summary className="cursor-pointer text-xs text-muted">Change focus</summary><label className="mt-3 block text-sm">Main focus<select className={field} value={topicId} onChange={e => { setFocus(e.target.value); setError(''); }}>{PROBLEM_TOPICS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label></details>
          </div> : problem.trim() && <p className="text-sm leading-relaxed text-muted">What are you trying to achieve, and what is getting in the way? Add a concrete example, or let your connected AI help clarify it.</p>}
          <label className="block text-sm font-medium">What would a good outcome look like? <span className="font-normal text-dim">(optional)</span><input className={field} maxLength={800} value={outcome} onChange={e => setOutcome(e.target.value)} placeholder="e.g. Decide what to fix before I spend more on ads" /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Product<select className={field} value={product} onChange={e => setProduct(e.target.value as Brief['product'])}><option value="mobile">Mobile app</option><option value="saas">SaaS / web product</option></select></label><label className="block text-sm font-medium">Current stage<select className={field} value={stage ?? app?.stage ?? ''} onChange={e => setStage(e.target.value)}><option value="">Not sure yet</option>{APP_STAGES.map(s => <option key={s} value={s}>{s}</option>)}</select></label></div>
          <label className="block text-sm font-medium">Constraints or things you already tried <span className="font-normal text-dim">(optional)</span><textarea className={field} rows={2} maxLength={800} value={constraints} onChange={e => setConstraints(e.target.value)} placeholder="Budget, time, previous tests, things that must stay…" /></label>
          <div><button disabled={!problem.trim() || busy === inputKey} onClick={() => void analyze()} className="rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black disabled:opacity-40">{busy === inputKey ? 'Understanding your problem…' : route ? 'Match again' : 'Find my mentors →'}</button><p className="mt-3 text-xs leading-relaxed text-dim">{connection ? 'One AI request uses your description and selected app context to infer the focus and choose mentors. Normal provider charges apply.' : 'Connect an AI provider for a tailored match. The suggestions shown now use curated topic matching.'}</p></div>
        </div>
        <aside className="rounded-3xl border border-sauce/20 bg-gradient-to-b from-sauce/[0.07] to-transparent p-5 sm:p-7 lg:sticky lg:top-6">
          <p className="eyebrow text-sauce">YOUR ADVISORY TEAM</p><h2 className="mt-3 text-2xl font-semibold">{topic ? 'A focused set of perspectives.' : 'The problem comes first.'}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{topic ? topic.description : 'Describe the situation. Sauce will identify the focus and match mentors with relevant experience.'}</p>
          {topic && <>
            <label className="mt-5 block text-sm">How many perspectives?<select className={field} value={teamMode} onChange={e => setTeamMode(e.target.value as typeof teamMode)}><option value="auto">Recommend for my problem</option><option value="solo">One focused opinion</option><option value="team">A small team</option></select></label>
            {team && <label className="mt-4 block text-sm">Related focus <span className="text-dim">(optional)</span><select className={field} value={secondaryId || 'none'} onChange={e => setSecondary(e.target.value)}><option value="none">No additional focus</option>{PROBLEM_TOPICS.filter(t => t.id !== topicId).map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label>}
            <div className="mt-5 space-y-3">{selected.map((slug, index) => { const persona = roster.find(p => p.slug === slug)!; return <div key={slug} className="flex gap-3 rounded-2xl border border-line bg-bg/50 p-4"><Avatar src={persona.avatar} name={persona.name} size={38} /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{persona.name}<span className="ml-2 text-[10px] uppercase text-dim">{index === 0 ? 'Lead' : 'Guest'}</span></p><p className="mt-1 text-xs leading-relaxed text-muted">{recommended.find(m => m.slug === slug)?.reason || 'Added by you for another perspective.'}</p></div><button aria-label={`Remove ${persona.name} from team`} className="self-start text-dim" onClick={() => toggle(slug)}>×</button></div>; })}</div>
            <details className="mt-4"><summary className="cursor-pointer text-sm text-muted">Choose different mentors</summary><p className="mt-2 text-xs text-dim">Up to three. The first selected mentor leads the chat.</p><div className="mt-3 max-h-60 space-y-1 overflow-y-auto">{roster.map(p => <label key={p.slug} className="flex gap-2 rounded-lg px-2 py-2 text-sm text-muted hover:bg-white/5"><input type="checkbox" checked={selected.includes(p.slug)} disabled={!selected.includes(p.slug) && selected.length >= 3} onChange={() => toggle(p.slug)} className="accent-orange-500" />{p.name}</label>)}</div></details>
          </>}
          {error && <p role="alert" className="mt-5 text-sm text-red-200">{error}</p>}
          <button disabled={!apps.ready || !problem.trim() || !topic || !selected.length || busy === inputKey || !!route?.clarification} onClick={openChat} className="mt-7 w-full rounded-full bg-text px-5 py-3 text-sm font-semibold text-bg transition hover:bg-white/90 disabled:opacity-30">Review brief & open chat →</button>
          <p className="mt-3 text-xs leading-relaxed text-dim">Your brief opens as an editable draft. Attach screenshots or a video there, then send when ready. {selected.length > 1 ? `The first message will request ${selected.length} separate AI replies using your connected API key.` : 'Opening the draft does not send a chat request.'}</p>
          <p className="mt-4 text-[11px] leading-relaxed text-dim">Selections use curated areas of expertise. These are independent AI personas, not the real people.</p>
        </aside>
      </div>
    </main>
  </div>;
}
