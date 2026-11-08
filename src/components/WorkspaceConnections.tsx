'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ChoicePicker } from './ChoicePicker';
import { CopyConnection } from './CopyConnection';
import styles from './WorkspaceConnections.module.css';

const workspaceUrl = 'https://gimmethesauce.com/mcp/workspace';

type Client = { id: string; label: string; instruction: string; command?: string };
const clients: Client[] = [
  { id: 'claude', label: 'Claude', instruction: 'Paste the URL into a custom connector in Claude’s connector settings.' },
  { id: 'chatgpt', label: 'ChatGPT', instruction: 'In developer mode, create an app with this URL and choose OAuth. Your plan or administrator must allow custom apps.' },
  { id: 'codex', label: 'Codex', instruction: 'Run this command, then run codex mcp login sauce to authorize access.', command: `codex mcp add sauce --url ${workspaceUrl}` },
  { id: 'claude-code', label: 'Claude Code', instruction: 'Run this command, then open /mcp in Claude Code to authorize access.', command: `claude mcp add --transport http sauce ${workspaceUrl}` },
  { id: 'gemini-cli', label: 'Gemini CLI', instruction: 'Run this command, then use /mcp auth sauce in Gemini CLI to authorize access.', command: `gemini mcp add --transport http sauce ${workspaceUrl}` },
  { id: 'cursor', label: 'Cursor', instruction: 'Add a remote MCP server in Cursor and paste the workspace URL.' },
  { id: 'vscode', label: 'VS Code', instruction: 'Run “MCP: Add Server” in VS Code, choose HTTP, then paste the workspace URL.' },
  { id: 'other', label: 'Other MCP app', instruction: 'Add the URL as a remote server in a client that supports Streamable HTTP and OAuth.' },
];

function Setup({ client }: { client: Client }) {
  const details = useRef<HTMLDetailsElement>(null);
  const value = useRef<HTMLInputElement>(null);
  const primaryValue = client.command ?? workspaceUrl;
  function showManualCopy() {
    if (details.current) details.current.open = true;
    value.current?.focus();
    value.current?.select();
  }
  return <section className={styles.setup} aria-label={`${client.label} setup`}>
    <h4>{client.id === 'other' ? 'Add Sauce to your app' : `Add Sauce to ${client.label}`}</h4>
    <p>{client.instruction}{!client.command && ' Sign in to Sauce when prompted.'}</p>
    <div className={styles.action}>
      <CopyConnection text={primaryValue} label={client.command ? 'Copy setup command' : 'Copy workspace URL'} onCopyError={showManualCopy} />
    </div>
    <details className={styles.manual} ref={details}>
      <summary>{client.command ? 'View command and URL' : 'View URL'}</summary>
      <input ref={value} readOnly aria-label={client.command ? 'Setup command' : 'Workspace URL'} value={primaryValue} onFocus={event => event.target.select()} />
      {client.command && <div className={styles.alternate}>
        <input readOnly aria-label="Workspace URL" value={workspaceUrl} onFocus={event => event.target.select()} />
        <CopyConnection text={workspaceUrl} label="Copy URL" />
      </div>}
    </details>
  </section>;
}

export function WorkspaceConnections() {
  const [clientId, setClientId] = useState(clients[0].id);
  const client = clients.find(option => option.id === clientId) ?? clients[0];
  return <details className={styles.section}>
    <summary className={styles.summary}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 15 6-6M7 11l-2 2a4 4 0 0 0 6 6l2-2m-2-10 2-2a4 4 0 0 1 6 6l-2 2" /></svg>
      Assistant connections
      <svg className={styles.chevron} viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </summary>
    <div className={styles.surface}>
      <div className={styles.lead}>
        <h3>Save tests from <em>your chats.</em></h3>
        <div className={styles.route}>
          <div className={styles.source}>
            <ChoicePicker value={client.id} options={clients} onChange={setClientId} label="Source app" title="Choose your assistant" />
          </div>
          <svg className={styles.arrow} viewBox="0 0 34 14" fill="none" aria-hidden="true"><path d="M1 7h30m-5-5 5 5-5 5" /></svg>
          <span className={styles.destination}><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2" /><path d="M7 4v12m3-8h4m-4 4h3" /></svg>Workspace</span>
        </div>
      </div>
      <Setup key={client.id} client={client} />
    </div>
    <Link className={styles.computer} href="/connect#computer">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="3" width="15" height="11" rx="2" /><path d="M7 17h6m-3-3v3" /></svg>
      Use your own AI inside Sauce <span aria-hidden="true">↗</span>
    </Link>
  </details>;
}
