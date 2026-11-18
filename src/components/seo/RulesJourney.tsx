import { LIFECYCLE, PLATFORMS, type ReleasedRule } from '@/lib/seo/platform-rules';
import s from './RulesJourney.module.css';

const COLOR = { apple: '#9fb8ff', 'google-play': '#9fe0b4', stripe: '#c7a6ff' } as const;

/** Each released rule placed where it hits: shipping a build, then billing a subscriber. */
export function RulesJourney({ rules }: { rules: ReleasedRule[] }) {
  const byId = new Map(rules.map(r => [r.id, r]));
  const lanes = LIFECYCLE.map(l => ({ ...l, stops: l.stops.flatMap(st => { const r = byId.get(st.rule); return r ? [{ ...st, r }] : []; }) })).filter(l => l.stops.length > 1);
  if (!lanes.length) return null;
  return <div className={s.wrap}>{lanes.map((lane, li) => <section key={lane.id} className={s.lane} aria-labelledby={'lane-' + lane.id}>
    <h2 id={'lane-' + lane.id} className={s.laneTitle}>{lane.title}</h2>
    <div className={s.rail}>
    <span className={s.line} aria-hidden="true" style={{ animationDelay: `${0.15 + li * 0.35}s` }} />
    <ol className={s.track}>
      {lane.stops.map((st, i) => <li key={st.rule}>
        <a href={'#' + st.rule} className={s.stop} style={{ animationDelay: `${0.25 + li * 0.35 + i * 0.12}s` }}>
          <span className={s.node} aria-hidden="true" style={{ background: COLOR[st.r.platform] }} />
          <span className={s.stage}>{st.stage}</span>
          <span className={s.big}>{st.big}</span>
          <span className={s.who}>{PLATFORMS[st.r.platform].name}</span>
        </a>
      </li>)}
    </ol>
    </div>
  </section>)}</div>;
}
