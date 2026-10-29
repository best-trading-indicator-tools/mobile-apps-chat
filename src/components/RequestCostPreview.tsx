'use client';
import { useEffect, useRef } from 'react';
import { money, MAX_MENTOR_OUTPUT_TOKENS, type RequestCost } from '@/lib/request-cost';
import { trapDialogFocus } from './dialog-focus';

export function RequestCostPreview({ cost, loading, error, hasAudio, searchEnabled, onCancel, onSend }: {
  cost: RequestCost | null; loading: boolean; error: string | null; hasAudio: boolean; searchEnabled: boolean;
  onCancel: () => void; onSend: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close(); }, []);
  return <dialog ref={dialog} onKeyDown={trapDialogFocus} onCancel={e => { e.preventDefault(); onCancel(); }} aria-labelledby="cost-title"
    className="m-auto max-h-[90dvh] w-[min(92vw,520px)] overflow-y-auto rounded-3xl border border-line bg-panel p-6 text-text backdrop:bg-[#08080a]">
    <div className="flex items-start justify-between gap-4"><h2 id="cost-title" className="text-xl font-semibold">Before your mentors answer</h2><button onClick={onCancel} aria-label="Close cost preview" className="rounded-lg bg-panel-strong px-3 py-1">×</button></div>
    {loading ? <p role="status" className="my-6 text-muted">Estimating from the relevant research and this conversation…</p> : error ? <p role="alert" className="my-6 text-muted">{error}</p> : cost && <>
      <p className="mt-4 text-sm text-muted">{cost.rows.length} replies · {cost.model}</p>
      <p className="mt-2 text-3xl font-semibold">{cost.low !== null && cost.high !== null ? `${money(cost.low)} to ${money(cost.high)}` : 'Price estimate unavailable'}</p>
      <p className="mt-2 text-sm text-muted">Text replies only. {cost.low === null ? 'We don’t have a current verified rate for this model.' : 'Estimated range, not a spending limit.'}</p>
      <ul className="my-5 space-y-3 border-y border-line py-4">{cost.rows.map(row => <li key={row.slug} className="flex justify-between gap-4 text-sm"><span>{row.name}<span className="block text-xs text-dim">About {row.inputTokens.toLocaleString()} text input tokens</span></span><span>{row.low !== null && row.high !== null ? `${money(row.low)}–${money(row.high)}` : 'Rate unavailable'}</span></li>)}</ul>
      <p className="text-sm text-muted">Only relevant source sections are included. Your answer model stays the same.</p>
      <details className="mt-4 text-xs text-muted"><summary className="cursor-pointer">What affects the final cost?</summary><div className="mt-3 space-y-2">
        <p>Allows 512 to {MAX_MENTOR_OUTPUT_TOKENS.toLocaleString()} output tokens per mentor, including reasoning, and assumes no cache savings. Token counts are approximate. The latest Apple rules and research selected by meaning may change the input size. Sauce covers the knowledge search itself.</p>
        {cost.mediaCount > 0 && <p>{cost.mediaCount} pictures or video frames are also included in your request. Their input charges are extra and aren’t estimated here.</p>}
        {hasAudio && <p>Video sound analysis may add separate audio-model charges before the mentors answer.</p>}
        {searchEnabled && <p>Web lookup is extra. OpenAI uses GPT-6 Luna with up to 3 search calls ($0.03 in search fees), plus search tokens. Other providers have their own rates. Retrieved findings also add input to each mentor.</p>}
        <p>A chat title can add one small helper call. OpenAI titles use GPT-6 Luna. Retries, taxes and provider-specific surcharges are not included.</p>
        {cost.low !== null && <p><a href={cost.source} target="_blank" rel="noreferrer" className="underline">Standard USD pricing</a>, checked {cost.checkedAt}.</p>}
      </div></details>
      {(cost.mediaCount > 0 || hasAudio || searchEnabled) && <p className="mt-4 text-xs text-muted">Extra charges apply for { [cost.mediaCount > 0 && 'images/video frames', hasAudio && 'sound analysis', searchEnabled && 'web lookup'].filter(Boolean).join(', ') }. See details above.</p>}
    </>}
    <div className="mt-6 flex justify-end gap-3"><button onClick={onCancel} className="rounded-xl border border-line bg-panel-strong px-4 py-2">Back</button><button onClick={onSend} disabled={loading || !!error || !cost} className="rounded-xl bg-white px-4 py-2 font-medium text-black disabled:opacity-40">Send to mentors</button></div>
  </dialog>;
}
