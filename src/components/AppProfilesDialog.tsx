'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { PRODUCT_TYPES, cleanListing, emptyAppProfile, parseStoreUrl, storeCountryFromUrl, withStoreListing, type AppProfile } from '@/lib/app-profile';
import { getAppProfiles, useAppProfiles, type OpenAppsOptions } from './app-profile-store';
import { trapDialogFocus } from './dialog-focus';
import { StoreAppSearch } from './StoreAppSearch';
import { StorePlatformIcon } from './StorePlatformIcon';
import { APP_STAGES, BUSINESS_MODELS } from '@/lib/app-memory';
const field = 'w-full rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-sm outline-none focus:border-sauce';
const button = 'bg-panel rounded-xl border border-line-strong px-3 py-2 text-sm text-muted hover:text-text hover:bg-panel-strong disabled:opacity-40';

export function AppProfilesDialog() {
  const library = useAppProfiles();
  const dialog = useRef<HTMLDialogElement>(null);
  const callback = useRef<OpenAppsOptions['onSelect']>(undefined);
  const importAbort = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [quickSelect, setQuickSelect] = useState(false);
  const [draft, setDraft] = useState<AppProfile | null>(null);
  const [url, setUrl] = useState('');
  const [country, setCountry] = useState('US');
  const [importMode, setImportMode] = useState<'search' | 'url'>('search');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState<AppProfile | null>(null);
  useEffect(() => {
    const show = (event: Event) => {
      const options = (event as CustomEvent<OpenAppsOptions>).detail;
      const apps = getAppProfiles().getSnapshot().profiles;
      callback.current = options?.onSelect;
      setQuickSelect(!!options?.quickSelect && !options?.id);
      setDraft(options?.id ? apps.find(p => p.id === options.id) || null : options?.quickSelect ? emptyAppProfile() : apps.length ? null : emptyAppProfile());
      setUrl(''); setCountry('US'); setImportMode('search'); setError(''); setOpen(true);
    };
    window.addEventListener('sauce:open-apps', show);
    return () => window.removeEventListener('sauce:open-apps', show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current; el?.showModal();
    const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { importAbort.current?.abort(); el?.close(); document.body.style.overflow = previous; };
  }, [open]);
  function close() { importAbort.current?.abort(); setBusy(false); setOpen(false); }
  function chooseApp(id: string | null) {
    try { getAppProfiles().select(id); if (callback.current) callback.current(id); else window.dispatchEvent(new CustomEvent('sauce:use-app', { detail: id })); close(); } catch (e) { setError((e as Error).message); }
  }
  function save() {
    if (!draft || busy) return;
    try {
      const latest = getAppProfiles().getSnapshot().profiles.find(p => p.id === draft.id);
      const profile = getAppProfiles().save({ ...draft, ...(latest ? { memories: latest.memories } : {}) });
      chooseApp(profile.id);
    } catch (e) { setError((e as Error).message); }
  }
  async function importLink(link = url) {
    if (!draft || busy || importAbort.current || !link.trim()) return;
    const ctrl = new AbortController(); importAbort.current = ctrl;
    setBusy(true); setError('');
    try {
      if (quickSelect) {
        const target = parseStoreUrl(link, country);
        const existing = getAppProfiles().getSnapshot().profiles.find(p => p.listings.some(l => l.platform === target.platform && l.appId === target.appId));
        if (existing) { chooseApp(existing.id); return; }
      }
      const res = await fetch('/api/app-profile/import', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: link, country }) });
      const data = await res.json();
      ctrl.signal.throwIfAborted();
      if (!res.ok) throw new Error(data.error || 'This listing could not be imported. You can still fill in the profile yourself.');
      const listing = cleanListing(data.listing);
      if (quickSelect) {
        const profile = getAppProfiles().save(withStoreListing(draft, listing));
        chooseApp(profile.id);
        return;
      }
      setDraft(current => current ? withStoreListing(current, listing) : current);
      setUrl('');
    } catch (e) { if (!ctrl.signal.aborted) setError((e as Error).message); }
    finally { if (importAbort.current === ctrl) { setBusy(false); importAbort.current = null; } }
  }
  function update(changes: Partial<AppProfile>) { setDraft(current => current ? { ...current, ...changes } : current); }
  let importRegion: { country: string; fromUrl: boolean } | null = null;
  try {
    const target = parseStoreUrl(url, country);
    importRegion = { country: target.country.toUpperCase(), fromUrl: !!storeCountryFromUrl(new URL(url.trim())) };
  } catch { /* Wait for a valid store link before showing region options. */ }
  if (!open) return null;
  return <dialog ref={dialog} aria-labelledby="apps-title" onCancel={event => { event.preventDefault(); close(); }} onKeyDown={trapDialogFocus}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-3xl border border-line-strong bg-[#111114] p-5 text-text shadow-2xl backdrop:bg-bg sm:p-7">
    <div className="mb-5 flex items-start justify-between gap-4">
      <div><p className="eyebrow mb-2 text-sauce">YOUR PRODUCT CONTEXT</p><h2 id="apps-title" className="text-2xl font-semibold">{draft ? 'Your app or SaaS.' : 'My products'}</h2><p className="mt-2 text-sm text-muted">Save your product details once. Bring them into any mentor chat.</p></div>
      <button onClick={close} className="rounded-lg px-2 py-1 text-xl text-muted" aria-label="Close product profiles">×</button>
    </div>
    {(error || library.error) && <p role="alert" className="mb-4 rounded-xl border border-[#65343c] p-3 text-sm text-red-200 bg-panel">{error || library.error}</p>}
    {!draft ? <>
      <div className="space-y-2">{library.profiles.map(profile => <div key={profile.id} className="flex items-center gap-3 rounded-xl border border-line p-3 bg-panel">
        {profile.listings[0]?.icon && <img src={profile.listings[0].icon} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-xl object-cover" />}
        <div className="min-w-0 flex-1"><p className="flex items-center gap-1.5"><span className="truncate font-medium">{profile.name}</span>{profile.listings.map(listing => <StorePlatformIcon key={listing.platform} platform={listing.platform} />)}</p><p className="text-xs text-dim">{library.defaultId === profile.id ? 'Default for new chats' : profile.productType ? PRODUCT_TYPES[profile.productType] : 'Saved product'}</p></div>
        <button className={button} onClick={() => { setDraft(profile); setQuickSelect(false); setError(''); }}>Edit</button>
        <button className={button} onClick={() => chooseApp(profile.id)}>Use</button>
      </div>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button className={button} onClick={() => { setDraft(emptyAppProfile()); setError(''); }}>+ Add product</button><button className={button} onClick={() => chooseApp(null)}>Use no product context</button></div>
    </> : <div className="space-y-5">
      <div role="group" aria-label="Product type" className="grid grid-cols-3 gap-2">
        {Object.entries(PRODUCT_TYPES).map(([type, label]) => <button key={type} type="button" disabled={busy} aria-pressed={draft.productType === type}
          onClick={() => { update({ productType: type as AppProfile['productType'] }); if (type !== 'mobile') setQuickSelect(false); setError(''); }}
          className={`${button} min-h-12 ${draft.productType === type ? '!border-sauce !text-sauce !bg-sauce-soft' : ''}`}>{label}</button>)}
      </div>
      {!draft.productType && quickSelect && <p className="text-sm text-muted">Choose a product type to get started. An idea is enough; you don’t need a live product yet.</p>}
      {(draft.productType === 'mobile' || draft.productType === 'both' || draft.listings.length > 0) && <>
      <div className="rounded-2xl border border-line p-4 bg-panel">
        <div role="group" aria-label="Find your app" className="mb-4 flex gap-2">
          <button type="button" aria-pressed={importMode === 'search'} disabled={busy} onClick={() => setImportMode('search')} className={`${button} ${importMode === 'search' ? '!border-sauce !text-sauce !bg-sauce-soft' : ''}`}>Search by name</button>
          <button type="button" aria-pressed={importMode === 'url'} disabled={busy} onClick={() => setImportMode('url')} className={`${button} ${importMode === 'url' ? '!border-sauce !text-sauce !bg-sauce-soft' : ''}`}>Paste URL</button>
        </div>
        {importMode === 'search' ? <StoreAppSearch country={country} onCountry={setCountry} listings={draft.listings} disabled={busy} quickSelect={quickSelect} onSelect={link => void importLink(link)} /> : <>
        <label htmlFor="app-store-url" className="mb-2 block text-sm font-medium">Import an App Store or Google Play link</label>
        <div className="flex flex-wrap gap-2"><input id="app-store-url" type="url" value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void importLink(); } }} placeholder="https://apps.apple.com/… or https://play.google.com/…" className={`${field} min-w-0 flex-1 basis-64`} disabled={busy} maxLength={2000} />
          <button className={button} disabled={busy || !url.trim()} onClick={() => void importLink()}>{busy ? 'Importing…' : quickSelect ? 'Use app' : 'Import'}</button></div>
        {importRegion && (importRegion.fromUrl
          ? <p className="mt-2 text-xs text-dim">Country detected from link: {importRegion.country}</p>
          : <details key={url} className="mt-2 text-xs text-dim">
            <summary className="cursor-pointer">No country in this link. Using {importRegion.country}. <span className="text-sauce">Change country</span></summary>
            <label className="mt-2 flex items-center gap-2">Store country
              <input aria-label="Store country code" placeholder="US" title="Optional two-letter country code for links without a country" maxLength={2} className={`${field} !w-16 uppercase`} value={country} onChange={e => setCountry(e.target.value.replace(/[^a-z]/gi, '').toUpperCase())} disabled={busy} />
              <span>Optional. Prices and availability can vary by country.</span>
            </label>
          </details>)}
        </>}
        {busy && importMode === 'search' && <p role="status" className="mt-3 text-xs text-sauce">Importing the selected app…</p>}
        <p className="mt-2 text-xs leading-relaxed text-dim">{quickSelect ? 'Choosing a result saves one app and closes this picker. Use Edit product afterward to add details or link its other store listing.' : 'Add the iOS and Android listings of the same app to one profile. Importing fills this editor; Save & use product below confirms your changes.'}</p>
      </div>
      </>}
      {quickSelect ? <div className="flex flex-wrap gap-4 text-sm"><button disabled={busy} className="text-sauce disabled:opacity-40" onClick={() => setQuickSelect(false)}>Enter details manually</button>{library.profiles.length > 0 && <button disabled={busy} className="text-muted disabled:opacity-40" onClick={() => setDraft(null)}>Choose a saved product</button>}</div> : <>
      <label className="block text-sm">Product name<input className={`${field} mt-2`} value={draft.name} maxLength={160} onChange={e => update({ name: e.target.value })} placeholder="Your app, SaaS or idea" /></label>
      <label className="block text-sm">Website <span className="text-dim">(optional)</span><input type="url" className={`${field} mt-2`} value={draft.website || ''} maxLength={2000} onChange={e => update({ website: e.target.value })} placeholder="https://yourproduct.com" /><span className="mt-2 block text-xs leading-relaxed text-dim">Saved as context for your mentors. Adding a link doesn’t import or analyze its pages.</span></label>
      <label className="block text-sm">What does your product do?<textarea className={`${field} mt-2`} rows={3} value={draft.description || ''} maxLength={5000} onChange={e => update({ description: e.target.value })} placeholder="Describe your app, SaaS or idea, the problem it solves and its main features." /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">Stage<select className={`${field} mt-2`} value={draft.stage || ''} onChange={e => update({ stage: e.target.value as AppProfile['stage'] || undefined })}><option value="">Not specified</option>{APP_STAGES.map(stage => <option key={stage} value={stage}>{stage}</option>)}</select></label>
        <label className="block text-sm">Business model<select className={`${field} mt-2`} value={draft.businessModel || ''} onChange={e => update({ businessModel: e.target.value as AppProfile['businessModel'] || undefined })}><option value="">Not specified</option>{BUSINESS_MODELS.map(model => <option key={model} value={model}>{model}</option>)}</select></label>
      </div>
      {draft.listings.map(listing => <section key={listing.platform} className="rounded-2xl border border-line p-4 bg-panel">
        <div className="flex items-start gap-3">
          {listing.icon && <img src={listing.icon} alt={`${listing.name} logo`} referrerPolicy="no-referrer" className="h-12 w-12 rounded-xl object-cover" />}
          <div className="min-w-0 flex-1"><a href={listing.url} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-sauce"><span className="min-w-0">{listing.name}</span><StorePlatformIcon platform={listing.platform} /><span aria-hidden="true">↗</span></a><p className="mt-1 text-xs text-dim">{listing.platform === 'apple' ? 'App Store' : 'Google Play'} · {listing.country.toUpperCase()} · Imported {new Date(listing.fetchedAt).toLocaleDateString()}</p><p className="mt-1 text-xs text-muted">{listing.developer} · {listing.category}</p></div>
          <button className="text-xs text-muted disabled:opacity-40" disabled={busy} onClick={() => void importLink(listing.url)}>Refresh</button>
          <button aria-label={`Remove ${listing.platform === 'apple' ? 'App Store' : 'Google Play'} listing`} disabled={busy} className="text-muted" onClick={() => update({ listings: draft.listings.filter(l => l.platform !== listing.platform), selectedScreenshots: draft.selectedScreenshots.filter(s => !listing.screenshots.includes(s)) })}>×</button>
        </div>
        <p className="mt-3 text-sm">Download: {listing.downloadPrice}</p>
        <details className="mt-3 text-sm text-muted"><summary className="cursor-pointer">Description, pricing & details</summary>
          <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed">{listing.description}</p>
          {!!listing.purchases.length && <ul className="mt-3 space-y-1 text-xs">{listing.purchases.map((p, i) => <li key={i}>{p}</li>)}</ul>}
          <p className="mt-3 text-xs leading-relaxed">{listing.pricingNote}</p>
          <p className="mt-2 text-xs">{[listing.rating, listing.version && `Version ${listing.version}`].filter(Boolean).join(' · ')}</p>
        </details>
        {listing.warnings.map(w => <p key={w} className="mt-2 text-xs text-amber-200/80">{w}</p>)}
        {!!listing.screenshots.length && <div className="mt-4"><div className="mb-2 flex flex-wrap items-center gap-3 text-xs"><p className="text-muted">ASO screenshots · {listing.screenshots.filter(src => draft.selectedScreenshots.includes(src)).length}/{listing.screenshots.length} selected</p><button type="button" className="text-sauce" onClick={() => update({ selectedScreenshots: [...new Set([...draft.selectedScreenshots, ...listing.screenshots])] })}>Select all</button><button type="button" className="text-muted" onClick={() => update({ selectedScreenshots: draft.selectedScreenshots.filter(src => !listing.screenshots.includes(src)) })}>Deselect all</button></div>
          <div className="flex gap-2 overflow-x-auto pb-2">{listing.screenshots.map((src, i) => {
            const selected = draft.selectedScreenshots.includes(src);
            return <button key={src} aria-label={`${listing.platform === 'apple' ? 'App Store' : 'Google Play'} screenshot ${i + 1}`} aria-pressed={selected}
              onClick={() => update({ selectedScreenshots: selected ? draft.selectedScreenshots.filter(s => s !== src) : [...draft.selectedScreenshots, src] })}
              className={`relative h-36 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${selected ? 'border-sauce' : 'border-transparent opacity-60'} disabled:opacity-30`}>
              <img src={src} alt={`Store screenshot ${i + 1}`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" />
              {selected && <span className="absolute right-0 top-0 rounded-bl-md bg-sauce px-1.5 text-xs text-black">✓</span>}
            </button>;
          })}</div></div>}
        {!!listing.previews?.length && <div className="mt-4 rounded-xl border border-line bg-[#18181d] p-3"><p className="text-sm font-medium">Store previews · {listing.previews.length}</p>{listing.previews.map(preview => <div key={preview.url} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs"><a href={preview.url} target="_blank" rel="noreferrer" className="text-sauce">{preview.label} ↗</a><span className="text-muted">Linked · review in chat</span></div>)}<p className="mt-2 text-xs text-dim">Review previews in chat using sampled frames and available audio. Google Play may expose only a short clip; upload the full YouTube video for a complete review.</p></div>}
      </section>)}
      {!!draft.listings.length && <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" className="mt-1 accent-orange-500" checked={draft.includeScreenshots} onChange={e => update({ includeScreenshots: e.target.checked })} /><span>Include selected screenshots with vision-capable models<span className="mt-1 block text-xs text-dim">All selected screenshots are included in store order and compressed to fit. Store images are ASO assets, not a recording of the onboarding.</span></span></label>}
      {draft.listings.some(listing => listing.description.trim()) ? <div className="rounded-xl border border-line bg-[#18181d] p-4">
        <p className="text-sm font-medium">Audience from your store listing</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">Your mentors will use the app description to understand who it’s for. No need to fill this in again.</p>
        <details className="mt-3" open={draft.audience.trim() ? true : undefined}>
          <summary className="cursor-pointer text-xs text-sauce">Refine audience (optional)</summary>
          <label className="mt-3 block text-sm">Your audience details<textarea className={`${field} mt-2`} rows={2} maxLength={2000} value={draft.audience} onChange={e => update({ audience: e.target.value })} placeholder="Only add what the listing doesn’t say, or correct its positioning…" /></label>
          <p className="mt-2 text-xs text-dim">Your details take priority. Leave blank to use the store description.</p>
        </details>
      </div> : <label className="block text-sm">Who is it for? <span className="text-dim">(optional)</span><textarea className={`${field} mt-2`} rows={2} maxLength={2000} value={draft.audience} onChange={e => update({ audience: e.target.value })} placeholder="Target users or businesses, and the problem you solve." /></label>}
      <label className="block text-sm">What are you working on?<textarea className={`${field} mt-2`} rows={2} maxLength={2000} value={draft.goals} onChange={e => update({ goals: e.target.value })} placeholder="Current stage, goals, what you want help with…" /></label>
      <label className="block text-sm">What else should your mentors know?<textarea className={`${field} mt-2`} rows={4} maxLength={5000} value={draft.notes} onChange={e => update({ notes: e.target.value })} placeholder="Current pricing, revenue, conversion rates, constraints, what you've already tried. Include dates for metrics." /></label>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button disabled={busy || !draft.name.trim()} onClick={save} className="rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg disabled:opacity-40">Save & use product</button>
        <button disabled={busy} onClick={() => { setDraft(null); setError(''); }} className={button}>Back</button>
        {library.profiles.some(p => p.id === draft.id) && <button disabled={busy} className="ml-auto text-xs text-dim hover:text-red-300" onClick={() => { try { getAppProfiles().remove(draft.id); setRemoved(draft); setDraft(null); } catch (e) { setError((e as Error).message); } }}>Remove profile</button>}
      </div>
      </>}
    </div>}
    {removed && <p role="status" className="mt-4 text-sm text-muted">Removed {removed.name}. <button className="text-sauce underline" onClick={() => { try { getAppProfiles().save(removed); setRemoved(null); } catch (e) { setError((e as Error).message); } }}>Undo</button></p>}
    <p className="mt-5 text-xs leading-relaxed text-dim">Saved in this browser, with no Sauce account or cross-device sync. The selected profile is sent to your AI provider with your messages, including invited mentors. Earlier chats keep the context used at the time. Only add information you want to share with that provider.</p>
  </dialog>;
}
