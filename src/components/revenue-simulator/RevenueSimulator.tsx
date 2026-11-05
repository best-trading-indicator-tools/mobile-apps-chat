'use client';

import { useEffect, useRef } from 'react';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { DEFAULTS, FORMATS, simulate } from '@/lib/revenue-simulator-model';
import { mountRevenueSimulator } from './engine';
import { simulatorMarkup } from './markup';
import './simulator.css';
import { BenchmarkPanel } from './BenchmarkPanel';
import type { TrialBenchmark, InstallBenchmark } from '@/lib/revenue-benchmarks';

export function RevenueSimulator({ roster, benchmarks, installBenchmarks }: { roster: string[]; benchmarks: TrialBenchmark[]; installBenchmarks: InstallBenchmark[] }) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef<Record<string, number>>({ ...DEFAULTS });
  const engine = useRef<ReturnType<typeof mountRevenueSimulator> | null>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.innerHTML = simulatorMarkup;
    const mounted = mountRevenueSimulator(element, (state: Record<string, number>) => { current.current = state; });
    engine.current = mounted;
    return () => { mounted.destroy(); engine.current = null; element.innerHTML = simulatorMarkup; };
  }, []);
  const draft = () => {
    const s = current.current;
    const rows = simulate(s);
    return `Help me challenge this Views → MRR scenario. These are assumptions, not observed results.\n${FORMATS.map(f => `${f.label}: ${s['v_'+f.key]} monthly views, ${s['r_'+f.key]}% view-to-download, $${s['c_'+f.key]} per 1,000 views.`).join('\n')}\n${s.trial ? `Trial start ${s.tStart}%, trial-to-paid ${s.tPaid}%, trial length ${s.tLen} days.` : `Download-to-paid ${s.conv}%.`} Monthly revenue per subscriber $${s.price}; churn ${s.churn}%; selected fee ${s.fee}%.\nProjected month 1 MRR $${rows[1].mrr.toFixed(2)}; month 12 MRR $${rows[12].mrr.toFixed(2)}; month 12 contribution after content cost $${rows[12].profit.toFixed(2)}. Other operating costs are excluded.\nWhich assumption should I validate first, how would I measure it, and what would change the decision?`;
  };
  const example = (kind: 'creator' | 'trial' | 'target') => {
    const noViews = Object.fromEntries(FORMATS.map(f => ['v_'+f.key, 0]));
    const values = kind === 'creator' ? { ...noViews, v_ugc: 100000, r_ugc: 0.3, c_ugc: 5 }
      : kind === 'trial' ? { ...noViews, v_short: 1000000, r_short: 0.2, trial: 1, tStart: 10, tPaid: 20 }
        : { ...noViews, v_short: 1000000, r_short: 0.2, target: 10000 };
    engine.current?.loadScenario({ ...DEFAULTS, ...values });
    root.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  return <>
    <div className="mx-auto max-w-[1240px] px-5 pt-7">
      <p className="text-sm text-muted">Free planning tool · Sample assumptions, not benchmarks. Scenario numbers stay in this browser until you send a chat.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs" aria-label="Load a hypothetical example">
        <span className="mr-1 text-muted">Try an example:</span>
        <button className="rounded-full border border-line px-3 py-2 hover:border-sauce" onClick={() => example('creator')}>A $500/month creator deal</button>
        <button className="rounded-full border border-line px-3 py-2 hover:border-sauce" onClick={() => example('trial')}>20% trial-to-paid: what if it improves?</button>
        <button className="rounded-full border border-line px-3 py-2 hover:border-sauce" onClick={() => example('target')}>Views needed for $10k MRR</button>
      </div>
    </div>
    <BenchmarkPanel benchmarks={benchmarks} installBenchmarks={installBenchmarks} getScenario={() => current.current} applyMedian={value => engine.current?.loadScenario({ ...current.current, trial: 1, tPaid: value })} />
    <div id="revenue-simulator" data-theme="dark" ref={root} dangerouslySetInnerHTML={{ __html: simulatorMarkup }} />
    <noscript><p className="mx-auto max-w-3xl p-6">Enable JavaScript to change inputs and calculate the forecast. The model’s assumptions and limits are listed above.</p></noscript>
    <section className="mx-auto mb-24 max-w-3xl rounded-2xl border border-line bg-panel p-6 sm:p-8" aria-label="Discuss your revenue scenario">
      <p className="text-sm text-sauce">Pressure-test the assumptions</p>
      <h2 className="mt-3 text-2xl font-semibold">Which number should you validate first?</h2>
      <p className="mt-3 leading-7 text-muted">Discuss acquisition with Alex Vech’s AI mentor and subscription economics with Marc Louvion’s AI mentor. The button prepares an editable draft with your scenario. You decide what to send.</p>
      <BlogMentorLink mentors={['alex-vech', 'marc-louvion']} roster={roster} prompt={draft} title="My Views → MRR scenario" label="Discuss this scenario" source={{ kind: 'tool', slug: 'views-to-mrr', placement: 'tool' }} />
    </section>
  </>;
}
