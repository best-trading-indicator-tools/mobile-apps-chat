'use client';

import { utilityModel } from '@/lib/utility-model';
import { PROVIDERS } from '@/lib/provider-catalog';
import { SEARCH_PROVIDERS, searchConnection, webMode, type SearchProvider, type WebLookup } from '@/lib/web-lookup';
import { useState } from 'react';
import { isMonidKey } from '@/lib/live-social';
import { openSettings, writeSettings, type Settings } from './settings-store';

export function WebLookupStatus({ settings, disabled }: { settings: Settings; disabled: boolean }) {
  const mode = webMode(settings.webMode);
  const connection = searchConnection(settings);
  if (settings.device && (settings.device.capabilities?.web || !connection)) return <label className="mb-2 flex items-center gap-2 text-xs text-muted">Web · {settings.device.model}
    {settings.device.capabilities?.web ? <select aria-label="Paired web search" disabled={disabled} value={mode} onChange={e => writeSettings({ ...settings, webMode: webMode(e.target.value) })} className="rounded border border-line bg-panel px-2 py-1 text-text">
      <option value="auto">Automatic</option><option value="always">Every message</option><option value="off">Off</option>
    </select> : <span>{settings.device.capabilities ? 'Unavailable on this connection' : 'Update Sauce Connect for web search'}</span>}
  </label>;
  const label = mode === 'off' ? 'Web search off' : !connection ? 'Web search not connected' : mode === 'always' ? 'Web search on' : 'Web search automatic';
  return <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-dim">
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="8" cy="8" r="6" /><ellipse cx="8" cy="8" rx="2.5" ry="6" /><path d="M2 8h12" /></svg>
    <span>{label}{settings.device && connection && mode !== 'off' ? ` · ${PROVIDERS[connection.provider].label} API` : ''}</span>
    <button type="button" disabled={disabled} onClick={() => openSettings({ provider: connection?.provider || (settings.searchProvider && settings.searchProvider !== 'auto' ? settings.searchProvider : 'openai'), forSearch: true })} aria-label={mode !== 'off' && !connection ? 'Connect web search' : 'Web search settings'} className="text-muted underline underline-offset-4 hover:text-text disabled:opacity-40">{mode !== 'off' && !connection ? 'Connect' : 'Settings'}</button>
  </div>;
}

function MonidKeySettings({ settings }: { settings: Settings }) {
  const [draft, setDraft] = useState('');
  const valid = isMonidKey(draft.trim());
  return <div className="space-y-2 border-t border-line pt-3">
    <p className="leading-relaxed text-text">Live TikTok, YouTube and X posts</p>
    <p className="leading-relaxed">Questions like “best TikTok videos in my niche this week” search the platforms live through Monid. Sauce’s shared free quota can run out; add your own free Monid key (<a href="https://app.monid.ai" target="_blank" rel="noreferrer" className="underline underline-offset-4">app.monid.ai</a> → API keys) to keep searching. It stays in this browser and is only sent to Monid for these lookups.</p>
    {settings.monidKey
      ? <div className="flex items-center gap-3"><span>Monid key saved · {settings.monidKey.slice(0, 11)}…{settings.monidKey.slice(-3)}</span>
          <button type="button" onClick={() => writeSettings({ ...settings, monidKey: undefined })} className="text-muted underline underline-offset-4 hover:text-text">Remove</button></div>
      : <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (valid) { writeSettings({ ...settings, monidKey: draft.trim() }); setDraft(''); } }}>
          <input type="password" aria-label="Monid API key" autoComplete="off" placeholder="monid_live_…" value={draft} onChange={e => setDraft(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-line bg-[#19191f] px-3 py-2.5 text-text" />
          <button type="submit" disabled={!valid} className="rounded-xl sauce-bg px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40">Save</button>
        </form>}
  </div>;
}

export function WebSearchSettings({ settings, disabled }: { settings: Settings; disabled: boolean }) {
  const mode = webMode(settings.webMode);
  const connection = searchConnection(settings);
  return <fieldset disabled={disabled} className="space-y-3 text-xs text-muted disabled:opacity-40">
    <p className="leading-relaxed">Sauce searches automatically when your question needs outside evidence. All mentors share the same sources.</p>
    <label className="block">Search behavior
      <select aria-label="Web search mode" value={mode} onChange={e => writeSettings({ ...settings, webMode: webMode(e.target.value) })} className="mt-1.5 w-full rounded-xl border border-line bg-[#19191f] px-3 py-2.5 text-text">
        <option value="auto">Automatic (recommended)</option><option value="always">Search every message</option><option value="off">Off</option>
      </select>
    </label>
    {mode !== 'off' && <>
      <label className="block">Search provider
        <select aria-label="Web search provider" value={settings.searchProvider || 'auto'} onChange={e => writeSettings({ ...settings, searchProvider: e.target.value as SearchProvider | 'auto' })} className="mt-1.5 w-full rounded-xl border border-line bg-[#19191f] px-3 py-2.5 text-text">
          <option value="auto">{connection ? `Automatic · ${PROVIDERS[connection.provider].label}` : 'Automatic · use a connected key'}</option>
          {SEARCH_PROVIDERS.map(provider => <option key={provider} value={provider}>{PROVIDERS[provider].label}{settings.keys[provider] ? '' : ' · connect key'}</option>)}
        </select>
      </label>
      <p className="leading-relaxed">{connection
        ? `Relevant question text goes to ${PROVIDERS[connection.provider].label} (${utilityModel(connection.provider, connection.model)}) for shared research. Your mentor answer model stays the same. Provider charges apply. Searching every message can add time and cost.`
        : 'Connect OpenAI, Claude or Grok above to enable web research, including when your chat uses DeepSeek or Gemini.'}</p>
      <MonidKeySettings settings={settings} />
    </>}
  </fieldset>;
}

const PLATFORM_LABEL = { tiktok: 'TikTok', youtube: 'YouTube', x: 'X' } as const;
const compact = (n: number | null) => n === null ? '' : Intl.NumberFormat('en', { notation: 'compact' }).format(n);

function SocialSources({ social, expanded }: { social: NonNullable<WebLookup['social']>; expanded: boolean }) {
  if (social.status !== 'found') return social.note ? <p role="status" className="mt-3 text-xs text-muted">{social.note}
    {social.reason ? <> <button type="button" onClick={() => openSettings({ forSearch: true })} className="text-sauce underline underline-offset-4">{social.reason === 'quota' ? 'Add your Monid key' : 'Monid settings'}</button></> : null}</p> : null;
  return <details open={expanded || undefined} className="mt-4 rounded-xl border border-line px-4 py-3 text-xs text-muted bg-panel">
    <summary className="cursor-pointer text-text">{social.posts.length} live {social.platforms.map(p => PLATFORM_LABEL[p]).join('/')} post{social.posts.length === 1 ? '' : 's'} · “{social.query}” · last {social.days} days</summary>
    <p className="mt-2 text-[11px] text-dim">Ranked by views · checked {new Date(social.checkedAt).toLocaleString()} · shared with all mentors</p>
    <ul className="mt-3 space-y-2">{social.posts.map(post => <li key={post.url}>
      <a className="text-sauce underline underline-offset-4 break-words" href={post.url} target="_blank" rel="noreferrer">{post.text.slice(0, 90) || post.url} ↗</a>
      <span className="ml-2 text-dim">{PLATFORM_LABEL[post.platform]}{post.author ? ` · @${post.author}` : ''}{post.views !== null ? ` · ${compact(post.views)} views` : ''} · {new Date(post.postedAt).toLocaleDateString()}</span>
    </li>)}</ul>
  </details>;
}

export function WebLookupSources({ lookup, expanded = false }: { lookup?: WebLookup; expanded?: boolean }) {
  if (!lookup) return null;
  const social = lookup.social ? <SocialSources social={lookup.social} expanded={expanded} /> : null;
  return <>{social}<WebSources lookup={lookup} expanded={expanded} /></>;
}

function WebSources({ lookup, expanded }: { lookup: WebLookup; expanded: boolean }) {
  const pages = lookup.pages?.length ? <p className="mt-3 text-xs text-muted">Read {lookup.pages.map((page, i) => <span key={page.url}>{i ? ', ' : ''}<a className="text-sauce underline underline-offset-4 break-words" href={page.url} target="_blank" rel="noreferrer">{page.title} ↗</a></span>)} · shared with all mentors</p> : null;
  if (lookup.status === 'off' || lookup.status === 'skipped') return pages || (lookup.note ? <p role="status" className="mt-3 text-xs text-muted">{lookup.note}</p> : null);
  if (lookup.status === 'unavailable' && lookup.social?.status === 'found') return pages;
  if (lookup.status !== 'searched') return <>{pages}<p role="status" className="mt-3 text-xs text-muted">{lookup.note || 'Web lookup unavailable. Answers use existing context.'}</p></>;
  return <>{pages}<details open={expanded || undefined} className="mt-4 rounded-xl border border-line px-4 py-3 text-xs text-muted bg-panel">
    <summary className="cursor-pointer text-text">{lookup.sources.length} web source{lookup.sources.length === 1 ? '' : 's'} · shared with all mentors</summary>
    <p className="mt-2 text-[11px] text-dim">{lookup.provider && PROVIDERS[lookup.provider].label} · checked {new Date(lookup.checkedAt).toLocaleString()}</p>
    <ul className="mt-3 space-y-2">{lookup.sources.map(source => <li key={source.url}>
      <a className="text-sauce underline underline-offset-4 break-words" href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>
      <span className="ml-2 text-dim">{new URL(source.url).hostname}</span>
    </li>)}</ul>
  </details>{lookup.note && lookup.pages === undefined && /linked page|shared Claude chats/.test(lookup.note) ? <p role="status" className="mt-3 text-xs text-muted">{lookup.note}</p> : null}</>;
}
