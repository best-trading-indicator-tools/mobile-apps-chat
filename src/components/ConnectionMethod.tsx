'use client';
import { useId } from 'react';

export type ConnectionMethod = 'computer' | 'api';

export function ConnectionMethodChoice({ value, onChange }: { value: ConnectionMethod; onChange: (value: ConnectionMethod) => void }) {
  const group = useId();
  return <fieldset className="mt-4">
    <legend className="mb-3 text-sm text-muted">Choose one way to connect.</legend>
    <div className="grid grid-cols-2 gap-2">
      {([{ id: 'computer', label: 'Use your AI plan', detail: 'ChatGPT, Claude or Grok' }, { id: 'api', label: 'Use an API key', detail: 'No install needed' }] as const).map(method =>
        <label key={method.id} className={'relative flex min-h-16 cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-left has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sauce ' + (value === method.id ? 'border-[#985b40] bg-[#28201e]' : 'border-line-strong bg-panel hover:bg-panel-strong')}>
          <input type="radio" className="sr-only" name={group} checked={value === method.id} value={method.id} onChange={() => onChange(method.id)} aria-label={method.label} />
          <span className="min-w-0"><span className="block text-sm font-semibold text-text">{method.label}</span><span className="mt-0.5 block text-xs text-muted">{method.detail}</span></span>
          <span aria-hidden="true" className={'ml-auto flex size-4 shrink-0 items-center justify-center rounded-full border text-[11px] ' + (value === method.id ? 'border-sauce text-sauce' : 'border-line-strong')}>{value === method.id ? '✓' : ''}</span>
        </label>)}
    </div>
  </fieldset>;
}
