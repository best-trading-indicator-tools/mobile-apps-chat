'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { SauceLogo } from '../SauceLogo';

type Daily = { day: string; impressions: number; clicks: number; deliveries: number; assistant_clicks: number; spend_cents: number };
type Report = { email: string; admin: boolean; accounts: { id: string; name: string; domain: string }[]; account?: string; start: string; end: string; days: Daily[]; totals: { impressions: number; clicks: number; deliveries: number; assistantClicks: number; spend: number; ctr: number | null; cpc: number | null }; campaigns: { id: string; brand: string; headline: string; description: string; destination_url: string; status: string; updated_at: string }[]; billingFresh: boolean; portalUrl: string | null };
const usd = (n: number) => new Intl.NumberFormat('en-US',{ style: 'currency', currency: 'USD' }).format(n);
const num = (n: number) => new Intl.NumberFormat('en-US').format(n);
async function post(path: string, body: unknown) {
  const r = await fetch(`/api/advertisers/${path}`,{ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json(); if (!r.ok) throw new Error(data.error || 'Please try again.'); return data;
}
export function AdvertiserDashboard() {
  const [report,setReport] = useState<Report | null>(null);
  const [signedOut,setSignedOut] = useState(false);
  const [loading,setLoading] = useState(true);
  const [email,setEmail] = useState(''); const [code,setCode] = useState(''); const [sent,setSent] = useState(false);
  const [message,setMessage] = useState(''); const [error,setError] = useState(''); const [busy,setBusy] = useState(false);
  const [account,setAccount] = useState('');
  const [start,setStart] = useState(() => new Date(Date.now()-29*86400_000).toISOString().slice(0,10));
  const [end,setEnd] = useState(() => new Date().toISOString().slice(0,10));
  async function load(selected = account, from = start, to = end) {
    setLoading(true); setError('');
    try {
      const r = await fetch(`/api/advertisers/report?${new URLSearchParams({ account: selected, start: from, end: to })}`,{ cache: 'no-store' });
      if (r.status === 401) { setSignedOut(true); setReport(null); return; }
      const data = await r.json(); if (!r.ok) throw new Error(data.error);
      setReport(data); setAccount(data.account || ''); setSignedOut(false);
    } catch(e) { setError(e instanceof Error ? e.message : 'Could not load report.'); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.has('access_token')) {
      window.history.replaceState(null, '', window.location.pathname);
      void post('verify', { access_token: hash.get('access_token'), refresh_token: hash.get('refresh_token') }).then(() => load()).catch(e => { setError(e.message); setSignedOut(true); setLoading(false); });
    } else if (hash.has('error')) {
      window.history.replaceState(null, '', window.location.pathname);
      queueMicrotask(() => { setError('This sign-in link has expired. Request a fresh email.'); setSignedOut(true); setLoading(false); });
    } else { queueMicrotask(() => { void load(); }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (sent) { await post('verify',{ email, code }); setCode(''); await load(); }
      else { const data = await post('login',{ email }); setSent(true); setMessage(data.message); }
    } catch(e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function adminAction(body: unknown) {
    setBusy(true); setError(''); setMessage('');
    try { await post('admin',body); setMessage('Changes saved.'); await load(); }
    catch(e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  const input = 'w-full rounded-xl border border-[#39332e] bg-[#171512] px-4 py-3 text-sm text-[#f4ede1] outline-none focus:border-[#ff9b6e]';
  const button = 'rounded-xl bg-[#ff9b6e] px-5 py-3 text-sm font-semibold text-[#21140e] hover:bg-[#ffb38f] disabled:opacity-50';
  const secondary = 'rounded-xl border border-[#43392f] bg-[#211c17] px-4 py-3 text-sm text-[#f4ede1] hover:bg-[#30271f] disabled:opacity-50';
  const totals = report?.totals;
  const chartMax = Math.max(1,...(report?.days.map(d => Number(d.impressions)) || []));
  return <main className="min-h-screen bg-[#100f0d] text-[#f4ede1]">
    <header className="border-b border-[#302b25] bg-[#15120f]"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8"><Link href="/"><SauceLogo /></Link><div className="flex items-center gap-4"><Link href="/advertise" className="text-sm text-[#bcafa2] hover:text-white">Advertise</Link>{report && <button className="text-sm text-[#bcafa2]" onClick={async () => { await post('logout',{}); setSignedOut(true); setReport(null); setSent(false); setMessage(''); }}>Sign out</button>}</div></div></header>
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-xs font-medium uppercase tracking-[.2em] text-[#ff9b6e]">Sauce for advertisers</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your campaigns. In focus.</h1><p className="mt-3 text-sm text-[#b8aa9c]">A clear view of your sponsorship performance.</p></div>{report && <p className="text-xs text-[#b8aa9c]">{report.email}{report.admin ? ' · Admin' : ''}</p>}</div>
      <div role="alert" aria-live="polite">{error && <p className="mb-5 rounded-xl border border-[#79483a] bg-[#331e18] p-4 text-sm text-[#ffc5b1]">{error}</p>}{message && <p className="mb-5 rounded-xl border border-[#48523b] bg-[#20271b] p-4 text-sm text-[#d5e3bf]">{message}</p>}</div>
      {loading && !report && <p role="status" className="py-16 text-[#b8aa9c]">Loading your workspace…</p>}
      {signedOut && <section className="mx-auto mt-12 max-w-md rounded-2xl border border-[#3a3027] bg-[#1b1713] p-7 sm:p-9"><h2 className="text-2xl font-semibold">Welcome back.</h2><p className="mb-7 mt-3 text-sm leading-6 text-[#bcafa2]">Use your advertiser email. We’ll email you a secure sign-in link.</p><form onSubmit={login} className="space-y-5"><label className="block text-sm">Email address<input className={`${input} mt-2`} type="email" autoComplete="email" required value={email} disabled={sent} onChange={e => setEmail(e.target.value)} /></label>{sent && <label className="block text-sm">Code (if included in your email)<input autoFocus className={`${input} mt-2 tracking-[.3em]`} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,8}" minLength={6} maxLength={8} required value={code} onChange={e => setCode(e.target.value)} /></label>}<button className={`${button} w-full`} disabled={busy}>{busy ? 'Please wait…' : sent ? 'Open dashboard' : 'Email me a sign-in link'}</button>{sent && <button type="button" className="w-full text-sm text-[#bcafa2]" onClick={() => { setSent(false); setCode(''); setMessage(''); }}>Change email or resend link</button>}</form><p className="mt-6 text-xs leading-5 text-[#9f9184]">Access is by invitation. Contact your Sauce representative if your email hasn’t been added.</p></section>}
      {!signedOut && !loading && !report && <button className={button} onClick={() => void load()}>Retry</button>}
      {report && <>
        <form onSubmit={e => { e.preventDefault(); void load(); }} className="mb-7 grid gap-4 rounded-2xl border border-[#342c24] bg-[#1b1713] p-5 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_auto_auto] lg:items-end">
          <label className="text-xs text-[#bcafa2]">Advertiser<select aria-label="Advertiser" className={`${input} mt-2`} value={account} onChange={e => { setAccount(e.target.value); void load(e.target.value); }}><option value="" disabled>Select advertiser</option>{report.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label className="text-xs text-[#bcafa2]">From · UTC<input className={`${input} mt-2 [color-scheme:dark]`} type="date" required value={start} onChange={e => setStart(e.target.value)} /></label><label className="text-xs text-[#bcafa2]">To · UTC<input className={`${input} mt-2 [color-scheme:dark]`} type="date" required min={start} value={end} onChange={e => setEnd(e.target.value)} /></label>
          <button disabled={loading} className={button}>{loading ? 'Updating…' : 'Apply dates'}</button><a aria-disabled={!report.account} className={`${secondary} text-center ${!report.account ? 'pointer-events-none opacity-50' : ''}`} href={`/api/advertisers/report?${new URLSearchParams({ account: report.account || '', start: report.start, end: report.end, format: 'csv' })}`}>Export CSV ↗</a>
        </form>
        {!report.billingFresh && <p className="mb-5 text-sm text-[#ffbd91]">Billing could not refresh. Spend uses the last successful Stripe sync.</p>}
        {totals && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[
          ['Website impressions',num(totals.impressions),'50% visible for at least 1 second'],['Website clicks',num(totals.clicks),'Tracked link opens'],['Website CTR',totals.ctr === null ? '—' : `${totals.ctr.toFixed(2)}%`,'Website clicks ÷ impressions'],['Allocated spend',usd(totals.spend),'Paid sponsorship · selected dates'],['Effective CPC',totals.cpc === null ? '—' : usd(totals.cpc),'Spend ÷ website + assistant clicks']
        ].map(([label,value,note]) => <section key={label} className="rounded-2xl border border-[#342c24] bg-[#1b1713] p-5"><h2 className="text-xs text-[#bcafa2]">{label}</h2><p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">{value}</p><p className="mt-3 text-[11px] leading-5 text-[#9f9184]">{note}</p></section>)}</div>}
        <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]"><section className="min-w-0 rounded-2xl border border-[#342c24] bg-[#1b1713] p-6"><div className="flex justify-between gap-3"><h2 className="font-medium">Website impressions</h2><p className="text-xs text-[#9f9184]">Daily · UTC</p></div>{report.days.every(d => !Number(d.impressions)) ? <div className="flex h-48 flex-col items-center justify-center text-center"><p className="text-[#d8c9bb]">Your next impression starts here.</p><p className="mt-2 max-w-sm text-sm leading-6 text-[#9f9184]">Performance appears as your approved ads reach builders. No impressions recorded for these dates.</p></div> : <><div className="mt-7 flex h-40 items-end gap-[3px]" aria-label="Daily impression chart">{report.days.map(d => <div key={d.day} className="group relative flex h-full min-w-0 flex-1 items-end" title={`${d.day}: ${num(Number(d.impressions))} impressions, ${num(Number(d.clicks))} clicks`}><div className="w-full rounded-t bg-[#ff9b6e] hover:bg-[#ffc2a4]" style={{ height: `${Math.max(Number(d.impressions) ? 2 : 0,Number(d.impressions)/chartMax*100)}%` }} /></div>)}</div><div className="mt-4 flex justify-between text-xs text-[#9f9184]"><span>{report.start}</span><span>{report.end}</span></div></>}</section>
          <section className="rounded-2xl border border-[#342c24] bg-[#1b1713] p-6"><h2 className="font-medium">Assistant placements</h2><p className="mt-3 text-sm leading-6 text-[#bcafa2]">Sponsored footers offered through MCP and the Sauce skill.</p><dl className="mt-6 space-y-5"><div className="flex justify-between"><dt className="text-sm text-[#bcafa2]">Delivered to host</dt><dd className="text-xl tabular-nums">{num(totals?.deliveries || 0)}</dd></div><div className="flex justify-between"><dt className="text-sm text-[#bcafa2]">Tracked clicks</dt><dd className="text-xl tabular-nums">{num(totals?.assistantClicks || 0)}</dd></div></dl><p className="mt-5 text-xs leading-5 text-[#9f9184]">A delivery means an assistant received the ad. It does not confirm that it displayed the ad. Assistant deliveries are excluded from website CTR.</p></section></div>
        <section className="mt-6 rounded-2xl border border-[#342c24] bg-[#1b1713] p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-medium">Your campaigns</h2>{report.portalUrl && <a className="text-sm text-[#ff9b6e] hover:underline" href={report.portalUrl} target="_blank" rel="noopener noreferrer">Manage billing ↗</a>}</div>{!report.campaigns.length ? <p className="py-10 text-sm text-[#bcafa2]">No campaigns yet. Your approved sponsorships will appear here.</p> : <div className="mt-5 grid gap-4 md:grid-cols-2">{report.campaigns.map(c => <article key={c.id} className="min-w-0 rounded-xl border border-[#3d3329] bg-[#211b16] p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{c.brand}</h3><span className={`rounded-full px-3 py-1 text-xs ${c.status === 'active' ? 'bg-[#2c3922] text-[#cae7ac]' : 'bg-[#3b2e20] text-[#e7c69c]'}`}>{c.status}</span></div><p className="mt-4 text-sm">{c.headline}</p><p className="mt-2 text-sm leading-6 text-[#bcafa2]">{c.description}</p><a className="mt-4 block break-all text-xs text-[#ff9b6e] hover:underline" href={c.destination_url} target="_blank" rel="noopener noreferrer">{c.destination_url}</a><p className="mt-4 text-xs text-[#9f9184]">Last synced {new Date(c.updated_at).toLocaleString()}</p></article>)}</div>}</section>
        <p className="mt-5 text-xs leading-6 text-[#9f9184]">Reporting starts when tracking is enabled; earlier views cannot be recovered. Repeat events for the same placement are deduplicated. Counts are not unique people and may include undetected automation. Spend is net verified USD payments, after refunds, allocated over each paid service period. This is a shared sponsorship, not per-click billing. Website conversions remain in your own analytics using the tracking parameters you supply.</p>
        {report.admin && <section className="mt-10 rounded-2xl border border-[#594130] bg-[#201912] p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-[#ff9b6e]">Admin workspace</p><h2 className="mt-2 text-lg font-medium">Manage advertiser access</h2></div><button disabled={busy} className={secondary} onClick={() => void adminAction({ action: 'sync' })}>{busy ? 'Working…' : 'Sync campaigns & billing from Stripe'}</button></div><p className="mt-3 text-sm leading-6 text-[#bcafa2]">Add a company or give another email access to an existing company using the same domain. Stripe sync imports sponsor campaigns and verified billing. Access is granted only through this form. This does not send an invitation email.</p><form className="mt-5 grid gap-4 sm:grid-cols-3" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); void adminAction({ action: 'account', name: f.get('name'), domain: f.get('domain'), email: f.get('email') }); }}><label className="text-xs text-[#bcafa2]">Company<input className={`${input} mt-2`} name="name" placeholder="Acme" required maxLength={100} /></label><label className="text-xs text-[#bcafa2]">Website domain<input className={`${input} mt-2`} name="domain" placeholder="acme.com" required /></label><label className="text-xs text-[#bcafa2]">Authorized email<input className={`${input} mt-2`} type="email" name="email" placeholder="team@acme.com" required /></label><button disabled={busy} className={`${button} sm:col-span-3 sm:justify-self-start`}>Save advertiser access</button></form><details className="mt-6 text-sm"><summary className="cursor-pointer text-[#bcafa2]">Remove an email’s access</summary><form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); void adminAction({ action: 'revoke', account, email: f.get('email') }); }}><label className="text-xs text-[#bcafa2]">Email to remove from selected advertiser<input className={`${input} mt-2`} type="email" name="email" required /></label><button disabled={busy || !account} className={secondary}>Remove access</button></form></details></section>}
      </>}
    </div>
  </main>;
}
