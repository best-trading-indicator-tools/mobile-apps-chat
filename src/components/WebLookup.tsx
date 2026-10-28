'use client';

import { PROVIDERS } from '@/lib/provider-catalog';
import { SEARCH_PROVIDERS, searchConnection, webMode, type SearchProvider, type WebLookup } from '@/lib/web-lookup';
import { openSettings, writeSettings, type Settings } from './settings-store';

export function WebLookupControls({ settings, disabled }: { settings: Settings; disabled: boolean }) {
  const mode = webMode(settings.webMode);
  const connection = searchConnection(settings);
  return <div className="mb-2 text-[11px] text-dim">
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-1.5">Web
        <select aria-label="Web search mode" disabled={disabled} value={mode} onChange={e => writeSettings({ ...settings, webMode: webMode(e.target.value) })} className="rounded-lg border border-line bg-bg px-2 py-1 text-muted disabled:opacity-40">
          <option value="auto">Auto</option><option value="always">Always</option><option value="off">Off</option>
        </select>
      </label>
      {mode !== 'off' && <>
        <select aria-label="Web search provider" disabled={disabled} value={settings.searchProvider || 'auto'} onChange={e => writeSettings({ ...settings, searchProvider: e.target.value as SearchProvider | 'auto' })} className="max-w-full rounded-lg border border-line bg-bg px-2 py-1 text-muted disabled:opacity-40">
          <option value="auto">{connection ? `Auto · ${PROVIDERS[connection.provider].label}` : 'Choose a search key'}</option>
          {SEARCH_PROVIDERS.map(provider => <option key={provider} value={provider}>{PROVIDERS[provider].label}{settings.keys[provider] ? '' : ' · connect key'}</option>)}
        </select>
        {!connection && <button type="button" disabled={disabled} onClick={() => openSettings({ provider: settings.searchProvider && settings.searchProvider !== 'auto' ? settings.searchProvider : 'openai', forSearch: true })} className="text-sauce underline underline-offset-4">Connect search key</button>}
      </>}
    </div>
    {mode !== 'off' && <p className="mt-1 leading-relaxed">{connection
      ? `One shared lookup via ${PROVIDERS[connection.provider].label}. Relevant question text goes to its search service; provider charges apply.`
      : 'Connect OpenAI, Claude or Grok for shared web search, even when chatting with DeepSeek or Gemini.'}</p>}
  </div>;
}

export function WebLookupSources({ lookup }: { lookup?: WebLookup }) {
  if (!lookup || lookup.status === 'off') return null;
  if (lookup.status === 'skipped') return <p className="mt-3 text-[11px] text-dim">Web auto: no lookup needed for this message.</p>;
  if (lookup.status !== 'searched') return <p role="status" className="mt-3 text-xs text-muted">{lookup.note || 'Web lookup unavailable. Answers use existing context.'}</p>;
  return <details className="mt-4 rounded-xl border border-line px-4 py-3 text-xs text-muted">
    <summary className="cursor-pointer text-text">{lookup.sources.length} web source{lookup.sources.length === 1 ? '' : 's'} · shared with all mentors</summary>
    <p className="mt-2 text-[11px] text-dim">{lookup.provider && PROVIDERS[lookup.provider].label} · checked {new Date(lookup.checkedAt).toLocaleString()}</p>
    <ul className="mt-3 space-y-2">{lookup.sources.map(source => <li key={source.url}>
      <a className="text-sauce underline underline-offset-4 break-words" href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>
      <span className="ml-2 text-dim">{new URL(source.url).hostname}</span>
    </li>)}</ul>
  </details>;
}
