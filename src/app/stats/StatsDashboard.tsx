'use client';

import Link from '@/components/Link';
import { useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { activityWindow, mentorTrends, reportDay, reportDetails, periodStart, periodTotals, shortDate, type Interval, type StatsSnapshot } from '@/lib/public-stats';

import { RisingMentors, Spark, UsageBreakdowns, type Mentor } from './UsageBreakdowns';
const intervals: Interval[] = ['Daily', 'Weekly', 'Monthly'];
const num = (n: number) => n.toLocaleString('en-US');
function rangeLabel(from: string, to: string) {
  const format: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (from.slice(0,4) !== to.slice(0,4)) format.year = 'numeric';
  return from === to ? shortDate(to) : shortDate(from, format) + ' – ' + shortDate(to, format);
}
const plural = (count: number, word: string) => num(count) + ' ' + word + (count === 1 ? '' : 's');

function ActivityChart({ bins, interval }: { bins: ReturnType<typeof activityWindow>['bins']; interval: Interval }) {
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const selected = hover ?? pinned ?? bins.length - 1;
  const active = bins[selected];
  const peak = Math.max(1, ...bins.map(b => b.starts));
  const magnitude = 10 ** Math.floor(Math.log10(peak));
  const gridUnit = Math.max(1, magnitude / 2);
  const top = 2 * gridUnit * Math.ceil(peak / (2 * gridUnit));
  const label = (key: string) => shortDate(key, interval === 'Monthly' ? { month: 'short' } : { month: 'short', day: 'numeric' });
  return <div className="index-chart">
    <div className="index-readout"><span className="index-legend"><i /> Chat starts</span>
      {active && <output>{rangeLabel(active.from, active.to)} <b>· {num(active.starts)}</b></output>}
    </div>
    <div className="index-plot">
      <div className="index-grid" aria-hidden="true">{[top, Math.floor(top / 2), 0].map(n => <span key={n} style={{ bottom: (100 * n / top) + '%' }}><i>{num(n)}</i></span>)}</div>
      <div className="index-columns">{bins.map((bin, i) => {
        const isLast = i === bins.length - 1;
        const showLabel = bins.length <= 7 || i === 0 || isLast || (i % 3 === 0 && i < bins.length - 2);
        return <button type="button" key={bin.key} className={i === selected ? 'selected' : ''} aria-pressed={pinned === i}
          aria-label={rangeLabel(bin.from, bin.to) + ', ' + plural(bin.starts, 'chat start')}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(i); }} onPointerLeave={() => setHover(null)}
          onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setPinned(i)}>
          <span className="index-bar" style={{ height: (100 * bin.starts / top) + '%' }}>
            {bins.length <= 7 && <span className="index-bar-value" aria-hidden="true">{num(bin.starts)}</span>}
          </span>
          {showLabel && <small>{label(bin.key)}</small>}
        </button>;
      })}</div>
    </div>
  </div>;
}

function Leaderboard({ ranks, total, range, trends, names }: { ranks: (Mentor & { count: number })[]; total: number; range: string; trends: ReturnType<typeof mentorTrends>; names: Map<string, Mentor> }) {
  const [expanded, setExpanded] = useState(false);
  return <section className="index-panel index-leaders" aria-labelledby="leaders-title">
    <div className="index-panel-heading"><div className="index-code">02 <i>/</i> People</div>
      <h2 id="leaders-title">Mentor leaderboard</h2><p>Ranked by messages sent to each chat’s host.</p></div>
    <div className="index-table-head"><span>Mentor</span><span>7-day trend · Messages</span></div>
    <ol aria-label={'Mentor message ranking, ' + range}>{(expanded ? ranks : ranks.slice(0, 5)).map(mentor => {
      const rank = ranks.findIndex(other => other.count === mentor.count) + 1;
      return <li key={mentor.slug}><Link href={'/chat/' + mentor.slug}>
        <span className="index-rank">{String(rank).padStart(2, '0')}</span><Avatar src={mentor.avatar} name="" size={32} />
        <span className="index-person"><strong>{mentor.name}</strong><span className="index-meter"><i style={{ width: (mentor.count / total * 100) + '%' }} /></span></span>
        <Spark values={trends.trends.get(mentor.slug)?.recent ?? []} />
        <span className="index-person-count">{num(mentor.count)}</span>
      </Link></li>;
    })}</ol>
    {!ranks.length && <p className="index-empty">No mentor messages recorded in this window.</p>}
    {ranks.length > 5 && <button className="index-more" type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Show top five' : 'View all ' + ranks.length + ' mentors'} <span aria-hidden="true">{expanded ? '−' : '+'}</span>
    </button>}
    <RisingMentors report={trends} names={names} />
  </section>;
}

export function StatsDashboard({ snapshot, roster, delayed }: { snapshot: StatsSnapshot; roster: Mentor[]; delayed: boolean }) {
  const [interval, setInterval] = useState<Interval>('Daily');
  const window = activityWindow(snapshot, interval);
  const totals = periodTotals(snapshot);
  const names = new Map(roster.map(m => [m.slug, m]));
  const trends = mentorTrends(snapshot, [...names.keys()]);
  const details = reportDetails(snapshot, window.from, window.end);
  const day = reportDay(snapshot);
  const range = rangeLabel(window.from, window.end);
  const stamp = new Date(snapshot.updatedAt).toLocaleString('en-GB', { timeZone: 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const ranked = roster.map(mentor => ({ ...mentor, count: window.mentors.get(mentor.slug) ?? 0 }))
    .filter(mentor => mentor.count > 0).sort((a,b) => b.count - a.count || a.name.localeCompare(b.name));
  const summary = [
    { title: 'Yesterday', detail: shortDate(day, { weekday: 'long', month: 'short', day: 'numeric' }) },
    { title: 'This week', detail: 'Week of ' + shortDate(periodStart(day, 'Weekly')) },
    { title: 'This month', detail: shortDate(day, { month: 'long', year: 'numeric' }) },
  ];
  return <>
    <div className="index-strip"><h2>Chats started</h2><span className="index-stamp"><i className={delayed ? 'delayed' : ''} />{delayed ? 'Last report' : 'Updated'} {stamp} UTC</span></div>
    <div className="index-kpis">{summary.map((item, i) => <section key={item.title}>
      <div className="index-kpi-label"><span>{delayed ? ['Report day', 'Report week', 'Report month'][i] : item.title}</span>
        <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true"><rect x="2.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" /><path d="M3 9h16M7 2v5m8-5v5" stroke="currentColor" />
          {Array.from({ length: [1,3,6][i] }, (_,j) => <rect key={j} x={6 + j % 3 * 4} y={11 + Math.floor(j / 3) * 4} width="2" height="2" fill="currentColor" />)}</svg>
      </div><strong>{num(totals[i])}</strong><p>{item.detail}</p></section>)}</div>
    <div className="index-controls"><div><span className="index-year">{day.slice(0,4)} <i>/</i></span> Activity report</div>
      <div role="group" aria-label="Report interval" className="index-switch">{intervals.map(option =>
        <button key={option} type="button" aria-pressed={interval === option} onClick={() => setInterval(option)}>{option}</button>)}</div>
    </div>
    <div className="index-panels">
      <section className="index-panel index-trend" aria-labelledby="trend-title">
        <div className="index-panel-heading"><div className="index-code">01 <i>/</i> Volume</div>
          <h2 id="trend-title">Conversation activity</h2><p>{range} <b>·</b> {interval === 'Daily' ? 'By day' : interval === 'Weekly' ? 'By week' : 'By month'}</p></div>
        <ActivityChart key={interval} bins={window.bins} interval={interval} />
        <div className="index-facts">{[[window.starts,'Chat starts'], [window.messages,'Messages sent'], [window.mentors.size,'Active mentors']].map(([value, label]) => <div key={label}><strong>{num(Number(value))}</strong><span>{label}</span></div>)}</div>
      </section>
      <Leaderboard key={interval} ranks={ranked} total={window.messages} range={range} trends={trends} names={names} />
    </div>
    <UsageBreakdowns details={details} roster={roster} names={names} suggested={ranked} />
    <p className="index-coverage">Free chat starts tracked since Oct 30, 2026 <span>·</span> Connected-key starts since Nov 3, 2026</p>
    <details className="index-notes"><summary>How we count <span aria-hidden="true">+</span></summary>
      <div><p><strong>Chat starts.</strong> A first submitted message opens a conversation. Free first chats appear from October 30, 2026. Tracking for chats started with a connected API key began November 3, 2026. Earlier totals cover free starts only.</p>
      <p><strong>Mentor usage.</strong> Each message counts once toward the host mentor, including follow-ups and group questions. Voice calls are outside this report.</p>
      <p><strong>Other AIs.</strong> Sections 07 and 08 count calls to the Sauce MCP server and HTTP API, never their questions or answers. The calls come from the assistants’ servers, so they count tool calls and sessions, not people, and they include our own testing.</p>
      <p><strong>Timing and privacy.</strong> Figures come from cookieless website analytics and refresh once a day. Days follow UTC and weeks start on Monday. The current period is partial. Only aggregate counts appear here.</p></div>
    </details>
  </>;
}
