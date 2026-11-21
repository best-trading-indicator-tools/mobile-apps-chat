'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ImageAttachment } from '@/lib/chat-types';
import type { AppMemory } from '@/lib/app-memory';
import { stashTeamRoast, teamRoastUrl } from '@/lib/roast-entry';
import { trackToolAction } from '@/lib/datafast-browser';
import type { HookCard, RoastComparison, RoastResult } from '@/lib/roast/types';
import { SaveReplyTestDialog } from '@/components/SaveReplyTestDialog';
import { Avatar } from '@/components/Avatar';
import { RoastExtrasBlock } from './RoastLocalization';

export type RoastMentor = { slug: string; name: string; avatar: string };
const HISTORY = 'sauce.roast-history.v1';
export type HistoryRow = { kind: string; key: string; score: number; at: string };

/** Records a finished roast in this browser and returns the previous score for the same app or paywall. */
export function recordRoast(result: RoastResult, key: string): HistoryRow | null {
  if (!key) return null;
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(HISTORY) || '[]');
    const list = (Array.isArray(rows) ? rows : []).filter((r): r is HistoryRow => !!r && typeof r.score === 'number' && typeof r.key === 'string');
    const previous = list.filter(r => r.kind === result.kind && r.key === key).at(-1) ?? null;
    localStorage.setItem(HISTORY, JSON.stringify([...list, { kind: result.kind, key, score: result.score, at: result.checkedAt }].slice(-40)));
    return previous;
  } catch { return null; }
}

/** First names, unless two would read the same ("Adapty, Adapty"): then full names. */
const teamNames = (mentors: RoastMentor[]) => {
  const first = mentors.map(m => m.name.split(' ')[0]);
  const names = new Set(first).size === first.length ? first : mentors.map(m => m.name);
  return names.join(', ').replace(/, ([^,]*)$/, ' and $1');
};
const tone = (score: number) => score >= 75 ? 'good' : score >= 50 ? 'mid' : 'low';
const VERDICT: Record<RoastComparison['verdict'], string> = { ahead: 'Ahead', even: 'On par', behind: 'Behind', match: 'Like top apps', split: 'Top apps split', differs: 'Unlike top apps', info: '' };

function ScoreRing({ score }: { score: number }) {
  const r = 52, c = 2 * Math.PI * r;
  return <div className={`roast-ring roast-${tone(score)}`} role="img" aria-label={`Sauce Score ${score} out of 100`}>
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r={r} className="roast-ring-track" />
      <circle cx="60" cy="60" r={r} className="roast-ring-value" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - score / 100) }} /></svg>
    <span><strong>{score}</strong><small>/100</small></span>
  </div>;
}

export function RoastReport({ result, roster, shots, images, previous, onAgain }: {
  result: RoastResult; roster: RoastMentor[]; shots: { src: string; label: string }[]; images?: ImageAttachment[]; previous: HistoryRow | null; onAgain: () => void;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const top = useRef<HTMLElement>(null);
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, [result.id]);
  const mentors = result.mentors.map(slug => roster.find(m => m.slug === slug)).filter((m): m is RoastMentor => !!m);
  const tool = TOOL[result.kind];
  const slug = SLUG[result.kind];
  const scored = result.comparisons.filter(c => c.verdict !== 'info');
  const info = result.comparisons.filter(c => c.verdict === 'info');
  const delta = previous ? result.score - previous.score : null;
  const sourceById = new Map(result.sources.map(s => [s.id, s]));

  function askMentors() {
    trackToolAction('tool_exported', slug);
    stashTeamRoast(result.chatBrief, mentors.map(m => m.slug), (images ?? []).slice(0, 3));
    router.push(teamRoastUrl(mentors[0]?.slug));
  }
  const test: Partial<AppMemory> = {
    kind: 'experiment', status: 'planned', title: result.leak.issue.slice(0, 140) || `Fix from the ${tool}`,
    detail: [result.leak.fix, result.actions.testNext && `Test next: ${result.actions.testNext}`].filter(Boolean).join('\n\n').slice(0, 1800),
    metric: result.kind === 'app-store' ? 'Product page conversion rate (App Store Connect)' : result.kind === 'onboarding' ? 'Day-1 return rate of new users (guardrail: onboarding completion)' : result.kind === 'hook' ? '3-second hold rate and views per post, same video, two hooks' : 'Paywall view → trial start or purchase',
    baseline: `Sauce Score ${result.score}/100 on ${result.checkedAt.slice(0, 10)}`, evidence: result.verdict.slice(0, 600),
  };

  return <article className="roast-report" aria-label={`${tool} result`}>
    <header ref={top} tabIndex={-1} className="roast-hero-card">
      <div className="roast-subject">
        {result.subject.icon && <>
          {/* eslint-disable-next-line @next/next/no-img-element -- App Store icon */}
          <img src={result.subject.icon} alt="" width={56} height={56} />
        </>}
        <div><p className="roast-kicker">{tool}</p><h2>{result.subject.name}</h2><p>{result.subject.detail}</p></div>
      </div>
      <div className="roast-score-row">
        <ScoreRing score={result.score} />
        <div className="roast-score-copy">
          <p className="roast-verdict">{/^["“]/.test(result.verdict) ? result.verdict : `“${result.verdict}”`}</p>
          <dl className="roast-parts">
            <div><dt>Measured against {result.peerSet.count} top {result.kind === 'hook' ? 'hooks' : 'apps'}</dt><dd><span style={{ width: `${result.scoreParts.evidence}%` }} />{result.scoreParts.evidence}</dd></div>
            <div><dt>Review of your {result.kind === 'app-store' ? 'listing' : result.kind === 'hook' ? 'hook' : 'screens'}</dt><dd><span style={{ width: `${result.scoreParts.review}%` }} />{result.scoreParts.review}</dd></div>
          </dl>
          {previous && delta !== null && <p className={`roast-delta ${delta >= 0 ? 'up' : 'down'}`}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta)} since your last roast ({previous.score} on {previous.at.slice(0, 10)})</p>}
        </div>
      </div>
    </header>

    {result.leak.issue && <section className="roast-leak">
      <p className="roast-kicker">Biggest leak</p>
      <h3>{result.leak.issue}</h3>
      <div className="roast-leak-grid">{result.leak.why && <div><h4>Why it costs you</h4><p>{result.leak.why}</p></div>}<div className="roast-leak-fix"><h4>Do this</h4><p>{result.leak.fix}</p></div></div>
    </section>}

    <section className="roast-compare">
      <div className="roast-section-head"><div><p className="roast-kicker">Judged against proof</p><h3>You vs {result.peerSet.label.charAt(0).toLowerCase() + result.peerSet.label.slice(1)}</h3></div></div>
      <div className="roast-table" role="table" aria-label="Comparison with the reference apps">
        <div role="row" className="roast-table-head"><span role="columnheader">Criterion</span><span role="columnheader">You</span><span role="columnheader">Top apps</span><span role="columnheader">Verdict</span></div>
        {scored.map(c => <div role="row" key={c.id} className={`roast-row roast-${c.verdict}`}>
          <span role="cell">{c.label}</span><span role="cell" className="roast-you">{c.you}</span><span role="cell">{c.peers}</span>
          <span role="cell"><b className="roast-pill">{VERDICT[c.verdict]}</b></span>
        </div>)}
        {info.map(c => <div role="row" key={c.id} className="roast-row roast-info">
          <span role="cell">{c.label}</span><span role="cell" className="roast-you">{c.you}</span><span role="cell">{c.peers}</span><span role="cell"><b className="roast-pill">For context</b></span>
        </div>)}
      </div>
      <p className="roast-credit">Source: {result.peerSet.credit.replace(/\.$/, '')}, checked {result.peerSet.checkedAt.slice(0, 10)}. What top apps do is a pattern, not proof that it causes their revenue.</p>
    </section>

    <RoastExtrasBlock result={result} />

    {(shots.length > 0 || result.peers.length > 0) && <section className="roast-wall">
      <div className="roast-section-head"><div><p className="roast-kicker">Side by side</p><h3>{result.kind === 'app-store' ? 'Your screenshots, then the leaders’ first screenshot' : result.kind === 'onboarding' ? 'Your first session, then Duolingo’s' : 'Your paywall, then the ones making money'}</h3></div></div>
      <div className="roast-strip">
        {shots.map((s, i) => {
          const slot = result.slots.find(x => x.slot === i + 1);
          return <figure key={s.src + i} className="roast-shot roast-mine">
            {/* eslint-disable-next-line @next/next/no-img-element -- user's own screens */}
            <img src={s.src} alt={s.label} loading="lazy" />
            <figcaption><b>{s.label}</b>{slot && result.kind === 'app-store' && <em className={`roast-slot roast-slot-${slot.verdict}`}>{slot.verdict}</em>}{slot && result.kind === 'onboarding' && slot.headline && <em className="roast-slot">{slot.headline}</em>}{slot && <span>{slot.reason}</span>}</figcaption>
          </figure>;
        })}
        {shots.length > 0 && result.peers.length > 0 && <div className="roast-divider" aria-hidden="true"><span>Top apps</span></div>}
        {result.peers.map(p => <figure key={p.name + p.image} className="roast-shot">
          <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} (opens in a new tab)`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- reference screenshots */}
            <img src={p.image} alt={`${p.name} ${result.kind === 'app-store' ? 'first App Store screenshot' : 'paywall'}`} loading="lazy" width={p.width} height={p.height} />
          </a>
          <figcaption>{p.closest && <em className="roast-closest">Closest to yours</em>}<b>{p.name}</b><span>{p.caption}</span>{p.facts.map(f => <span key={f}>{f}</span>)}</figcaption>
        </figure>)}
      </div>
    </section>}

    {result.hook && <HookSection report={result.hook} />}

    <section className="roast-sections">
      <div className="roast-section-head"><div><p className="roast-kicker">The roast</p><h3>Line by line</h3></div></div>
      <ol className="roast-lines">{result.sections.map(s => <li key={s.id} className={`roast-line roast-${tone(s.score * 10)}`}>
        <div className="roast-line-score" aria-label={`${s.score} out of 10`}><b>{s.score}</b><i style={{ width: `${s.score * 10}%` }} /></div>
        <div className="roast-line-body">
          <h4>{s.title}</h4>
          <p className="roast-punch">{s.roast}</p>
          {s.fix && <p className="roast-do"><span aria-hidden="true">→</span>{s.fix}</p>}
          {s.sources.length > 0 && <p className="roast-via">via {s.sources.map(id => sourceById.get(id)).filter((src, i, all) => !!src && all.findIndex(x => x?.who === src.who) === i).map((src, i) => <span key={src!.id}>{i ? ', ' : ''}<a href={src!.url} target="_blank" rel="noopener noreferrer" title={src!.title}>{src!.who}</a></span>)}</p>}
        </div>
      </li>)}</ol>
    </section>

    <section className="roast-actions" aria-label="What to do next">
      <div><span>Fix now</span><p>{result.actions.fixNow}</p></div>
      <div><span>Test next</span><p>{result.actions.testNext}</p></div>
      <div><span>Ignore for now</span><p>{result.actions.ignore}</p></div>
    </section>

    <section className="roast-next">
      <div className="roast-next-copy">
        <div className="roast-faces" aria-hidden="true">{mentors.map((m, i) => <Avatar key={m.slug} src={m.avatar} name={m.name} size={48} className={i ? '-ml-3' : ''} />)}</div>
        <h3>Take it to {teamNames(mentors) || 'the mentors'}.</h3>
        <p>The AI mentors behind these sources get your score, the leak and {images?.length ? 'your screenshots' : 'your link'}. Ask what to change first, or argue with the roast.</p>
      </div>
      <div className="roast-next-buttons">
        <button type="button" className="roast-primary" onClick={askMentors}>Continue with the mentors</button>
        <button type="button" className="roast-secondary" onClick={() => { setSaving(true); trackToolAction('tool_saved', slug); }}>Save the fix as a test</button>
        <button type="button" className="roast-ghost" onClick={onAgain}>Roast another</button>
      </div>
    </section>

    {result.sources.length > 0 && <details className="roast-sources"><summary>Sources the roast cites ({result.sources.length})</summary>
      <ul>{result.sources.map(s => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a><span>{s.who}{s.date ? ` · ${s.date.slice(0, 10)}` : ''}</span></li>)}</ul>
      <p>AI roast written from these notes and the comparison above. The mentors did not review your app themselves.</p>
    </details>}
    {saving && <SaveReplyTestDialog initial={test} mentor={mentors[0]?.name ?? 'your mentor'} team={mentors.map(m => m.slug)} origin={`From your ${tool}`} onClose={() => setSaving(false)} />}
  </article>;
}

const TOOL: Record<RoastResult['kind'], string> = { 'app-store': 'App Store Roast', paywall: 'Paywall Roast', hook: 'Hook Roast', onboarding: 'Onboarding Roast' };
const SLUG: Record<RoastResult['kind'], string> = { 'app-store': 'app-store-roast', paywall: 'paywall-roast', hook: 'hook-roast', onboarding: 'onboarding-roast' };
const views = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n);

const appName = (brand: string) => brand.split(/\s[-–—:]\s|:\s/)[0];
/** A viral hook as its real first frame (the line is on screen), views underneath; the user's hook as text. */
function HookTile({ card, mine }: { card: HookCard; mine?: boolean }) {
  if (!mine && card.image) return <a className="hk-card roast-hook-card" href={card.url} target="_blank" rel="noopener noreferrer" aria-label={`“${card.hook}”, ${views(card.views)} views, ${appName(card.brand)} (opens the video on ${card.platform})`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- stored first frame of the video */}
    <img src={card.image} alt="" width={270} height={480} loading="lazy" />
    <span className="hk-views">{views(card.views)}</span><span className="hk-app">{appName(card.brand)}</span>
  </a>;
  return <figure className={`roast-hook-tile${mine ? ' roast-hook-you' : ''}`}>
    <span className="roast-hook-caption">{card.hook}</span>
    <figcaption>{mine ? 'You' : <><span><b>{views(card.views)}</b> views</span><small>{appName(card.brand)}</small></>}</figcaption>
  </figure>;
}

/** Twin hooks: one account, one app, one format, best line against worst line, with the repost spread beside it. */
function TwinBlock({ twin }: { twin: NonNullable<NonNullable<RoastResult['hook']>['twin']> }) {
  const side = (l: typeof twin.best, tone: string) => <a className={`roast-twin-side ${tone}`} href={l.url} target="_blank" rel="noopener noreferrer">
    {l.image
      // eslint-disable-next-line @next/next/no-img-element -- stored first frame of the video
      ? <img className="roast-hook-frame" src={l.image} alt={l.hook} width={270} height={480} loading="lazy" />
      : <span className="roast-hook-caption">{l.hook}</span>}
    <q>{l.hook}</q><b>{views(l.views)}</b>{l.posts > 1 && <small>median of {l.posts} posts</small>}</a>;
  const noisy = twin.repost && twin.repost.spread >= twin.gap;
  return <div className="roast-twin">
    <h3 className="roast-subhead">Same creator, same app, new hook</h3>
    <p className="roast-twin-who">@{twin.creator} · {appName(twin.brand)}{twin.sameCategory ? '' : ` · ${twin.category}`}</p>
    <div className="roast-twin-pair">{side(twin.best, 'win')}<span className="roast-twin-gap">{twin.gap}×</span>{side(twin.worst, 'lose')}</div>
    <p className="roast-credit">{twin.repost ? `Same line reposted here: ${views(twin.repost.min)}–${views(twin.repost.max)} (${twin.repost.spread}×)${noisy ? '. Post a hook twice before judging it.' : '.'} ` : ''}Median over {twin.summary.accounts} creators: {twin.summary.medianGap}×.</p>
  </div>;
}

/** Hook Roast: the user's hook beside the closest viral hooks, then three rewrites tied to a real hook. */
function HookSection({ report }: { report: NonNullable<RoastResult['hook']> }) {
  return <section className="roast-wall roast-hooks">
    <div className="roast-section-head"><div><p className="roast-kicker">Side by side</p><h3>Closest hooks that went viral</h3></div></div>
    {report.source === 'caption' && <p className="roast-credit">Read from the TikTok caption. Paste the spoken first line for a sharper roast.</p>}
    <div className="roast-strip">
      <HookTile mine card={{ hook: report.text, brand: '', views: 0, platform: '', postedAt: '', url: '', type: report.type, evidence: 'measured' }} />
      <div className="roast-divider" aria-hidden="true"><span>Viral</span></div>
      {report.closest.map(c => <HookTile key={c.url} card={c} />)}
    </div>
    {report.twin && <TwinBlock twin={report.twin} />}
    {report.rewrites.length > 0 && <>
      <h3 className="roast-subhead">Three rewrites</h3>
      <ol className="roast-rewrites">{report.rewrites.map(r => <li key={r.text}>
        <p>“{r.text}”</p>
        <span>{r.ref ? <>like <a href={r.ref.url} target="_blank" rel="noopener noreferrer">{appName(r.ref.brand)}, {views(r.ref.views)}</a></> : r.pattern}</span>
      </li>)}</ol>
    </>}
    {report.claims.length > 0 && <details className="roast-claims"><summary>Hooks practitioners shared on X this month (their numbers, not measured)</summary>
      <ul>{report.claims.map(c => <li key={c.url + c.hook}><q>{c.hook}</q><span>{c.brand} · {views(c.views)} views per <a href={c.url} target="_blank" rel="noopener noreferrer">{c.who}</a></span></li>)}</ul>
    </details>}
  </section>;
}

const STAGES: Record<RoastResult['kind'], string[]> = {
  'app-store': ['Reading your listing', 'Pulling today’s top grossing apps in your category', 'Reading their first screenshots', 'Comparing you, line by line', 'Writing the roast'],
  hook: ['Reading your hook', 'Lining it up with the most-viewed app hooks in your category', 'Finding the closest viral hooks', 'Writing the roast and three rewrites'],
  onboarding: ['Reading your screens in order', 'Finding the first real value and every ask before it', 'Lining it up with the top 50 apps in your category', 'Writing the roast'],
  paywall: ['Reading every step of your paywall', 'Lining it up with the top earners in your category', 'Checking prices, trials and defaults against 2026 benchmarks', 'Writing the roast'],
};
export function RoastProgress({ kind }: { kind: RoastResult['kind'] }) {
  const [step, setStep] = useState(0);
  const stages = STAGES[kind];
  useEffect(() => { const t = setInterval(() => setStep(s => Math.min(s + 1, stages.length - 1)), 4200); return () => clearInterval(t); }, [stages.length]);
  return <div className="roast-progress" role="status" aria-live="polite">
    <ol>{stages.map((s, i) => <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}><span aria-hidden="true" />{s}</li>)}</ol>
    <p>Usually 15 to 40 seconds. Keep this tab open.</p>
  </div>;
}
