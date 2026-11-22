'use client';

import { useEffect, useRef, useState } from 'react';
import { getSettings, openSettings, setPendingDisconnect, useSettings, writeSettings } from './settings-store';
import { ChoicePicker } from './ChoicePicker';
import { NoDownloadHelp } from './NoDownloadHelp';
import { CopyConnection } from './CopyConnection';
import { ConnectDemoVideo } from './ConnectDemoVideo';
import { pairDevice, disconnectDevice } from '@/lib/device-connection';
import { isProvider, type ProviderId } from '@/lib/provider-catalog';

// Fetches the current connector from this site on every run, so users always get the latest version.
const connectCommand = 'curl -fsSL https://gimmethesauce.com/downloads/sauce-connect.mjs -o ~/.sauce-connect.mjs && node ~/.sauce-connect.mjs';

export const ASSISTANTS = {
  openai: { name: 'ChatGPT', app: 'Codex', url: 'https://chatgpt.com/', install: 'https://developers.openai.com/codex/cli/', setup: 'Sign in to Codex with your ChatGPT account using codex login.' },
  anthropic: { name: 'Claude', app: 'Claude Code', url: 'https://claude.ai/new', install: 'https://code.claude.com/docs/en/setup', setup: 'Run claude auth login. You approve mentor replies in Sauce Connect.' },
  grok: { name: 'Grok', app: 'Grok CLI', url: 'https://grok.com/', install: 'https://docs.x.ai/build/overview', setup: 'Sign in with grok login. Your account needs access to Grok CLI.' },
  gemini: { name: 'Gemini', app: 'Antigravity', url: 'https://gemini.google.com/app', install: 'https://antigravity.google/docs/install', setup: 'Open agy and sign in with your Google account. Sauce uses the Gemini Flash agent.' },
  deepseek: { name: 'DeepSeek', app: 'Ollama', url: 'https://chat.deepseek.com/', install: 'https://ollama.com/download', setup: 'Start Ollama and run ollama pull deepseek-r1:8b. Replies use your computer, independently of your DeepSeek web account.' },
} satisfies Record<ProviderId, { name: string; app: string; url: string; install: string; setup: string }>;

const choices = (Object.keys(ASSISTANTS) as ProviderId[]).map(id => ({ id, label: ASSISTANTS[id].name, detail: ASSISTANTS[id].app }));

export function ComputerConnection({ onReady, onUseKey = () => openSettings({ method: 'api' }), mentor, demo = true }: { onReady?: () => void; onUseKey?: () => void; mentor?: string; demo?: boolean }) {
  const settings = useSettings();
  const [selected, setSelected] = useState<ProviderId>(settings.device?.provider ?? settings.provider ?? 'openai');
  const [working, setWorking] = useState(false), [error, setError] = useState('');
  const [revoking, setRevoking] = useState(false);
  const [help, setHelp] = useState(false);
  const [mac, setMac] = useState(false), [windows, setWindows] = useState(false);
  const runDownloaded = windows ? 'node $HOME\\Downloads\\sauce-connect.mjs' : 'node ~/Downloads/sauce-connect.mjs';
  // Only a notarized release is ever offered for download.
  const [download, setDownload] = useState(false);
  const action = useRef<AbortController | null>(null);
  const readyAction = useRef(onReady);
  useEffect(() => { readyAction.current = onReady; }, [onReady]);
  useEffect(() => () => action.current?.abort(), []);
  const info = ASSISTANTS[selected], device = settings.device;
  async function connect(provider: ProviderId, nonce?: string, client?: 'mac') {
    if (action.current) return;
    const controller = new AbortController();
    action.current = controller; setError(''); setWorking(true);
    try {
      const paired = await pairDevice(provider, AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]), nonce, client);
      controller.signal.throwIfAborted();
      const prior = getSettings().pendingDisconnect;
      // The same connector atomically replaces its old grant on successful pairing.
      if (prior && prior.client === paired.client) setPendingDisconnect(prior, false);
      writeSettings({ ...getSettings(), device: paired });
      readyAction.current?.();
    } catch (e) { if (!controller.signal.aborted) { setError(e instanceof Error ? e.message : 'Unable to pair. Try again.'); setHelp(true); } }
    finally { action.current = null; if (!controller.signal.aborted) setWorking(false); }
  }
  useEffect(() => {
    const abort = new AbortController();
    const isMac = /Macintosh|Mac OS X/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
    if (isMac) void fetch('/api/connect/mac', { signal: abort.signal }).then(r => r.ok ? r.json() : null)
      .then(info => {
        if (abort.signal.aborted) return;
        setDownload(info?.available === true);
      }).catch(() => {});
    // The native app opens this origin after an explicit Connect click. Consume the
    // single-use proof once, before it can be saved in browser history or copied.
    const timer = window.setTimeout(() => {
      setMac(isMac);
      setWindows(/Windows/.test(navigator.userAgent));
      if (location.pathname !== '/connect') return;
      const nonce = /^#connect-mac=([0-9a-f]{64})$/.exec(location.hash)?.[1];
      const provider = new URLSearchParams(location.search).get('assistant');
      if (!nonce || !isProvider(provider)) return;
      window.history.replaceState(null, '', '/connect#computer');
      setSelected(provider);
      void connect(provider, nonce);
    }, 0);
    return () => { clearTimeout(timer); abort.abort(); };
  }, []);
  async function disconnect() {
    const current = getSettings(), grant = current.pendingDisconnect ?? current.device;
    if (!grant || revoking) return;
    setPendingDisconnect(grant, true);
    setRevoking(true); setError('');
    try {
      await disconnectDevice(grant);
      setPendingDisconnect(grant, false);
    } catch {
      setError('Open Sauce Connect on this computer, then retry to finish revoking access.');
    } finally { setRevoking(false); }
  }
  return <section className="rounded-2xl border border-line-strong bg-panel p-4 sm:p-5" aria-label="Computer connection">
    <h3 className="text-lg font-semibold text-text">Pair your computer</h3>
    {working && device && <p role="status" className="mt-2 text-xs text-muted">Connecting your computer…</p>}
    {settings.pendingDisconnect && <div className="mt-3 text-sm">
      <p role="status">Disconnect pending. This browser has stopped using that pairing.</p>
      <button type="button" disabled={revoking} onClick={() => void disconnect()} className="mt-2 text-sauce underline">{revoking ? 'Disconnecting…' : 'Retry disconnect'}</button>
    </div>}
    {device ? <>
      <p role="status" className="mt-2 text-sm text-text">{device.model} is paired with {device.client === 'mac' ? 'this browser' : 'this tab'}.</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">Keep Sauce Connect running while you chat or call.</p>
      {device.capabilities ? <p className="mt-2 text-xs text-muted">{device.capabilities.images ? 'Images and sampled video frames enabled.' : 'Text input only.'} {device.capabilities.web ? 'Web search available.' : 'No built-in web search.'}</p> : <p className="mt-3 text-sm text-text">Your connector supports text only. Stop it with Ctrl+C, run <code className="break-all">{connectCommand}</code>, then disconnect and pair again.</p>}
      <button onClick={disconnect} className="mt-3 text-sm text-sauce underline underline-offset-4">Disconnect computer</button>
    </> : !settings.pendingDisconnect && <>
      <p className="mt-2 text-sm leading-relaxed text-muted">Use the assistant already signed in on your computer for mentor chats and calls.</p>
      <div className="mt-4"><p className="mb-1.5 text-xs text-muted">Assistant</p><ChoicePicker field value={selected} options={choices} label="Computer assistant" title="Choose an assistant" disabled={working} onChange={id => { setSelected(id); setError(''); }} /></div>
      {/* The Mac app works only from a notarized release. Without one, the terminal connector is the Mac path. */}
      {mac && download && <div className="mt-4 flex flex-wrap items-center gap-3">
        <a download href="/api/connect/mac?file=download" className="rounded-xl sauce-bg px-4 py-2.5 text-sm font-semibold text-white">Download for Mac</a>
        <a href={`sauce-connect://open?assistant=${selected}`} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm font-medium text-text hover:bg-panel-strong">Open installed Mac app ↗</a>
        <button type="button" disabled={working} onClick={() => void connect(selected, undefined, 'mac')} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm font-medium text-text disabled:opacity-60">{working ? 'Connecting…' : 'Pair this browser'}</button>
      </div>}
      {mac && download && working && <p role="status" className="mt-2 text-xs text-muted">Approve the pairing request in Sauce Connect on this Mac.</p>}
      {mac && <p className="mt-2 text-xs text-muted">{download
        ? 'Apple silicon · macOS 14 or later. Open the app, choose your assistant and approve the connection.'
        : 'The Mac app isn’t available yet. Connect from Terminal instead, it takes a minute.'}</p>}
      <details className="mt-4 text-sm text-muted" open={!mac || !download || undefined}>
        <summary className="w-fit cursor-pointer font-medium text-text">{mac && download ? 'Terminal setup' : 'Connect in 3 steps'}</summary>
        {demo && <div className="mt-4"><ConnectDemoVideo compact /></div>}
        <ol className="mt-4 space-y-5">
          <Step n={1} title={selected === 'deepseek' ? `Set up ${info.app}` : `Sign in to ${info.app}`}>
            <p>{info.setup} <a href={info.install} target="_blank" rel="noreferrer" className="whitespace-nowrap text-text underline underline-offset-4">Install {info.app} ↗</a></p>
          </Step>
          <Step n={2} title="Start Sauce Connect">
            <p>Needs <a href="https://nodejs.org/en/download" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Node.js 22+</a>. {windows ? 'Download the connector, then run it in PowerShell.' : 'Paste this in Terminal and leave the window open.'}</p>
            {!windows && <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-line-strong bg-bg p-1.5 pl-3">
              <code className="min-w-0 flex-1 self-center break-all py-1 font-mono text-[13px] leading-relaxed text-text">{connectCommand}</code>
              <CopyConnection text={connectCommand} label="Copy" />
            </div>}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <a href="/downloads/sauce-connect.mjs" download="sauce-connect.mjs" className={`inline-flex min-h-10 items-center rounded-full border border-line-strong px-4 text-xs font-medium text-text hover:border-sauce hover:text-sauce ${windows ? 'bg-panel-strong' : 'bg-panel'}`}>Download sauce-connect.mjs ↓</a>
              <span className="text-xs">{windows ? 'Then run' : 'Or download it and run'} <code className="break-all text-text">{runDownloaded}</code></span>
            </div>
          </Step>
          <Step n={3} title={`Pair ${info.app}`}>
            <p>Sauce Connect asks you to approve this browser: type <kbd className="rounded border border-line-strong bg-bg px-1.5 font-mono text-xs text-text">y</kbd> and press Return.</p>
            <button type="button" disabled={working} onClick={() => void connect(selected)} className="mt-3 rounded-xl sauce-bg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{working ? 'Waiting for approval…' : 'Pair ' + info.app}</button>
            {working && <p role="status" className="mt-2 text-xs text-muted">Type y in the Sauce Connect window. Allow local network access if your browser asks.</p>}
          </Step>
        </ol>
      </details>
      <p className="mt-3 text-xs leading-relaxed text-muted">Use a desktop browser on the same computer. Each reply uses a draft and a review. Compatible agents can review pictures and sampled video frames and search the web using your account. Fish Audio handles call audio separately.</p>
      <details className="mt-4 border-t border-line pt-3" open={help} onToggle={e => setHelp(e.currentTarget.open)}>
        <summary className="w-fit cursor-pointer text-sm font-medium text-text underline underline-offset-4">Can’t run it?</summary>
        {help && <NoDownloadHelp name={info.name} url={info.url} onUseKey={onUseKey} mentor={mentor} />}
      </details>
    </>}
    {error && <p role="alert" className="mt-2 text-sm text-red-200">{error}</p>}
  </section>;
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return <li className="grid grid-cols-[28px_1fr] gap-x-3 text-sm leading-relaxed text-muted">
    <span aria-hidden className="mt-px flex size-7 items-center justify-center rounded-full border border-line-strong bg-bg font-mono text-xs text-sauce">{n}</span>
    <div className="min-w-0"><p className="font-medium text-text">{title}</p><div className="mt-1">{children}</div></div>
  </li>;
}
