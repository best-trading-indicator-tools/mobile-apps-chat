'use client';

import { useState, useSyncExternalStore } from 'react';
import { ChoicePicker } from './ChoicePicker';
import { CopyConnection } from './CopyConnection';
import { RESEARCH_CLIENTS, type AssistantClient } from '@/lib/integrations/clients';

function Step({ label, text, copyLabel }: { label: string; text: string; copyLabel: string }) {
  return <div className="mt-3">
    <p className="text-xs leading-relaxed text-muted">{label}</p>
    <div className="mt-2 flex flex-col gap-3 rounded-xl border border-line-strong bg-panel p-3 sm:flex-row sm:items-center">
      <code className="min-w-0 flex-1 select-all [overflow-wrap:anywhere] font-mono text-xs text-text">{text}</code>
      <CopyConnection text={text} label={copyLabel} />
    </div>
  </div>;
}

/** Per-app setup for the public MCP server. `/connect?app=opencode#ai-app` preselects an app. */
export function AssistantSetup() {
  // Read the deep link after hydration; the server render uses the default app.
  const requested = useSyncExternalStore(() => () => {}, () => new URLSearchParams(window.location.search).get('app'), () => null);
  const [picked, setClientId] = useState<string | null>(null);
  const clientId = picked ?? requested;
  const client: AssistantClient = RESEARCH_CLIENTS.find(option => option.id === clientId) ?? RESEARCH_CLIENTS[0];
  return <div className="mt-5 rounded-2xl border border-line-strong bg-bg p-4">
    <div className="flex items-center justify-between gap-3">
      <p className="font-mono text-[11px] uppercase tracking-wider text-dim">Your app</p>
      <ChoicePicker value={client.id} options={RESEARCH_CLIENTS} onChange={setClientId} label="Your app" title="Choose your assistant" />
    </div>
    {client.command
      ? <Step label={client.instruction} text={client.command} copyLabel="Copy command" />
      : <p className="mt-3 text-xs leading-relaxed text-muted">{client.instruction}</p>}
    {client.skill && <Step label={'Optional: ' + client.skill.instruction} text={client.skill.command} copyLabel="Copy skill install" />}
  </div>;
}
