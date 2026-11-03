'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { MODES, type ModeId } from '@/lib/mode-catalog';
import { MIN_FOLLOWUP_CHATS, mentorQuestionCounts, shortDate, type mentorTrends, type reportDetails } from '@/lib/public-stats';

export type Mentor = { slug: string; name: string; avatar: string };
type Details = ReturnType<typeof reportDetails>;
type Trends = ReturnType<typeof mentorTrends>;
const fmt = (n: number) => n.toLocaleString('en-US');
const percent = (n: number, total: number) => Math.round(100 * n / total) + '%';
const modeColors: Record<ModeId, string> = { normal: '#e4cfab', roast: '#ff8c67', deep: '#ab9de6', unhinged: '#efbc55', angry: '#da6368', drama: '#e0a4bc', conspiracy: '#98b06b', hype: '#77bcc7' };
const questions = (n: number) => fmt(n) + (n === 1 ? ' question' : ' questions');

export function Spark({ values }: { values: (number | null)[] }) {
  const peak = Math.max(1, ...values.map(v => v ?? 0));
  const points = values.flatMap((v, i) => v === null ? [] : [[3 + i * 8, 20 - v / peak * 16]]);
  const last = points.at(-1);
  return <svg className="index-spark" viewBox="0 0 56 24" role="img" aria-label={'Last seven complete UTC days: ' + values.map(v => v ?? 'untracked').join(', ')}>
    <path d="M2 21h51" stroke="#51463b" strokeDasharray="2 2" />
    <polyline points={points.map(p => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    {last && <circle cx={last[0]} cy={last[1]} r="2" fill="currentColor" />}
  </svg>;
}

export function RisingMentors({ report, names }: { report: Trends; names: Map<string, Mentor> }) {
  return <div className="index-rising"><h3>Rising mentors <span aria-hidden="true">↗</span></h3>
    {!report.ready ? <p>Weekly gains unlock {shortDate(report.readyOn)}, after two full weeks of tracking.</p>
    : !report.rising.length ? <p>No mentor gained messages over the previous seven days.</p>
    : <><p>{shortDate(report.from)} – {shortDate(report.to)} vs. the previous seven days.</p>
      <ul>{report.rising.slice(0,3).map(([slug,t]) => <li key={slug}><strong>{names.get(slug)?.name ?? slug}</strong><span>{t.previous} → {t.current}</span><b>+{fmt(t.gain)}</b></li>)}</ul></>}
  </div>;
}

function PanelHeading({ number, label, title, children }: { number: string; label: string; title: string; children: React.ReactNode }) {
  return <div className="index-panel-heading"><div className="index-code">{number} <i>/</i> {label}</div><h2>{title}</h2><p>{children}</p></div>;
}

function MentorCount({ details }: { details: Details }) {
  const { total, solo, multiple, groups } = mentorQuestionCounts(details.sizes);
  return <section className="index-panel"><PanelHeading number="03" label="Team size" title="One mentor or several?">
    {total ? questions(total) + ' in this period, including follow-ups.' : 'No questions recorded in this period.'}
  </PanelHeading>
    {total > 0 && <div className="index-detail-body">
      <dl className="index-question-counts">
        {[{ label: 'Sent to one mentor', count: solo }, { label: 'Sent to two or more mentors', count: multiple }].map(({ label, count }) =>
          <div key={label}><dt>{label}</dt><dd>{questions(count)}<span className="index-question-track" aria-hidden="true"><i style={{ width: (100 * count / total) + '%' }} /></span></dd>
          </div>)}
      </dl>
      {groups.length > 0 && <details className="index-samples index-team-sizes"><summary>See group sizes</summary>
        <ul>{groups.map(([size, count]) => <li key={size}><span>{size} mentors</span><b>{questions(count)}</b></li>)}</ul>
      </details>}
    </div>}
  </section>;
}

function SpiceMeter({ details }: { details: Details }) {
  const modes = MODES.map(mode => ({ ...mode, count: details.modes[mode.id] ?? 0 })).filter(m => m.count).sort((a,b) => b.count - a.count);
  const total = modes.reduce((n,m) => n + m.count, 0);
  return <section className="index-panel"><PanelHeading number="04" label="Conversation modes" title="The spice meter">The tone builders choose when they send a message.</PanelHeading>
    <div className="index-detail-body">{total ? <>
      <div className="index-statline"><strong>{percent(modes[0].count,total)}</strong><span>in {modes[0].label} mode</span></div>
      <div className="index-segments" aria-hidden="true">{modes.map(m => <i key={m.id} style={{ flex: m.count, background: modeColors[m.id] }} />)}</div>
      <p className="index-caption">{fmt(total)} messages across {modes.length} {modes.length === 1 ? 'mode' : 'modes'}.</p>
      <div className="index-legend-list">{modes.map(m => <span key={m.id}><i style={{ background: modeColors[m.id] }} />{m.label} <b>{fmt(m.count)}</b></span>)}</div>
    </> : <p className="index-detail-empty">No message modes recorded in this window.</p>}</div></section>;
}

function DuoRow({ pair, count, roster }: { pair: [Mentor, Mentor]; count?: number; roster: Mentor[] }) {
  const [host, guest] = pair;
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(false);
  async function open() {
    if (opening) return;
    setOpening(true); setError(false);
    try {
      const [{ getChatHistory }, { getAppProfiles }] = await Promise.all([import('@/components/chat-history-store'), import('@/components/app-profile-store')]);
      const history = getChatHistory(roster.map(m => m.slug));
      const chat = history.create(host.slug, 'normal', getAppProfiles().getSnapshot().defaultId);
      history.update(host.slug, chat.id, { messages: [], draft: '', mode: 'normal', mentorSlugs: [guest.slug] });
      router.push('/chat/' + host.slug + '?chat=' + chat.id);
    } catch { setOpening(false); setError(true); }
  }
  return <div className="index-duo-row"><div className="index-portraits">{pair.map(m => <Avatar key={m.slug} name="" src={m.avatar} size={32} />)}</div>
    <div className="index-duo-name"><strong>{host.name} <i>+</i> {guest.name}</strong><small>{count === undefined ? 'Suggested from individual message counts' : fmt(count) + (count === 1 ? ' shared chat' : ' shared chats')}</small></div>
    <button onClick={open} disabled={opening} aria-label={'Ask this duo: ' + host.name + ' and ' + guest.name}>{opening ? 'Opening…' : 'Ask this duo ↗'}</button>
    {error && <span role="status">Couldn’t open this chat. Try again.</span>}</div>;
}

export function UsageBreakdowns({ details, roster, names, suggested }: { details: Details; roster: Mentor[]; names: Map<string,Mentor>; suggested: Mentor[] }) {
  const duos = Object.entries(details.pairs).sort(([a,x],[b,y]) => y - x || a.localeCompare(b)).flatMap(([key,count]) => {
    const [a,b] = key.split('|').map(slug => names.get(slug));
    return a && b ? [{ key, pair: [a,b] as [Mentor,Mentor], count }] : [];
  });
  return <div className="index-detail-grid">
    <MentorCount details={details} /><SpiceMeter details={details} />
    <section className="index-panel"><PanelHeading number="05" label="Collaborations" title="Mentor duos">Pairs invited to the same round, counted once per chat.</PanelHeading>
      <div className="index-detail-body">
        {duos.length ? duos.slice(0,5).map(row => <DuoRow key={row.key} pair={row.pair} count={row.count} roster={roster} />) : <>
          <p className="index-detail-empty">No shared chats recorded in this window. Pair tracking began Nov 3.</p>
          {suggested.length >= 2 && <DuoRow pair={[suggested[0],suggested[1]]} roster={roster} />}
        </>}
        <p className="index-caption">Starting a duo uses your connected AI provider.</p>
      </div></section>
    <section className="index-panel"><PanelHeading number="06" label="Conversation depth" title="Who gets a follow-up?">A second question to the same chat within 24 hours.</PanelHeading>
      <div className="index-detail-body">
        {details.chats > 0 ? <div className="index-statline"><strong>{percent(details.followed,details.chats)}</strong><span>{fmt(details.followed)} of {fmt(details.chats)} eligible chats</span></div>
          : <p className="index-detail-empty">Tracking began Nov 3. Each start-day group gets a full 24 hours to return before its results appear.</p>}
        {details.eligible.length > 0 && <ol className="index-follow-list">{details.eligible.slice(0,5).map(row => <li key={row.slug}><strong>{names.get(row.slug)?.name ?? row.slug}</strong>
          <span>{fmt(row.followed)} of {fmt(row.chats)}</span><b>{percent(row.followed,row.chats)}</b></li>)}</ol>}
        {details.samples.length > 0 && <details className="index-samples"><summary>Sample sizes by mentor</summary>
          <ul>{[...details.samples].sort((a,b) => (names.get(a.slug)?.name ?? a.slug).localeCompare(names.get(b.slug)?.name ?? b.slug)).map(s =>
            <li key={s.slug}><span>{names.get(s.slug)?.name ?? s.slug}</span><b>{fmt(s.chats)} {s.chats === 1 ? 'chat' : 'chats'}</b></li>)}</ul></details>}
        <p className="index-caption">{details.pending > 0 && <>{fmt(details.pending)} {details.pending === 1 ? 'chat is' : 'chats are'} still in the observation window. </>}
          Mentors enter the ranking after {MIN_FOLLOWUP_CHATS} eligible chats each.</p>
      </div></section>
  </div>;
}
