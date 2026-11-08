'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import type { StoreListing } from '@/lib/app-profile';
import type { StoreSearchFilter, StoreSearchResponse } from '@/lib/store-search-types';
import { StorePlatformIcon } from './StorePlatformIcon';

const stores = { apple: 'App Store', google: 'Google Play' };
export function StoreAppSearch({ country, onCountry, listings, disabled, onSelect, quickSelect = false, query, onQuery, isLink }: {
  country: string; onCountry: (country: string) => void; listings: StoreListing[];
  query: string; onQuery: (value: string) => void; isLink: boolean;
  disabled: boolean; onSelect: (url: string) => void; quickSelect?: boolean;
}) {
  const [store, setStore] = useState<StoreSearchFilter>('all');
  const [retry, setRetry] = useState(0);
  const [response, setResponse] = useState<{ key: string; data?: StoreSearchResponse; error?: string } | null>(null);
  const term = query.trim();
  const valid = !isLink && term.length >= 2 && term.length <= 80 && /^[a-z]{2}$/i.test(country);
  const key = JSON.stringify([term, country, store, retry]);
  const current = response?.key === key ? response : null;
  useEffect(() => {
    if (!valid) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/app-profile/search', { method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: term, country, store }) });
        const data = await res.json();
        if (!res.ok || !Array.isArray(data.results) || !Array.isArray(data.unavailable)) throw new Error(data.error || 'Search could not finish. Try again or paste a store link.');
        if (!ctrl.signal.aborted) setResponse({ key, data });
      } catch (error) {
        if (!ctrl.signal.aborted) setResponse({ key, error: error instanceof Error ? error.message : 'Search could not finish.' });
      }
    }, 700);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [key, term, country, store, valid]);

  return <div>
    <label htmlFor="app-name-search" className="product-store-label">Search for your app</label>
    <div className="product-store-query">
      <div className="product-store-entry">
        <svg className="product-store-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
        <input id="app-name-search" type="text" autoComplete="off" maxLength={2000} value={query} disabled={disabled}
        onChange={event => onQuery(event.target.value)}
        onKeyDown={event => { if (isLink && event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); onSelect(term); } }}
        placeholder="Type an app name or paste a store link"
        className="product-store-input" />
      </div>
      {isLink && <button type="button" disabled={disabled} onClick={() => onSelect(term)} className="product-profile-save">
        {disabled ? 'Importing…' : quickSelect ? 'Use app' : 'Import'}
      </button>}
    </div>
    {!isLink && <>
    <details className="product-store-filters"><summary>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 6h7m4 0h5M2 14h3m4 0h9"/><circle cx="11" cy="6" r="2"/><circle cx="7" cy="14" r="2"/></svg>
      {store === 'all' ? 'Both stores' : stores[store]} · {country || 'US'}<span className="sr-only"> · Change search filters</span>
    </summary>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label>Store <select aria-label="Search app store" value={store} disabled={disabled} onChange={event => setStore(event.target.value as StoreSearchFilter)} className="rounded-lg border border-line bg-bg p-2 text-muted"><option value="all">Both stores</option><option value="apple">App Store</option><option value="google">Google Play</option></select></label>
        <label>Country <input aria-label="App search country" title="Two-letter storefront country" maxLength={2} value={country} disabled={disabled} onChange={event => onCountry(event.target.value.replace(/[^a-z]/gi, '').toUpperCase())} onBlur={() => { if (!/^[a-z]{2}$/i.test(country)) onCountry('US'); }} className="w-14 rounded-lg border border-line bg-bg p-2 uppercase text-muted" /></label>
      </div>
    </details>
    <div role="status" aria-live="polite" className="product-store-status">
      {term.length === 1 ? 'Enter one more character to search.' : term.length > 80 ? 'Use a shorter app name.' : term && !valid ? 'Enter a two-letter store country.' : valid && !current ? 'Searching the stores…' : null}
      {current?.error && <p className="text-amber-200/80">{current.error} <button type="button" onClick={() => setRetry(value => value + 1)} className="text-sauce underline">Retry</button></p>}
      {!!current?.data?.unavailable.length && <p className="text-amber-200/80">{current.data.unavailable.map(s => stores[s]).join(' and ')} search is unavailable. {current.data.results.length ? 'Other store results are shown.' : 'Try again or paste a store link.'} <button type="button" onClick={() => setRetry(value => value + 1)} className="text-sauce underline">Retry</button></p>}
      {current?.data && !current.data.unavailable.length && !current.data.results.length && <p>No apps found. Try another name, change the search country or paste the store link.</p>}
      {!!current?.data?.results.length && <p>{current.data.results.length} matches · {quickSelect ? 'Choose one app to use in this brief.' : 'Choose a listing to add to this product profile.'}</p>}
    </div>
    {!!current?.data?.results.length && <ul aria-label="Matching apps" className="mt-2 max-h-80 space-y-1 overflow-y-auto rounded-xl border border-line p-1 bg-panel">
      {current.data.results.map(app => {
        const added = listings.some(listing => listing.platform === app.platform && listing.appId === app.appId);
        return <li key={`${app.platform}/${app.appId}`} className="flex items-center gap-1 rounded-lg hover:bg-panel-strong">
          <button type="button" disabled={disabled || added} aria-label={`${quickSelect ? 'Use' : 'Import'} ${app.name} from ${stores[app.platform]}`} onClick={() => onSelect(app.url)} className="flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left disabled:opacity-50">
            {app.icon ? <img src={app.icon} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-xl object-cover" /> : <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line text-muted bg-panel">{app.name[0]}</span>}
            <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><span className="truncate text-sm font-medium" title={app.name}>{app.name}</span><StorePlatformIcon platform={app.platform} /></span><span className="mt-0.5 block truncate text-xs text-muted">{app.developer || 'Developer not listed'}{app.category ? ` · ${app.category}` : ''}</span><span className="mt-1 block text-[10px] text-dim">{stores[app.platform]} · {app.country.toUpperCase()}</span></span>
            <span className="shrink-0 text-xs text-sauce">{added ? 'Added ✓' : quickSelect ? 'Use app' : 'Import'}</span>
          </button>
          <a href={app.url} target="_blank" rel="noreferrer" aria-label={`View ${app.name} on ${stores[app.platform]}`} className="rounded-lg p-2 text-muted hover:text-text">↗</a>
        </li>;
      })}
    </ul>}
    </>}
  </div>;
}
