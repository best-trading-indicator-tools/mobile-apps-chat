'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { useAccount } from './AccountState';
import { PRODUCT_TYPES, cleanListing, emptyAppProfile, parseStoreUrl, storeCountryFromUrl, withStoreListing, type AppProfile } from '@/lib/app-profile';
import { getAppProfiles, useAppProfiles, type OpenAppsOptions } from './app-profile-store';
import { trapDialogFocus } from './dialog-focus';
import { StoreAppSearch } from './StoreAppSearch';
import { StorePlatformIcon } from './StorePlatformIcon';
import { APP_STAGES, BUSINESS_MODELS } from '@/lib/app-memory';
import './AppProfilesDialog.css';
const field = 'product-profile-control';
const button = 'bg-panel rounded-xl border border-line-strong px-3 py-2 text-sm text-muted hover:text-text hover:bg-panel-strong disabled:opacity-40';

const typeDetails = { mobile: 'iOS & Android', saas: 'A product on the web', both: 'One product, both' };
const stageLabels = { idea: 'Idea', building: 'Building', launched: 'Launched', scaling: 'Scaling' };
function ProductTypeIcon({ type }: { type: keyof typeof PRODUCT_TYPES }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'mobile' ? <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 18h4M10 5h4" /></> : type === 'saas' ? <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M2 9h20M6 6.5h.01M9 6.5h.01" /></> : <><rect x="2" y="4" width="14" height="12" rx="2" /><path d="M5 20h8M9 16v4" /><rect x="15" y="9" width="7" height="13" rx="2" /></>}
  </svg>;
}
function DisclosureChevron() {
  return <svg className="product-profile-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>;
}

export function AppProfilesDialog() {
  const library = useAppProfiles();
  const account = useAccount();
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
    className="product-profile-dialog">
    <header className="product-profile-header">
      <div><p className="product-profile-eyebrow"><span aria-hidden="true" />Product context</p>
        <h2 id="apps-title">{draft ? <>Your product, <em>in focus.</em></> : <>Your <em>products.</em></>}</h2>
        <p className="product-profile-subtitle">A little context. Better advice from every mentor.</p></div>
      <button onClick={close} className="product-profile-close" aria-label="Close product profiles"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
    </header>
    {(error || library.error) && <p role="alert" className="product-profile-error">{error || library.error}</p>}
    <div className="product-profile-body">
    {!draft ? <>
      <div className="space-y-2">{library.profiles.map(profile => <div key={profile.id} className="flex items-center gap-3 rounded-xl border border-line p-3 bg-panel">
        {profile.listings[0]?.icon && <img src={profile.listings[0].icon} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-xl object-cover" />}
        <div className="min-w-0 flex-1"><p className="flex items-center gap-1.5"><span className="truncate font-medium">{profile.name}</span>{profile.listings.map(listing => <StorePlatformIcon key={listing.platform} platform={listing.platform} />)}</p><p className="text-xs text-dim">{library.defaultId === profile.id ? 'Default for new chats' : profile.productType ? PRODUCT_TYPES[profile.productType] : 'Saved product'}</p></div>
        <button className={button} onClick={() => { setDraft(profile); setQuickSelect(false); setError(''); }}>Edit</button>
        <button className={button} onClick={() => chooseApp(profile.id)}>Use</button>
      </div>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button className={button} onClick={() => { setDraft(emptyAppProfile()); setError(''); }}>+ Add product</button><button className={button} onClick={() => chooseApp(null)}>Use no product context</button></div>
    </> : <div className="product-profile-editor">
      <div role="group" aria-label="Product type" className="product-profile-type-grid">
        {(Object.keys(PRODUCT_TYPES) as (keyof typeof PRODUCT_TYPES)[]).map(type => <button key={type} type="button" disabled={busy} aria-label={PRODUCT_TYPES[type]} aria-pressed={draft.productType === type}
          onClick={() => { update({ productType: type }); if (type !== 'mobile') setQuickSelect(false); setError(''); }}
          className={`product-profile-type-choice ${draft.productType === type ? 'product-profile-type-selected' : ''}`}>
          <span className="product-profile-type-icon"><ProductTypeIcon type={type} /></span>
          <span><span className="product-profile-type-label">{PRODUCT_TYPES[type]}</span><span className="product-profile-type-hint">{typeDetails[type]}</span></span>
        </button>)}
      </div>
      {!draft.productType && quickSelect && <p className="text-sm text-muted">Choose a product type to get started. An idea is enough; you don’t need a live product yet.</p>}
      {(draft.productType === 'mobile' || draft.productType === 'both' || draft.listings.length > 0) && <>
      <details className="product-profile-import-section" open={quickSelect || undefined}>
        <summary><span>{quickSelect ? 'Find your mobile app' : 'Import from a store'}<span className="product-profile-summary-hint">Search by name or paste a store link</span></span><DisclosureChevron /></summary>
        <div className="product-profile-import-content">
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
      </details>
      </>}
      {quickSelect ? <div className="flex flex-wrap gap-4 text-sm"><button disabled={busy} className="text-sauce disabled:opacity-40" onClick={() => setQuickSelect(false)}>Enter details manually</button>{library.profiles.length > 0 && <button disabled={busy} className="text-muted disabled:opacity-40" onClick={() => setDraft(null)}>Choose a saved product</button>}</div> : <>
      <section className="product-profile-section" aria-labelledby="product-basics-title">
        <div className="product-profile-section-heading"><h3 id="product-basics-title">The essentials</h3><span>Just the name is required</span></div>
        <div className="product-profile-two-columns">
          <label className="product-profile-label">Product name<input className={field} value={draft.name} maxLength={160} onChange={e => update({ name: e.target.value })} placeholder="e.g. Schedule Studio" autoComplete="off" /></label>
          <label className="product-profile-label">Website <span className="product-profile-optional">optional</span><input type="url" className={field} value={draft.website || ''} maxLength={2000} onChange={e => update({ website: e.target.value })} placeholder="https://yourproduct.com" autoComplete="url" aria-describedby="product-website-note" /></label>
        </div>
        <p id="product-website-note" className="product-profile-website-note">Website links are saved as a reference; pages aren’t imported.</p>
        <label className="product-profile-label">What does your product do?<textarea className={field} rows={2} value={draft.description || ''} maxLength={5000} onChange={e => update({ description: e.target.value })} placeholder="The problem you solve, in a sentence or two." /></label>
      </section>
      <section className="product-profile-section" aria-labelledby="product-business-title">
        <div className="product-profile-section-heading"><h3 id="product-business-title">Where you are today</h3><span>Make the advice fit</span></div>
        <div className="product-profile-business-row">
          <div><p id="product-stage-label" className="product-profile-label">Stage</p><div role="group" aria-labelledby="product-stage-label" className="product-profile-stage-choices">
            {APP_STAGES.map(stage => <button type="button" key={stage} aria-pressed={draft.stage === stage} onClick={() => update({ stage: draft.stage === stage ? undefined : stage })} className={`product-profile-stage-choice ${draft.stage === stage ? 'product-profile-stage-selected' : ''}`}>{stageLabels[stage]}</button>)}
          </div></div>
          <label className="product-profile-label">Business model<select className={field} value={draft.businessModel || ''} onChange={e => update({ businessModel: e.target.value as AppProfile['businessModel'] || undefined })}><option value="">Choose a model</option>{BUSINESS_MODELS.map(model => <option key={model} value={model}>{model.charAt(0).toUpperCase() + model.slice(1)}</option>)}</select></label>
        </div>
      </section>
      {!!draft.listings.length && <details className="product-profile-disclosure">
        <summary><span>Linked store listings<span className="product-profile-summary-hint">{draft.listings.length} {draft.listings.length === 1 ? 'store' : 'stores'} · Screenshots, pricing & public details</span></span><DisclosureChevron /></summary>
        <div className="mt-4 space-y-4">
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
        </div>
      </details>}
      <div className="product-profile-two-columns">
      {draft.listings.some(listing => listing.description.trim()) ? <div className="rounded-xl border border-line bg-[#18181d] p-4">
        <p className="text-sm font-medium">Audience from your store listing</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">Your mentors will use the app description to understand who it’s for. No need to fill this in again.</p>
        <details className="mt-3" open={draft.audience.trim() ? true : undefined}>
          <summary className="cursor-pointer text-xs text-sauce">Refine audience (optional)</summary>
          <label className="mt-3 block text-sm">Your audience details<textarea className={`${field} mt-2`} rows={2} maxLength={2000} value={draft.audience} onChange={e => update({ audience: e.target.value })} placeholder="Only add what the listing doesn’t say, or correct its positioning…" /></label>
          <p className="mt-2 text-xs text-dim">Your details take priority. Leave blank to use the store description.</p>
        </details>
      </div> : <label className="product-profile-label">Who is it for?<textarea className={field} rows={2} maxLength={2000} value={draft.audience} onChange={e => update({ audience: e.target.value })} placeholder="Your ideal users or customers." /></label>}
      <label className="product-profile-label">Your next goal<textarea className={field} rows={2} maxLength={2000} value={draft.goals} onChange={e => update({ goals: e.target.value })} placeholder="What would you like help with right now?" /></label>
      </div>
      <details className="product-profile-disclosure">
        <summary><span>More context<span className="product-profile-summary-hint">{draft.notes.trim() ? 'Your pricing, metrics & notes' : 'Pricing, metrics & things you’ve tried'}</span></span><DisclosureChevron /></summary>
        <label className={`product-profile-label mt-4`}>What else should your mentors know?<textarea className={field} rows={3} maxLength={5000} value={draft.notes} onChange={e => update({ notes: e.target.value })} placeholder="Current pricing, dated metrics, constraints or past experiments." /></label>
      </details>
      {library.profiles.some(p => p.id === draft.id) && <button disabled={busy} className="product-profile-remove" onClick={() => { try { getAppProfiles().remove(draft.id); setRemoved(draft); setDraft(null); } catch (e) { setError((e as Error).message); } }}>Remove this product</button>}
      </>}
    </div>}
    {removed && <p role="status" className="mt-4 text-sm text-muted">Removed {removed.name}. <button className="text-sauce underline" onClick={() => { try { getAppProfiles().save(removed); setRemoved(null); } catch (e) { setError((e as Error).message); } }}>Undo</button></p>}
    <details className="product-profile-privacy"><summary>How your context is used <DisclosureChevron /></summary><p>Guest profiles stay in this browser. Signed-in profiles sync to your private Sauce account; existing guest profiles are imported only when you choose. The selected profile is sent to your AI provider with your messages, including invited mentors. Earlier chats keep the context used at the time. Only add information you want to share with that provider.</p></details>
    </div>
    {draft && !quickSelect && <footer className="product-profile-footer">
      <p>{account.user ? account.sync : 'Saved on this device'}<span>Ready for every mentor.</span></p>
      <div className="product-profile-actions"><button disabled={busy} onClick={close} className="product-profile-cancel">Cancel</button><button disabled={busy || !draft.name.trim()} onClick={save} className="product-profile-save">Save & use product <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button></div>
    </footer>}
  </dialog>;
}
