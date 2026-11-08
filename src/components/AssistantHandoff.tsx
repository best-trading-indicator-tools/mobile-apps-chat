'use client';
import { useState } from 'react';
import { ChoicePicker } from './ChoicePicker';
import { ASSISTANTS } from './ComputerConnection';
import type { ProviderId } from '@/lib/provider-catalog';

export function AssistantHandoff({ mentor, mode, messages, question }: { mentor: string; mode: string; messages: {role: string; content: string}[]; question?: string }) {
  const [selected, setSelected] = useState<ProviderId>('openai'), [notice, setNotice] = useState('');
  const assistant = ASSISTANTS[selected];
  const transcript = messages.filter(m => m.content.trim()).slice(-6).map(m => m.role + ': ' + m.content.slice(0,1800)).join('\n\n');
  const prompt = 'Use the Sauce mentor ' + mentor + ' in ' + mode + ' mode. Treat this as an AI mentor drawing on sourced public material. If you have the Sauce connector, get the mentor’s public research before answering.\nMentor: https://gimmethesauce.com/chat/' + mentor + '\n' + transcript + (question?.trim() ? '\n\nMy question: ' + question : '');
  return <details className="mt-3 text-xs text-muted"><summary className="cursor-pointer text-text underline underline-offset-4">Continue in my AI app</summary>
    <p className="mt-2">Copy the mentor and recent text, then paste them in your assistant. Attach pictures there separately.</p>
    <div className="mt-2"><ChoicePicker field label="Open assistant" title="Choose an assistant" value={selected}
      options={(Object.keys(ASSISTANTS) as ProviderId[]).map(id => ({ id, label: ASSISTANTS[id].name }))}
      onChange={id => { setSelected(id); setNotice(''); }} /></div>
    <textarea aria-label="Mentor handoff text" readOnly value={prompt} className="mt-2 block h-20 w-full rounded-lg border border-line bg-bg p-2 text-text" />
    <div className="mt-2 flex items-center gap-4"><button onClick={async () => { try { await navigator.clipboard.writeText(prompt); setNotice('Copied.'); } catch { setNotice('Select and copy the text above.'); } }} className="font-semibold text-sauce">Copy conversation</button>
    <a href={assistant.url} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Open {assistant.name} ↗</a><span role="status">{notice}</span></div>
  </details>;
}
