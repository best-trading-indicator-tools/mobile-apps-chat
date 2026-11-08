'use client';

import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { DEFAULTS, FORMATS, PLAN_INTERVALS, simulate, subscriptionPlans, exampleScenario } from '@/lib/revenue-simulator-model';
import { mountRevenueSimulator } from './engine';
import { simulatorMarkup } from './markup';
import './simulator.css';
import { RevenueOverview } from './RevenueOverview';
import { BenchmarkPanel } from './BenchmarkPanel';
import type { TrialBenchmark, InstallBenchmark } from '@/lib/revenue-benchmarks';

// The imperative chart engine owns this subtree. Parent example feedback must
// not replace its live controls with the original server markup on re-render.
const SimulatorCanvas = memo(function SimulatorCanvas({ elementRef }: { elementRef: RefObject<HTMLDivElement | null> }) {
  return <div id="revenue-simulator" data-theme="dark" ref={elementRef} dangerouslySetInnerHTML={{ __html: simulatorMarkup }} />;
});

export function RevenueSimulator({ roster, benchmarks, installBenchmarks }: { roster: string[]; benchmarks: TrialBenchmark[]; installBenchmarks: InstallBenchmark[] }) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef<Record<string, number>>({ ...DEFAULTS });
  const [scenario, setScenario] = useState<Record<string, number>>({ ...DEFAULTS });
  const [selectedExample, setSelectedExample] = useState<'creator' | 'trial' | 'target' | null>(null);
  const previous = useRef<Record<string, number> | null>(null);
  const engine = useRef<ReturnType<typeof mountRevenueSimulator> | null>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.innerHTML = simulatorMarkup;
    const mounted = mountRevenueSimulator(element, (state: Record<string, number>) => { current.current = state; setScenario(state); });
    engine.current = mounted;
    return () => { mounted.destroy(); engine.current = null; element.innerHTML = simulatorMarkup; };
  }, []);
  const draft = () => {
    const s = current.current;
    const rows = simulate(s);
    return `Help me challenge this Views → MRR scenario. These are assumptions, not observed results.\n${FORMATS.map(f => `${f.label}: ${s['v_'+f.key]} monthly views, ${s['r_'+f.key]}% view-to-download, $${s['c_'+f.key]} per 1,000 views.`).join('\n')}\n${s.trial ? `Trial start ${s.tStart}%, trial-to-paid ${s.tPaid}%, trial length ${s.tLen} days.` : `Download-to-paid ${s.conv}%.`}\n${subscriptionPlans(s).map((p, i) => `Offer ${i+1}: $${p.price} ${PLAN_INTERVALS[p.interval].label.toLowerCase()}, ${p.share.toFixed(2)}% of active subscribers.`).join('\n')}\nBlended monthly revenue per subscriber $${s.price.toFixed(2)}; blended monthly churn ${s.churn}%; selected fee ${s.fee}%. Fixed active plan mix; this models monthly-equivalent revenue, not renewal cash flow.\nProjected month 1 MRR $${rows[1].mrr.toFixed(2)}; month 12 MRR $${rows[12].mrr.toFixed(2)}; month 12 contribution after content cost $${rows[12].profit.toFixed(2)}. Other operating costs are excluded.\nWhich assumption should I validate first, how would I measure it, and what would change the decision?`;
  };
  const example = (kind: 'creator' | 'trial' | 'target') => {
    if (!selectedExample) previous.current = { ...current.current };
    setSelectedExample(kind);
    engine.current?.loadScenario(exampleScenario(kind));
  };
  const rows = simulate(scenario);
  const cash = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const trialBaseline = simulate(exampleScenario('trial'))[12].mrr;
  const trialImproved = simulate({ ...exampleScenario('trial'), tPaid: 30 })[12].mrr;
  const targetBase = exampleScenario('target');
  const targetViews = Math.ceil(targetBase.v_short * targetBase.target / simulate(targetBase)[12].mrr);
  return <>
    <RevenueOverview values={rows.slice(1,13).map(row=>row.mrr)} views={scenario.v_short} rate={scenario.r_short}
      update={(key,value)=>engine.current?.loadScenario({...current.current,[key]:value})}/>
    <div className="mx-auto max-w-[1240px] px-5 pt-7">
      <p className="text-sm text-muted">Free planning tool · Sample assumptions, not benchmarks. Scenario numbers stay in this browser until you send a chat.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs" aria-label="Load a hypothetical example">
        <span className="mr-1 text-muted">Try an example:</span>
        <button className="example-button" aria-pressed={selectedExample === 'creator'} onClick={() => example('creator')}>A $500/month creator deal</button>
        <button className="example-button" aria-pressed={selectedExample === 'trial'} onClick={() => example('trial')}>Trial-to-paid: 20% vs 30%</button>
        <button className="example-button" aria-pressed={selectedExample === 'target'} onClick={() => example('target')}>Views needed for $10k MRR</button>
      </div>
      {selectedExample && <section className="example-result" aria-label="Loaded example">
        <div className="example-result-head"><p className="text-xs uppercase tracking-wider text-sauce">Hypothetical example loaded</p><button className="text-sm underline" onClick={() => { if (previous.current) engine.current?.loadScenario(previous.current); setSelectedExample(null); }}>Restore my inputs</button></div>
        <h2 className="mt-2 text-xl font-semibold">{selectedExample === 'creator' ? 'Can these views cover a $500 creator fee?' : selectedExample === 'trial' ? 'What does improving trial conversion change?' : 'Work backward from $10,000 MRR.'}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{selectedExample === 'creator' ? 'Loaded: 100,000 UGC views/month × $5 per 1,000 views = $500/month. At 0.3% downloads and 3% paid conversion, that brings 9 new paying subscribers/month.' : selectedExample === 'trial' ? `Same 1M short-form views, 0.2% download rate, 10% trial starts and 7-day trial. Only trial-to-paid changes: month 12 MRR is ${cash(trialBaseline)} at 20%, versus ${cash(trialImproved)} at 30% (+50%).` : `At the example’s conversion, price and churn, you need ${targetViews.toLocaleString('en-US')} short-form views each month to reach $10,000 MRR by month 12. That is ${cash(targetViews / 1000 * targetBase.c_short)} in monthly content cost. Rates and cost per view stay constant in this scenario.`}</p>
        {selectedExample === 'trial' && <div className="mt-3 flex flex-wrap gap-2"><button className="example-button" onClick={() => engine.current?.loadScenario(exampleScenario('trial'))}>Load 20% trial-to-paid</button><button className="example-button" onClick={() => engine.current?.loadScenario({ ...exampleScenario('trial'), tPaid: 30 })}>Try 30% trial-to-paid</button></div>}
        {selectedExample === 'target' && <button className="example-button mt-3" onClick={() => engine.current?.loadScenario({ ...targetBase, v_short: targetViews })}>Apply these views to the forecast</button>}
        <div className="example-metrics" role="status" aria-live="polite"><div><span>Current month 1 MRR</span><strong>{cash(rows[1].mrr)}</strong></div><div><span>Current month 12 MRR</span><strong>{cash(rows[12].mrr)}</strong></div><div><span>Month 12 contribution</span><strong>{cash(rows[12].profit)}</strong></div></div>
        <p className="mt-2 text-xs text-muted">These results update as you edit the calculator. Contribution excludes other operating costs.</p>
        <button className="mt-3 text-sm text-sauce underline" onClick={() => root.current?.querySelector('.answer')?.scrollIntoView({ behavior: 'instant', block: 'start' })}>See the full forecast ↓</button>
      </section>}
    </div>
    <BenchmarkPanel benchmarks={benchmarks} installBenchmarks={installBenchmarks} getScenario={() => current.current} applyMedian={value => engine.current?.loadScenario({ ...current.current, trial: 1, tPaid: value })} />
    <SimulatorCanvas elementRef={root} />
    <noscript><p className="mx-auto max-w-3xl p-6">Enable JavaScript to change inputs and calculate the forecast. The model’s assumptions and limits are listed above.</p></noscript>
    <section className="mx-auto mb-24 max-w-3xl rounded-2xl border border-line bg-panel p-6 sm:p-8" aria-label="Discuss your revenue scenario">
      <p className="text-sm text-sauce">Pressure-test the assumptions</p>
      <h2 className="mt-3 text-2xl font-semibold">Which number should you validate first?</h2>
      <p className="mt-3 leading-7 text-muted">Discuss acquisition with Alex Vech’s AI mentor and subscription economics with Marc Louvion’s AI mentor. The button prepares an editable draft with your scenario. You decide what to send.</p>
      <BlogMentorLink mentors={['alex-vech', 'marc-louvion']} roster={roster} prompt={draft} title="My Views → MRR scenario" label="Discuss this scenario" source={{ kind: 'tool', slug: 'views-to-mrr', placement: 'tool' }} />
    </section>
  </>;
}
