'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { CopyConnection } from './CopyConnection';
import { ASSISTANTS } from './ComputerConnection';
import styles from './WorkspaceConnections.module.css';

const address = 'https://gimmethesauce.com/mcp/workspace';
const hosts = [
  { name: 'Claude', instruction: 'Add a custom connector in Claude’s connector settings.' },
  { name: 'ChatGPT', instruction: 'Create an app in ChatGPT’s developer mode and use OAuth. Your plan or administrator must allow custom apps.' },
  { name: 'Codex', instruction: 'Add the server in Codex, then run codex mcp login sauce.', command: 'codex mcp add sauce --url ' + address },
  { name: 'Claude Code', instruction: 'Add the HTTP server, then open /mcp in Claude Code to authenticate.', command: 'claude mcp add --transport http sauce ' + address },
  { name: 'Gemini CLI', instruction: 'Add the HTTP server, then use /mcp auth sauce in Gemini CLI.', command: 'gemini mcp add --transport http sauce ' + address },
  { name: 'Cursor', instruction: 'Add a remote MCP server in Cursor using this URL, then authenticate.' },
  { name: 'VS Code', instruction: 'Run MCP: Add Server, choose HTTP, and enter the workspace URL.' },
  { name: 'Other MCP app', instruction: 'Add this URL as a remote server in a client that supports Streamable HTTP and OAuth.' },
];

export function WorkspaceConnections() {
  const [active, setActive] = useState(hosts[0]);
  const [more, setMore] = useState(false);
  const hostListId = useId();
  const moreButton = useRef<HTMLButtonElement>(null);
  function chooseHost(host: typeof hosts[number]) {
    setActive(host);
    if (more && hosts.indexOf(host) > 1) moreButton.current?.focus();
    setMore(false);
  }
  function hostButton(host: typeof hosts[number]) {
    return <button key={host.name} type="button" aria-pressed={active.name === host.name} onClick={() => chooseHost(host)}>{host.name}</button>;
  }
  return <details className={styles.section}>
    <summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 13 4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 3 1-1a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0" /></svg>
      <span>Assistant connections</span><i aria-hidden="true">⌄</i></summary>
    <div className={styles.body}>
      <p className={styles.description}>Save a test from a conversation to this workspace.</p>
      <div className={styles.hosts} role="group" aria-label="Workspace connector app">
        {hosts.slice(0, 2).map(hostButton)}
        <button type="button" ref={moreButton} data-active={hosts.indexOf(active) > 1} aria-expanded={more} aria-controls={hostListId} onClick={() => setMore(!more)}>{!more && hosts.indexOf(active) > 1 ? active.name : 'More apps'} <span aria-hidden="true">⌄</span></button>
      </div>
      {more && <div id={hostListId} className={styles.more} role="group" aria-label="More MCP clients">{hosts.slice(2).map(hostButton)}</div>}
      <div aria-live="polite" className={styles.instructions}><p>{active.instruction}</p><p>Sign in to Sauce and approve workspace access when prompted.</p></div>
      <div className={styles.address}><code>{address}</code><CopyConnection text={address} label="Copy URL" /></div>
      {active.command && <div className={styles.command}><code>{active.command}</code><CopyConnection key={active.name} text={active.command} label="Copy command" /></div>}
      <div className={styles.computer}><div><strong>Use your AI inside Sauce</strong><p>{Object.values(ASSISTANTS).map(assistant => assistant.name).join(' · ')}</p></div><Link href="/connect#computer">Connect computer <span aria-hidden="true">↗</span></Link></div>
    </div>
  </details>;
}
