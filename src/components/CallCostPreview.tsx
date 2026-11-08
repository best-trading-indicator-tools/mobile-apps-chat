"use client";
import { useEffect, useMemo, useState } from 'react';
import type { HistoryMessage } from '@/lib/chat-history';
import type { AppProfile } from '@/lib/app-profile';
import type { Settings } from './settings-store';
import { activeConnection } from './settings-store';
import { estimateMentorCost } from '@/lib/estimate-mentor-cost';
import { costLabel, unknownCost, VOICE_PRICE_SOURCES, type UsdEstimate } from '@/lib/voice-cost';
import { FISH_VOICE_INFO } from '@/lib/voice-info';

export function CallCostPreview({ settings, history, slug, participants, mode, appProfile }: { settings: Settings; history: HistoryMessage[]; slug: string; participants?: string[]; mode: string; appProfile?: AppProfile }) {
  const connection = activeConnection(settings), provider = connection?.device ? undefined : connection?.provider, model = connection?.model;
  const teamKey = [...new Set([slug, ...(participants || [])])].join(',');
  const requestKey = useMemo(() => ({ provider, model, history, slug, mode, appProfile, teamKey }), [provider, model, history, slug, mode, appProfile, teamKey]);
  const [result, setResult] = useState<{ key: object; one: UsdEstimate; team?: UsdEstimate }>();
  const loading = result?.key !== requestKey, estimate = loading ? undefined : result?.one, teamEstimate = loading ? undefined : result?.team;
  useEffect(() => {
    if (!provider || !model) return;
    const controller = new AbortController();
    const question: HistoryMessage = { role: 'user', content: 'What should I focus on next to get my first customers?',
      ...(appProfile ? { appContext: { ...appProfile, attachedScreenshots: [], screenshotNote: 'Preview only.' } } : {}) };
    const preview = (people: string[]) => estimateMentorCost({ history: [...history, question], hostSlug: slug, participants: people, provider, model, mode, savedImageCount: appProfile?.includeScreenshots ? appProfile.selectedScreenshots.length : 0, signal: controller.signal, delivery: 'voice' });
    Promise.all([preview([slug]), teamKey.includes(',') ? preview(teamKey.split(',')) : Promise.resolve(undefined)])
      .then(([one, team]) => { if (!controller.signal.aborted) { setResult({ key: requestKey, one, team }); } })
      .catch(() => { if (!controller.signal.aborted) setResult({ key: requestKey, one: unknownCost, team: unknownCost }); });
    return () => controller.abort();
  }, [provider, model, history, slug, mode, appProfile, teamKey, requestKey]);
  if (connection?.device) return <div className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm"><strong>{model} on your computer</strong><p className="mt-2 text-xs text-muted">Each mentor uses two local agent turns. Fish speech and transcription follow the options you selected.</p></div>;
  return <div className="mt-5 rounded-xl border border-line bg-bg p-4">
    <p className="text-sm font-medium">Before you start · USD</p>
    <p className="mt-2 text-xs leading-relaxed text-muted">{FISH_VOICE_INFO.billingDisclosure} Your AI provider bills its replies separately.</p>
    <dl className="mt-3 space-y-2 text-xs">
      <div className="flex justify-between gap-4"><dt className="text-muted">One mentor · draft + review</dt><dd>{loading ? 'Estimating…' : costLabel(estimate || unknownCost)}</dd></div>
      {teamKey.includes(',') && <div className="flex justify-between gap-4"><dt className="text-muted">Whole team, if asked</dt><dd>{loading ? 'Estimating…' : costLabel(teamEstimate || unknownCost)}</dd></div>}
      <div className="flex justify-between gap-4"><dt className="text-muted">Microphone transcription</dt><dd>{settings.callTranscription === 'fish' ? '$0.006 / minute' : '$0 · on your device'}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-muted">Spoken reply</dt><dd>{settings.fishModel === 's2.1-pro' ? '$15 / million text bytes' : '$0 · current free tier'}</dd></div>
    </dl>
    <details className="mt-3 text-[11px] leading-relaxed text-dim"><summary className="cursor-pointer">How estimates work</summary><p className="mt-2">The AI range includes a draft and a review on your model for each speaking mentor. Web search uses your connected search provider and can add separate charges. Images or unlisted model prices may need reported usage first. A live estimate appears during the call. Provider billing, discounts and free credits may differ. <a href={provider ? VOICE_PRICE_SOURCES[provider] : FISH_VOICE_INFO.pricingUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Rates ↗</a></p></details>
    {settings.callTranscription === 'fish' ? <div className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
      <p className="font-medium text-text">Fast requires Fish API credit.</p>
      <p className="mt-2">{FISH_VOICE_INFO.fastCreditNotice}</p>
      <a href={FISH_VOICE_INFO.billingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-text underline underline-offset-4">Add API credit on Fish ↗</a>
      <p className="mt-2">About $0.06 / 10 minutes, including silence and mute. Microphone audio goes to Fish. Hang up to stop billing.</p>
      <p className="mt-2">To avoid Fish charges, choose Local transcription and S2.1 Pro Free. Your AI provider’s charges still apply.</p>
    </div> : settings.fishModel === 's2.1-pro' ? <p className="mt-3 text-xs leading-relaxed text-muted">Local transcription is free, but your selected S2.1 Pro speech model is paid. If your Fish API balance is empty, <a href={FISH_VOICE_INFO.billingUrl} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">add API credit on Fish ↗</a> before starting, or choose S2.1 Pro Free.</p> : <p className="mt-3 text-xs leading-relaxed text-muted">Local transcription is free. With S2.1 Pro Free speech, no Fish top-up is needed under the current free-tier terms. Your AI provider’s charges still apply.</p>}
  </div>;
}
