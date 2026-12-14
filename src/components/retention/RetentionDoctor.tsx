'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from '@/components/Link';
import { useRouter } from 'next/navigation';
import type { AppMemory } from '@/lib/app-memory';
import { stashTeamRoast, teamRoastUrl } from '@/lib/roast-entry';
import { trackToolAction } from '@/lib/datafast-browser';
import { SaveReplyTestDialog } from '@/components/SaveReplyTestDialog';
import {
  CATEGORIES, DAY_NUMBER, DAYS, GAME_GENRES, REGIONS, VERDICT_LABEL, diagnoseRetention, pct,
  type CategoryId, type Day, type Definition, type Diagnosis, type Platform, type PlannedTest, type Region, type RetentionInput, type RetentionReference, type Verdict,
} from '@/lib/retention/diagnose';
import { RetentionChart } from './RetentionChart';

export type DoctorMentor = { slug: string; name: string; avatar: string };
type Form = { category: CategoryId; genre: string; platform: Platform; definition: Definition; subscription: boolean; region: Region } & Record<Day | 'trialToPaid' | 'trialCancel24h' | 'firstRenewal', string>;
type Entry = { at: string; key: string; input: RetentionInput; score: number | null; values: Partial<Record<Day, number>> };

const STORE = 'sauce.retention-doctor.v1';
const HISTORY = 'sauce.roast-history.v1';
const SLUG = 'retention-doctor';
const BLANK: Form = { category: 'games', genre: '', platform: 'all', definition: 'classic', subscription: false, region: 'All', d1: '', d7: '', d30: '', d60: '', d90: '', trialToPaid: '', trialCancel24h: '', firstRenewal: '' };
const EXAMPLES: { name: string; form: Partial<Form> }[] = [
  { name: 'Puzzle game, iOS', form: { category: 'games', genre: 'Puzzle', platform: 'ios', d1: '27', d7: '6', d30: '1.2', subscription: false } },
  { name: 'Subscription fitness app', form: { category: 'health-fitness', platform: 'ios', d1: '29', d7: '11', d30: '3', subscription: true, region: 'US', trialToPaid: '24', trialCancel24h: '42', firstRenewal: '51' } },
];

const num = (s: string) => { const t = s.trim().replace(',', '.').replace('%', ''); return t === '' ? undefined : Number(t); };
function toInput(f: Form): RetentionInput {
  return { category: f.category, genre: f.category === 'games' && f.genre ? f.genre : undefined, platform: f.platform, definition: f.definition,
    d1: num(f.d1), d7: num(f.d7), d30: num(f.d30), d60: num(f.d60), d90: num(f.d90),
    subscription: f.subscription, region: f.region, ...(f.subscription ? { trialToPaid: num(f.trialToPaid), trialCancel24h: num(f.trialCancel24h), firstRenewal: num(f.firstRenewal) } : {}) };
}
function toForm(i: RetentionInput): Form {
  const s = (n?: number) => n === undefined ? '' : String(n);
  return { ...BLANK, category: i.category, genre: i.genre ?? '', platform: i.platform, definition: i.definition, subscription: i.subscription, region: i.region ?? 'All',
    d1: s(i.d1), d7: s(i.d7), d30: s(i.d30), d60: s(i.d60), d90: s(i.d90), trialToPaid: s(i.trialToPaid), trialCancel24h: s(i.trialCancel24h), firstRenewal: s(i.firstRenewal) };
}
const keyOf = (i: RetentionInput) => [i.category, i.genre ?? '', i.platform, i.definition].join('|');

// A return visit offers the last check saved in this browser.
function readStore() { try { return localStorage.getItem(STORE); } catch { return null; } }
function subscribeStore(onChange: () => void) { window.addEventListener('storage', onChange); return () => window.removeEventListener('storage', onChange); }
function readEntries(): Entry[] {
  try { const raw: unknown = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(raw) ? raw.filter((e): e is Entry => !!e && typeof e.key === 'string' && typeof e.at === 'string' && !!e.input) : []; } catch { return []; }
}
/** Saves this check in the browser and returns the previous one for the same app setup. */
function record(input: RetentionInput, d: Diagnosis): Entry | null {
  const entries = readEntries();
  const key = keyOf(input);
  const previous = entries.filter(e => e.key === key).at(-1) ?? null;
  const entry: Entry = { at: new Date().toISOString(), key, input, score: d.score, values: Object.fromEntries(DAYS.filter(x => input[x] !== undefined).map(x => [x, input[x]])) };
  try {
    localStorage.setItem(STORE, JSON.stringify([...entries, entry].slice(-30)));
    // The course reads the latest score per roast kind from the shared roast history.
    if (d.score !== null) {
      const rows: unknown = JSON.parse(localStorage.getItem(HISTORY) || '[]');
      localStorage.setItem(HISTORY, JSON.stringify([...(Array.isArray(rows) ? rows : []), { kind: 'retention', key, score: d.score, at: entry.at }].slice(-40)));
      window.dispatchEvent(new Event('sauce-course-change'));
    }
  } catch { /* storage blocked: the check just isn't kept */ }
  return previous;
}

function verdictText(v: Verdict, higherIsBetter = true) {
  if (higherIsBetter) return VERDICT_LABEL[v];
  return v === 'below' || v === 'bottom' ? 'Worse' : v === 'above' || v === 'top' ? 'Better' : VERDICT_LABEL[v];
}
// Verdicts already point the right way for "lower is better" rows: 'below' always means worse.
const tone = (v: Verdict) => v === 'above' || v === 'top' ? 'good' : v === 'around' ? 'even' : v === 'below' || v === 'bottom' ? 'bad' : 'info';

function Field({ label, value, onChange, hint, suffix = '%' }: { label: string; value: string; onChange: (v: string) => void; hint?: string; suffix?: string }) {
  return <label className="decision-field rd-field"><span>{label}</span>
    <div className="rd-input"><input inputMode="decimal" aria-label={`${label}, %`} value={value} onChange={e => onChange(e.target.value)} placeholder="—" />{suffix && <i aria-hidden="true">{suffix}</i>}</div>
    {hint && <small>{hint}</small>}</label>;
}

export function RetentionDoctor({ reference, roster, onboardingRoast }: { reference: RetentionReference; roster: DoctorMentor[]; onboardingRoast: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(BLANK);
  const [example, setExample] = useState('');
  const [result, setResult] = useState<{ input: RetentionInput; d: Diagnosis; previous: Entry | null } | null>(null);
  const [saving, setSaving] = useState<PlannedTest | null>(null);
  const stored = useSyncExternalStore(subscribeStore, readStore, () => null);
  const lastVisit = useMemo(() => stored === null ? null : readEntries().at(-1) ?? null, [stored]);
  const top = useRef<HTMLElement>(null);

  useEffect(() => { if (result) top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, [result]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm(f => ({ ...f, [k]: v })); setExample(''); };
  const preview = useMemo(() => diagnoseRetention(toInput(form), reference), [form, reference]);
  const cat = CATEGORIES.find(c => c.id === form.category)!;

  function run(e: React.FormEvent) {
    e.preventDefault();
    const input = toInput(form);
    const d = diagnoseRetention(input, reference);
    if (d.errors.length) { setResult(null); return; }
    const previous = record(input, d);
    setResult({ input, d, previous });
    trackToolAction('tool_interacted', SLUG);
  }

  return <>
    <div className="decision-examples" aria-label="Example curves">{EXAMPLES.map(x => <button key={x.name} type="button" aria-pressed={example === x.name} onClick={() => { setForm({ ...BLANK, ...x.form }); setExample(x.name); setResult(null); }}>{x.name}</button>)}</div>
    {lastVisit && !result && <p className="rd-return">Your last check was on {lastVisit.at.slice(0, 10)}{lastVisit.score !== null ? `, retention score ${lastVisit.score}` : ''}. <button type="button" onClick={() => { setForm(toForm(lastVisit.input)); setExample(''); }}>Load it</button> and enter this month’s numbers to see what changed.</p>}
    <div className="decision-workbench rd-workbench">
      <form className="decision-inputs" onSubmit={run} noValidate>
        <h2>Your retention</h2>
        <label className="decision-field"><span>Category</span>
          <select value={form.category} onChange={e => set('category', e.target.value as CategoryId)}>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
        <div className="decision-fields-two">
          {form.category === 'games' && <label className="decision-field"><span>Genre</span>
            <select value={form.genre} onChange={e => set('genre', e.target.value)}><option value="">Any</option>{GAME_GENRES.map(g => <option key={g}>{g}</option>)}</select></label>}
          <label className="decision-field"><span>Platform</span>
            <select value={form.platform} onChange={e => set('platform', e.target.value as Platform)}><option value="all">Both</option><option value="ios">iOS</option><option value="android">Android</option></select></label>
        </div>
        <fieldset className="rd-definition"><legend>How do you count a retained user?</legend>
          <label><input type="radio" name="definition" checked={form.definition === 'classic'} onChange={() => set('definition', 'classic')} /><span><b>Active on day N</b><small>Classic. What benchmarks use.</small></span></label>
          <label><input type="radio" name="definition" checked={form.definition === 'rolling'} onChange={() => set('definition', 'rolling')} /><span><b>Active on day N or later</b><small>Rolling, unbounded.</small></span></label>
        </fieldset>
        <div className="rd-days">
          <Field label="D1" value={form.d1} onChange={v => set('d1', v)} />
          <Field label="D7" value={form.d7} onChange={v => set('d7', v)} />
          <Field label="D30" value={form.d30} onChange={v => set('d30', v)} />
        </div>
        <details className="rd-more"><summary>Add D60 and D90</summary><div className="decision-fields-two">
          <Field label="D60" value={form.d60} onChange={v => set('d60', v)} /><Field label="D90" value={form.d90} onChange={v => set('d90', v)} /></div></details>
        <label className="rd-switch"><input type="checkbox" checked={form.subscription} onChange={e => set('subscription', e.target.checked)} /><span>Subscription app</span></label>
        {form.subscription && <div className="rd-sub">
          <Field label="Trial → paid" value={form.trialToPaid} onChange={v => set('trialToPaid', v)} hint="Optional. Trials that become a first payment." />
          <Field label="Trials cancelled within 24h" value={form.trialCancel24h} onChange={v => set('trialCancel24h', v)} hint="Optional. Auto-renew turned off on day one." />
          <Field label="First renewal" value={form.firstRenewal} onChange={v => set('firstRenewal', v)} hint="Optional. 100% minus month-1 paid churn." />
          <label className="decision-field"><span>Main region (trial → paid)</span>
            <select value={form.region} onChange={e => set('region', e.target.value as Region)}>{REGIONS.map(r => <option key={r} value={r}>{r === 'All' ? 'All regions' : r}</option>)}</select></label>
        </div>}
        {preview.errors.length > 0 && (form.d1 || form.d7 || form.d30) && <p className="decision-error" role="alert">{preview.errors[0]}</p>}
        <button type="submit" className="rd-run" disabled={preview.errors.length > 0}>Diagnose my retention</button>
        <p className="rd-privacy">No AI call. Your numbers stay in this browser.</p>
      </form>

      <div className="decision-results">
        {result ? <Report key={result.d.chatBrief} top={top} input={result.input} d={result.d} previous={result.previous} reference={reference} roster={roster} onboardingRoast={onboardingRoast}
          onSave={setSaving} onAsk={(mentors) => { trackToolAction('tool_exported', SLUG); if (stashTeamRoast(result.d.chatBrief, mentors)) router.push(teamRoastUrl(mentors[0])); }} />
          : <Empty category={cat.label} />}
      </div>
    </div>
    {saving && result && <SaveReplyTestDialog initial={testDraft(saving, result.d)} mentor={roster.find(m => m.slug === saving.mentors[0])?.name ?? 'your mentor'} team={saving.mentors.filter(s => roster.some(m => m.slug === s))} origin="From your Retention Doctor" onClose={() => setSaving(null)} />}
  </>;
}

function testDraft(t: PlannedTest, d: Diagnosis): Partial<AppMemory> {
  return { kind: 'experiment', status: 'planned', title: t.title.slice(0, 140),
    detail: [t.change, `Why: ${t.why}`, `Guardrail: ${t.guardrail}.`, `Sources: ${t.sources.map(s => `${s.who}, ${s.url}`).join('; ')}`].join('\n\n').slice(0, 1800),
    metric: t.metric, baseline: `${d.points.map(p => `D${DAY_NUMBER[p.day]} ${pct(p.you)}`).join(', ')}${d.subscription.length ? ' · ' + d.subscription.map(s => `${s.label} ${pct(s.you)}`).join(', ') : ''} (Retention Doctor, ${new Date().toISOString().slice(0, 10)})`,
    evidence: d.headline.slice(0, 600) };
}

function Empty({ category }: { category: string }) {
  return <section className="rd-empty" aria-label="What you will get">
    <p className="decision-kicker">What you get</p>
    <h2>Your curve against published benchmarks for {category.toLowerCase()} apps.</h2>
    <ol><li><b>Where you stand</b> at D1, D7 and D30, with the source, year and statistic.</li><li><b>Where users leak</b>: first session, the first week, the habit, the trial or the first renewal.</li><li><b>Three tests</b> from founders who fixed the same leak, ready to save.</li></ol>
  </section>;
}

function Report({ top, input, d, previous, reference, roster, onboardingRoast, onSave, onAsk }: {
  top: React.RefObject<HTMLElement | null>; input: RetentionInput; d: Diagnosis; previous: Entry | null; reference: RetentionReference; roster: DoctorMentor[]; onboardingRoast: boolean;
  onSave: (t: PlannedTest) => void; onAsk: (mentors: string[]) => void;
}) {
  const sources = d.sourceIds.map(id => reference.sources[id]).filter(Boolean);
  // One mentor per test first (the lead voice on that leak), then the rest, up to three.
  const known = (s: string) => roster.some(m => m.slug === s);
  const team = [...new Set([...d.tests.map(t => t.mentors.find(known)).filter((s): s is string => !!s), ...d.tests.flatMap(t => t.mentors).filter(known)])].slice(0, 3);
  // Name every segment the line is drawn from: a category D1 can sit next to all-vertical D7 and D30.
  const benchLabel = [...new Set(d.points.flatMap(p => p.bench ? [p.bench.label] : []))].join(' · ') || 'Benchmark';
  const fallbacks = [...new Set(d.points.map(p => p.bench?.fallback).filter(Boolean))];
  const changes = previous ? DAYS.filter(x => input[x] !== undefined && previous.values[x] !== undefined).map(x => ({ day: x, delta: input[x]! - previous.values[x]! })) : [];
  const scoreDelta = previous && previous.score !== null && d.score !== null ? d.score - previous.score : null;

  return <article className="rd-report" aria-label="Retention diagnosis">
    <header ref={top} tabIndex={-1} className="decision-summary rd-summary">
      <p className="decision-kicker">{d.comparable ? 'Diagnosis' : 'Not compared'}</p>
      <h2 className="rd-headline">{d.headline}</h2>
      {d.score !== null && <p className="rd-score"><strong>{d.score}</strong><span>retention score · 50 = the benchmark median</span></p>}
      {previous && <p className="rd-change">Since your check on {previous.at.slice(0, 10)}: {changes.map(c => `D${DAY_NUMBER[c.day]} ${c.delta >= 0 ? '+' : '−'}${Math.abs(Math.round(c.delta * 10) / 10)} pts`).join(', ') || 'no comparable points'}{scoreDelta !== null ? `; score ${scoreDelta >= 0 ? '+' : '−'}${Math.abs(scoreDelta)}` : ''}.</p>}
      {d.warnings.map(w => <p key={w} className="rd-warn">{w}</p>)}
    </header>

    {d.refusal && <section className="rd-refusal" role="note"><h3>Different definitions, so no comparison</h3><p>{d.refusal}</p></section>}

    <RetentionChart points={d.points} benchLabel={benchLabel} />

    {d.comparable && <div className="decision-table rd-table" tabIndex={0} role="region" aria-label="You against the benchmarks"><table>
      <thead><tr><th>Day</th><th>You</th><th>Benchmark</th><th>Verdict</th></tr></thead>
      <tbody>{d.points.map(p => <tr key={p.day}><td>D{DAY_NUMBER[p.day]}</td><td><b>{pct(p.you)}</b></td>
        <td>{p.bench ? <>{p.bench.printed}<small>{p.bench.label} · {p.bench.stat} · {reference.sources[p.bench.sourceId].publisher} {reference.sources[p.bench.sourceId].publishedAt.slice(0, 4)}</small></> : <small>No published benchmark for this day</small>}</td>
        <td><span className={`rd-pill rd-${tone(p.verdict)}`}>{VERDICT_LABEL[p.verdict]}</span></td></tr>)}
        {d.context.length > 0 && <tr className="rd-context-head"><td colSpan={4}>Other published benchmarks, for context: not used for the verdict</td></tr>}
        {d.context.map((c, i) => <tr key={'c' + i} className="rd-context"><td>D{DAY_NUMBER[c.day]}</td><td>{pct(c.you)}</td><td>{pct(c.value)}<small>{c.label} · {reference.sources[c.sourceId].publisher}</small></td><td><span className={`rd-pill rd-${tone(c.verdict)}`}>{VERDICT_LABEL[c.verdict]}</span></td></tr>)}
      </tbody></table></div>}
    {fallbacks.map(f => <p key={f} className="rd-note">{f}</p>)}

    {d.subscription.length > 0 && <div className="decision-table rd-table" tabIndex={0} role="region" aria-label="Subscription benchmarks"><table>
      <thead><tr><th>Subscription</th><th>You</th><th>Benchmark</th><th>Verdict</th></tr></thead>
      <tbody>{d.subscription.map(s => <tr key={s.id}><td>{s.label}</td><td><b>{pct(s.you)}</b></td><td>{s.bench}<small>{reference.sources[s.sourceId].publisher}, {reference.sources[s.sourceId].title}</small></td>
        <td><span className={`rd-pill rd-${tone(s.verdict)}`}>{verdictText(s.verdict, s.higherIsBetter)}</span></td></tr>)}</tbody></table></div>}

    {d.tests.length > 0 && <section className="rd-tests">
      <div className="rd-tests-head"><div><p className="decision-kicker">Three tests, in order</p><h3>Fix the biggest leak first.</h3></div>
        {team.length > 0 && <button type="button" className="rd-ask" onClick={() => onAsk(team)}>Continue with {team.map(s => { const n = roster.find(m => m.slug === s)!.name; return /^(Adapty|AppsFlyer)\b/.test(n) ? n : n.split(' ')[0]; }).join(', ')} →</button>}</div>
      <ol>{d.tests.map(t => <li key={t.stage} className={`rd-test rd-test-${t.status}`}>
        <div className="rd-test-top"><span className="rd-rank">{t.rank}</span><div><p className="rd-stage">{t.label} · {t.where}{t.status === 'leak' ? ' · leak' : d.leaks.find(l => l.stage === t.stage)!.gap > 0 ? ' · slightly behind' : ' · at or above benchmark'}</p><h4>{t.title}</h4></div></div>
        <p className="rd-why">{t.why}</p>
        <p>{t.change}</p>
        <p className="rd-measure"><b>Measure</b> {t.metric}. <b>Guardrail</b> {t.guardrail}.</p>
        <ul className="rd-sources">{t.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.who}: {s.title}</a> <span>({s.date.slice(0, 7)})</span><p>{s.point}</p></li>)}</ul>
        <div className="rd-test-actions"><button type="button" onClick={() => onSave(t)}>Save as a test</button>
          {t.stage === 'first-session' && onboardingRoast && <Link href="/tools/onboarding-roast">Roast your onboarding →</Link>}</div>
      </li>)}</ol>
    </section>}

    {sources.length > 0 && <details className="rd-sourcebox"><summary>Sources and limits</summary>
      {sources.map(s => <div key={s.id}><p><a href={s.url} target="_blank" rel="noopener noreferrer">{s.publisher}, {s.title}</a> · {s.publishedAt}</p>
        <p><b>Data</b> {s.dataPeriod} {s.sample}</p><p><b>Statistic</b> {s.statistic}</p><p><b>Definition</b> {s.definition}</p><p><b>Limits</b> {s.limits}</p></div>)}
      <p className="rd-note">Benchmarks describe other apps; they are not targets or forecasts. Checked {reference.checkedAt}.</p>
    </details>}
  </article>;
}
