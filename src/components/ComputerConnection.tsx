'use client';

import { useEffect, useRef, useState } from 'react';
import { getSettings, openSettings, useSettings, writeSettings } from './settings-store';
import { ChoicePicker } from './ChoicePicker';
import { NoDownloadHelp } from './NoDownloadHelp';
import { pairDevice, disconnectDevice } from '@/lib/device-connection';
import { type ProviderId } from '@/lib/provider-catalog';

export const ASSISTANTS = {
  openai: { name: 'ChatGPT', app: 'Codex', url: 'https://chatgpt.com/', install: 'https://developers.openai.com/codex/cli/', setup: 'Sign in to Codex with your ChatGPT account using codex login.' },
  anthropic: { name: 'Claude', app: 'Claude Code', url: 'https://claude.ai/new', install: 'https://code.claude.com/docs/en/setup', setup: 'Run claude auth login. You confirm each mentor reply in the terminal running Sauce Connect.' },
  grok: { name: 'Grok', app: 'Grok CLI', url: 'https://grok.com/', install: 'https://docs.x.ai/build/overview', setup: 'Sign in with grok login. Your account needs access to Grok CLI.' },
  gemini: { name: 'Gemini', app: 'Antigravity', url: 'https://gemini.google.com/app', install: 'https://antigravity.google/docs/install', setup: 'Open agy and sign in with your Google account. Sauce uses the Gemini Flash agent.' },
  deepseek: { name: 'DeepSeek', app: 'Ollama', url: 'https://chat.deepseek.com/', install: 'https://ollama.com/download', setup: 'Start Ollama and run ollama pull deepseek-r1:8b. Replies use your computer, independently of your DeepSeek web account.' },
} satisfies Record<ProviderId, { name: string; app: string; url: string; install: string; setup: string }>;

const choices = (Object.keys(ASSISTANTS) as ProviderId[]).map(id => ({ id, label: ASSISTANTS[id].name, detail: ASSISTANTS[id].app }));

export function ComputerConnection({ onReady, onUseKey = () => openSettings({ method: 'api' }), mentor }: { onReady?: () => void; onUseKey?: () => void; mentor?: string }) {
  const settings = useSettings();
  const [selected, setSelected] = useState<ProviderId>(settings.device?.provider ?? settings.provider ?? 'openai');
  const [working, setWorking] = useState(false), [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const action = useRef<AbortController | null>(null);
  useEffect(() => () => action.current?.abort(), []);
  const info = ASSISTANTS[selected], device = settings.device;
  async function connect() {
    if (working) return;
    const controller = new AbortController();
    action.current = controller; setError(''); setWorking(true);
    try {
      const paired = await pairDevice(selected, AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]));
      controller.signal.throwIfAborted();
      writeSettings({ ...getSettings(), device: paired });
      onReady?.();
    } catch (e) { if (!controller.signal.aborted) { setError(e instanceof Error ? e.message : 'Unable to pair. Try again.'); setHelp(true); } }
    finally { if (!controller.signal.aborted) setWorking(false); }
  }
  function disconnect() {
    const current = getSettings();
    if (current.device) void disconnectDevice(current.device).catch(() => {});
    writeSettings({ ...current, device: undefined }); setError('');
  }
  return <section className="rounded-2xl border border-line-strong bg-panel p-4 sm:p-5" aria-label="Computer connection">
    <h3 className="text-lg font-semibold text-text">Pair your computer</h3>
    {device ? <>
      <p role="status" className="mt-2 text-sm text-text">{device.model} is paired with this tab.</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">Keep Sauce Connect running while you chat or call.</p>
      {device.capabilities ? <p className="mt-2 text-xs text-muted">{device.capabilities.images ? 'Images and sampled video frames enabled.' : 'Text input only.'} {device.capabilities.web ? 'Web search available.' : 'No built-in web search.'}</p> : <p className="mt-3 text-sm text-text">Your connector supports text only. <a href="/downloads/sauce-connect.mjs" download="sauce-connect-v2.mjs" className="underline">Download the update</a>, stop the old connector with Ctrl+C, run <code>node sauce-connect-v2.mjs</code> in Downloads, then disconnect and pair again.</p>}
      <button onClick={disconnect} className="mt-3 text-sm text-sauce underline underline-offset-4">Disconnect computer</button>
    </> : <>
      <p className="mt-2 text-sm leading-relaxed text-muted">Your signed-in assistant writes the replies. No model API key is needed.</p>
      <div className="mt-4"><p className="mb-1.5 text-xs text-muted">Assistant</p><ChoicePicker field value={selected} options={choices} label="Computer assistant" title="Choose an assistant" disabled={working} onChange={id => { setSelected(id); setError(''); }} /></div>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
        <li><a href={info.install} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Set up {info.app}</a>. {info.setup}</li>
        <li><a href="/downloads/sauce-connect.mjs" download="sauce-connect.mjs" className="text-text underline underline-offset-4">Download Sauce Connect</a>. With <a href="https://nodejs.org/en/download" target="_blank" rel="noreferrer" className="underline">Node.js 22+</a>, run this command in the download folder and keep the terminal open.<code className="mt-2 block select-all rounded-lg border border-line bg-bg px-3 py-2 font-mono text-sm text-text">node sauce-connect.mjs</code></li>
      </ol>
      <p className="mt-3 text-xs text-muted">When the terminal says “Sauce Connect is ready”, pair below.</p>
      <button type="button" disabled={working} onClick={() => void connect()} className="mt-4 rounded-xl sauce-bg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{working ? 'Waiting for your terminal…' : 'Pair ' + info.app}</button>
      {working && <p role="status" className="mt-2 text-xs text-muted">Allow local network access in your browser, then confirm in the terminal.</p>}
      <p className="mt-3 text-xs leading-relaxed text-muted">Use a desktop browser on the same computer. Each reply uses a draft and a review. Compatible agents can review pictures and sampled video frames and search the web using your account. Fish Audio handles call audio separately.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-200">{error}</p>}
      <details className="mt-4 border-t border-line pt-3" open={help} onToggle={e => setHelp(e.currentTarget.open)}>
        <summary className="w-fit cursor-pointer text-sm font-medium text-text underline underline-offset-4">Download blocked?</summary>
        {help && <NoDownloadHelp name={info.name} url={info.url} onUseKey={onUseKey} mentor={mentor} />}
      </details>
    </>}
  </section>;
}
