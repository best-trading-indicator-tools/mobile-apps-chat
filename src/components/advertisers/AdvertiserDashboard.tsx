'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { syncEluUser } from '@/lib/elu-identity';
import { SauceLogo } from '../SauceLogo';

type Daily = { day: string; impressions: number; clicks: number; deliveries: number; assistant_clicks: number; spend_cents: number };
declare global {
  interface Window { sauceAdvertiserVerification?: Promise<boolean> }
}

type Report = { userId: string; email: string; admin: boolean; accounts: { id: string; name: string; domain: string }[]; account?: string; start: string; end: string; days: Daily[]; totals: { impressions: number; clicks: number; deliveries: number; assistantClicks: number; spend: number; ctr: number | null; cpc: number | null }; campaigns: { id: string; brand: string; headline: string; description: string; destination_url: string; status: string; updated_at: string }[]; billingFresh: boolean; portalUrl: string | null };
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
  const [section,setSection] = useState('overview');
  const [accessAccount,setAccessAccount] = useState('');
  const loadId = useRef(0);
  const [start,setStart] = useState(() => new Date(Date.now()-29*86400_000).toISOString().slice(0,10));
  const [end,setEnd] = useState(() => new Date().toISOString().slice(0,10));
  async function load(selected = account, from = start, to = end) {
    const current = ++loadId.current;
    setLoading(true); setError('');
    try {
      const r = await fetch(`/api/advertisers/report?${new URLSearchParams({ account: selected, start: from, end: to })}`,{ cache: 'no-store' });
      if (current !== loadId.current) return;
      if (r.status === 401) { setSignedOut(true); setReport(null); return; }
      const data = await r.json(); if (!r.ok) throw new Error(data.error);
      if (current !== loadId.current) return;
      setReport(data); setAccount(data.account || ''); setSignedOut(false);
    } catch(e) { if (current === loadId.current) setError(e instanceof Error ? e.message : 'Could not load report.'); }
    finally { if (current === loadId.current) setLoading(false); }
  }
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (window.sauceAdvertiserVerification) {
      const verification = window.sauceAdvertiserVerification;
      void verification.then(ok => {
        if (window.sauceAdvertiserVerification === verification) delete window.sauceAdvertiserVerification;
        if (ok) return load();
        setError('Could not verify this sign-in link. Request a fresh email.');
        setSignedOut(true);
        setLoading(false);
      });
    } else if (hash.has('error')) {
      window.history.replaceState(null, '', window.location.pathname);
      queueMicrotask(() => { setError('This sign-in link has expired. Request a fresh email.'); setSignedOut(true); setLoading(false); });
    } else { queueMicrotask(() => { void load(); }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!message || signedOut) return;
    const timer = window.setTimeout(() => setMessage(''), 6000);
    return () => window.clearTimeout(timer);
  }, [message, signedOut]);
  const advertiserId = report?.userId;
  useEffect(() => {
    if (advertiserId || signedOut) return syncEluUser(advertiserId ?? null);
  }, [advertiserId, signedOut]);
  function navigate(next: string) {
    setSection(next);
    window.scrollTo({ top:0, behavior:'instant' });
  }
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
  const totals = report?.totals;
  const currentAccount = report?.accounts.find(a => a.id === report.account);
  const activeCampaigns = report?.campaigns.filter(c => c.status === 'active').length || 0;
  const exportUrl = `/api/advertisers/report?${new URLSearchParams({ account: report?.account || '', start: report?.start || start, end: report?.end || end, format: 'csv' })}`;
  async function preset(days: number) {
    const to = new Date().toISOString().slice(0,10);
    const from = new Date(Date.parse(to)-(days-1)*86400_000).toISOString().slice(0,10);
    setStart(from); setEnd(to); await load(account,from,to);
  }
  const title = section === 'workspace' ? 'Access & settings' : section === 'campaigns' ? 'Campaigns' : 'Overview';
  const notices = (error || message) && <div className="adp-notices" role="status" aria-live="polite">
    <div className={'adp-notice ' + (error ? 'adp-error' : 'adp-success')}><Icon name={error ? 'info' : 'check'} /><p>{error || message}</p><button className="adp-icon-button" aria-label="Dismiss notification" onClick={() => {setError('');setMessage('');}}><Icon name="close" /></button></div>
  </div>;
  return <div className={'adp ' + (report ? 'adp-workspace' : 'adp-public')}>
    {report ? <aside className="adp-sidebar">
      <Link className="adp-brand" href="/" aria-label="Sauce home"><SauceLogo /></Link>
      <div className="adp-workspace-label"><span className="adp-square"><Icon name="building" /></span><span>Advertiser workspace<small>{report.admin ? 'Owner account' : 'Your campaigns & insights'}</small></span></div>
      <nav className="adp-nav" aria-label="Advertiser workspace">
        <button className={section === 'overview' ? 'adp-nav-active' : ''} aria-current={section === 'overview' ? 'page' : undefined} onClick={() => navigate('overview')}><Icon name="overview" /><span>Overview</span></button>
        <button className={section === 'campaigns' ? 'adp-nav-active' : ''} aria-current={section === 'campaigns' ? 'page' : undefined} onClick={() => navigate('campaigns')}><Icon name="campaign" /><span>Campaigns</span><span className="adp-nav-count">{report.campaigns.length}</span></button>
        {report.portalUrl && <a href={report.portalUrl} target="_blank" rel="noopener noreferrer"><Icon name="wallet" /><span>Billing</span><Icon name="external" /></a>}
        {report.admin && <button className={section === 'workspace' ? 'adp-nav-active' : ''} aria-current={section === 'workspace' ? 'page' : undefined} onClick={() => navigate('workspace')}><Icon name="settings" /><span>Access<span className="adp-desktop-label"> & settings</span></span></button>}
      </nav>
      <div className="adp-sidebar-bottom">
        <div className="adp-support-links"><Link href="/advertise"><Icon name="campaign" />Book a sponsorship<Icon name="external" /></Link><a href="mailto:daveatt.attias@gmail.com"><Icon name="help" />Help & support<Icon name="external" /></a></div>
        <div className="adp-profile"><span className="adp-avatar">{report.email.slice(0,1).toUpperCase()}</span><div><strong>{report.admin ? 'Owner account' : 'Advertiser account'}</strong><span title={report.email}>{report.email}</span></div><button className="adp-icon-button" aria-label="Sign out" onClick={async () => { await post('logout',{}); ++loadId.current; syncEluUser(null, true); setSignedOut(true); setReport(null); setSent(false); setMessage(''); setSection('overview'); }}><Icon name="logout" /></button></div>
      </div>
    </aside> : <header className="adp-public-header"><Link href="/" aria-label="Sauce home"><SauceLogo /></Link><Link href="/advertise">Explore sponsorships <Icon name="external" /></Link></header>}
    <main className="adp-main">
      {report && <div className="adp-topbar"><span>Workspace <span className="adp-slash">/</span> <strong>{title}</strong></span><span className="adp-private"><Icon name="lock" /> Advertiser dashboard</span></div>}
      <div className={report ? 'adp-content' : 'adp-login-layout'}>
        {!report && <section className="adp-login-story"><span className="adp-eyebrow">SAUCE FOR ADVERTISERS</span><h1>Every campaign.<br /><span>One clear view.</span></h1><p>Track your reach, understand your spend and see what your sponsorship delivers.</p><div className="adp-login-benefits"><span><Icon name="chart" />Clear performance insights</span><span><Icon name="lock" />Your own private workspace</span></div></section>}
        {!report && <section className="adp-login-card"><div className="adp-login-mark"><Icon name="lock" /></div><h2>{sent ? 'Check your email' : 'Welcome back'}</h2><p>{sent ? 'Open the sign-in link or enter your one-time code below.' : 'Sign in with the email you used at Stripe checkout.'}</p>{notices}
          {loading && <div className="adp-loading" role="status"><span /> Opening your workspace…</div>}
          {signedOut && <form onSubmit={login} className="adp-login-form"><label>Email address<input type="email" autoComplete="email" placeholder="you@company.com" required value={email} disabled={sent} onChange={e => setEmail(e.target.value)} /></label>{sent && <label>One-time code<input autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,8}" minLength={6} maxLength={8} placeholder="000000" className="adp-code" required value={code} onChange={e => setCode(e.target.value)} /></label>}<button className="adp-button adp-button-primary" disabled={busy}>{busy ? 'Please wait…' : sent ? 'Open dashboard' : 'Continue with email'}<Icon name="arrow" /></button>{sent && <button type="button" className="adp-text-button" onClick={() => {setSent(false);setCode('');setMessage('');}}>Use another email or resend link</button>}</form>}
          {!signedOut && !loading && <button className="adp-button adp-button-primary" onClick={() => void load()}>Try again <Icon name="arrow" /></button>}
          <div className="adp-login-footer"><Icon name="lock" /><span>Secure sign-in. No password needed.</span></div><p className="adp-help">Need a hand? <a href="mailto:daveatt.attias@gmail.com">Contact support <Icon name="external" /></a></p>
        </section>}
        {report && <>
          <header className="adp-page-heading"><div><h1>{title}</h1><p>{section === 'workspace' ? 'Manage who can see your advertiser reports.' : section === 'campaigns' ? 'Every sponsorship, from approval to performance.' : currentAccount ? 'Your performance at a glance. All in one place.' : 'Your campaigns, reach and spend. In focus.'}</p></div>{section !== 'workspace' && <div className="adp-heading-actions">{section === 'overview' && (report.account ? <a className="adp-button adp-button-secondary" href={exportUrl}><Icon name="download" />Export report</a> : <button className="adp-button adp-button-secondary" disabled><Icon name="download" />Export report</button>)}<Link className="adp-button adp-button-primary" href="/advertise">New sponsorship<Icon name="arrow" /></Link></div>}</header>
          {notices}
          {section !== 'workspace' && <form className="adp-filters" onSubmit={e => {e.preventDefault();void load();}}>
            <label className="adp-account-select"><Icon name="building" /><select aria-label="Advertiser" disabled={!report.accounts.length} value={account} onChange={e => {setAccount(e.target.value);void load(e.target.value);}}><option value="" disabled>No advertiser accounts yet</option>{report.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
            {section === 'overview' && <div className="adp-filter-dates"><div className="adp-periods" aria-label="Quick date ranges">{[7,30,90].map(days => <button type="button" disabled={loading} aria-pressed={(Date.parse(report.end)-Date.parse(report.start))/86400_000 === days-1} className={(Date.parse(report.end)-Date.parse(report.start))/86400_000 === days-1 ? 'adp-period-active' : ''} key={days} onClick={() => void preset(days)}>{days}D</button>)}</div><div className="adp-date-range"><label><span className="adp-sr">From · UTC</span><input aria-label="From · UTC" type="date" required value={start} onChange={e => setStart(e.target.value)} /></label><span className="adp-date-separator">—</span><label><span className="adp-sr">To · UTC</span><input aria-label="To · UTC" type="date" required min={start} value={end} onChange={e => setEnd(e.target.value)} /></label><button className="adp-icon-button" aria-label="Apply dates" disabled={loading}><Icon name={loading ? 'refresh' : 'arrow'} /></button></div></div>}
          </form>}
          {section === 'overview' && <>
            {!report.billingFresh && <p className="adp-notice adp-warning"><Icon name="info" />Billing could not refresh. Spend uses the last successful Stripe sync.</p>}
            <div className="adp-metrics">{[
              {label:'Impressions',value:num(totals?.impressions || 0),detail:'Measured website views',icon:'eye'},
              {label:'Clicks',value:num(totals?.clicks || 0),detail:'From website placements',icon:'cursor'},
              {label:'Click-through rate',value:totals?.ctr == null ? '—' : totals.ctr.toFixed(2)+'%',detail:'Website clicks ÷ views',icon:'chart'},
              {label:'Spend',value:usd(totals?.spend || 0),detail:'Allocated net spend · USD',icon:'wallet'},
              {label:'Effective CPC',value:totals?.cpc == null ? '—' : usd(totals.cpc),detail:'Website + assistant clicks',icon:'target'},
            ].map(m => <section key={m.label} className="adp-metric"><div className="adp-metric-top"><h2>{m.label}</h2><Icon name={m.icon} /></div><p className="adp-metric-value">{m.value}</p><p className="adp-metric-detail">{m.detail}</p></section>)}</div>
            <div className="adp-analysis-grid"><PerformanceChart days={report.days} start={report.start} end={report.end} loading={loading} />
              <section className="adp-panel adp-channel-panel"><div className="adp-panel-heading"><h2>Assistant activity</h2><span className="adp-panel-icon"><Icon name="spark" /></span></div><p className="adp-panel-description">Your sponsorship in connected AI assistants.</p><dl className="adp-channel-stats"><div><dt><span className="adp-channel-symbol"><Icon name="send" /></span>Delivered to host</dt><dd>{num(totals?.deliveries || 0)}</dd></div><div><dt><span className="adp-channel-symbol"><Icon name="cursor" /></span>Tracked clicks</dt><dd>{num(totals?.assistantClicks || 0)}</dd></div></dl><div className="adp-channel-footnote"><Icon name="info" /><div><strong>Separate from website views</strong><p>A delivery means an assistant received your ad, not that it displayed it.</p></div></div></section>
            </div>
          </>}
          {section !== 'workspace' && <section className="adp-panel adp-campaigns"><div className="adp-panel-heading"><div className="adp-title-with-count"><h2>Your campaigns</h2><span className="adp-inline-count">{report.campaigns.length}</span></div>{report.campaigns.length > 0 && <span className="adp-live-status"><span />{activeCampaigns} active</span>}</div>
            {!report.campaigns.length ? <div className="adp-campaign-empty"><span className="adp-empty-icon"><Icon name="campaign" /></span><div><h3>Your first campaign starts here</h3><p>Book a sponsorship to start reaching app builders.<br />Your campaign and its results will appear here.</p></div><Link className="adp-button adp-button-secondary" href="/advertise">Explore sponsorships <Icon name="arrow" /></Link></div> :
            <div className="adp-campaign-list"><div className="adp-campaign-table-head"><span>Campaign</span><span>Status</span><span>Last updated</span></div>{report.campaigns.map(c => <article key={c.id} className="adp-campaign"><div className="adp-campaign-identity"><span className="adp-campaign-avatar">{c.brand.slice(0,1)}</span><div className="adp-campaign-copy"><h3>{c.brand}</h3><p>{c.headline}</p><details><summary>View creative <Icon name="chevron" /></summary><div className="adp-creative-detail"><p>{c.description}</p>{c.destination_url && <a href={c.destination_url} target="_blank" rel="noopener noreferrer">{c.destination_url}<Icon name="external" /></a>}</div></details></div></div><span className={'adp-status adp-status-'+c.status}><span />{c.status === 'pending' ? 'Pending review' : c.status}</span><time className="adp-campaign-updated" dateTime={c.updated_at}>{new Date(c.updated_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</time></article>)}</div>}
          </section>}
          {report.admin && section === 'workspace' && <section className="adp-panel adp-admin"><div className="adp-panel-heading"><h2>Advertiser access</h2><button disabled={busy} className="adp-button adp-button-secondary" onClick={() => void adminAction({action:'sync'})}><Icon name="refresh" />{busy ? 'Syncing…' : 'Sync from Stripe'}</button></div><div className="adp-access-info"><span className="adp-panel-icon"><Icon name="check" /></span><div><strong>Paid customers are added automatically</strong><p>They sign in with their Stripe checkout email. Add teammates or create a manual account below.</p></div></div>
            <form className={'adp-admin-form '+(accessAccount ? 'adp-admin-existing' : '')} onSubmit={e => {e.preventDefault();const f=new FormData(e.currentTarget);void adminAction({action:'account',...(accessAccount ? {account:accessAccount} : {name:f.get('name'),domain:f.get('domain')}),email:f.get('email')});}}><label>Company<select value={accessAccount} onChange={e => setAccessAccount(e.target.value)}><option value="">Create a manual account</option>{report.accounts.map(a => <option key={a.id} value={a.id}>{a.name}{a.domain ? ' · '+a.domain : ''}</option>)}</select></label>{!accessAccount && <><label>Company name<input name="name" placeholder="Acme Studio" required maxLength={100} /></label><label>Website domain<input name="domain" placeholder="acme.com" required /></label></>}<label>Authorized email<input type="email" name="email" placeholder="you@acme.com" required /></label><button disabled={busy} className="adp-button adp-button-primary">Save access<Icon name="arrow" /></button></form>
            <div className="adp-admin-bottom"><p>Saving access does not send an invitation. Share the dashboard link with your teammate.</p><details><summary>Remove access<Icon name="chevron" /></summary><form onSubmit={e => {e.preventDefault();const f=new FormData(e.currentTarget);void adminAction({action:'revoke',account:f.get('account'),email:f.get('email')});}}><label>Company<select name="account" required defaultValue={account}><option value="" disabled>Select an advertiser</option>{report.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label><label>Email address<input type="email" name="email" required placeholder="teammate@company.com" /></label><button disabled={busy || !report.accounts.length} className="adp-button adp-button-secondary">Remove access</button></form></details></div>
          </section>}
          <footer className="adp-report-footer"><details><summary><Icon name="info" />How we measure<Icon name="chevron" /></summary><p>Website impressions require at least 50% visibility for one second. Repeat events for the same placement are deduplicated; counts are not unique people and may include undetected automation. Spend is net verified USD payments after refunds, allocated over the paid service period. Effective CPC uses website and assistant clicks; sponsorship is not billed per click. Assistant deliveries are not confirmed impressions. Track website conversions in your own analytics using your supplied URL parameters.</p></details><span>All dates in UTC</span></footer>
        </>}
      </div>
    </main>
  </div>;
}

const paths: Record<string, ReactNode> = {
  close:<path d="m6 6 12 12M6 18 18 6"/>,
  help:<><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 2M12 17v.1"/></>,
  overview:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  campaign:<><path d="m3 10 15-6v16L3 14zM18 9l3-1v8l-3-1M6 15l2 6h4l-2-5"/></>,
  wallet:<><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M17 12h4M5 5V3h13"/><circle cx="16" cy="12" r=".5"/></>,
  settings:<><path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/></>,
  arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>, external:<path d="M8 5H5v14h14v-3M12 4h8v8M10 14 20 4"/>,
  lock:<><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></>,
  chevron:<path d="m8 10 4 4 4-4"/>, check:<path d="m5 12 4 4L19 6"/>, logout:<><path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/></>,
  download:<><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></>,
  building:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-5h4v5"/></>,
  calendar:<><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/></>,
  refresh:<><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.2 8a7 7 0 0 1 11.6-3L20 8M4 16l3.2 3A7 7 0 0 0 18.8 16"/></>,
  eye:<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  cursor:<path d="m5 3 14 10-7 1-3 7z"/>, chart:<path d="M4 4v16h16M7 15l4-5 4 2 5-7"/>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  spark:<><path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/></>,
  send:<path d="m21 3-7 18-4-7-7-4 18-7ZM10 14 21 3"/>,info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.1"/></>,
};
function Icon({name}:{name:string}) { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.overview}</svg>; }
function PerformanceChart({days,start,end,loading}:{days:Daily[];start:string;end:string;loading:boolean}) {
  const [metric,setMetric] = useState<'impressions'|'clicks'>('impressions');
  const [hover,setHover] = useState<number | null>(null);
  const values = days.map(d => Number(d[metric]));
  const ceiling = Math.ceil(Math.max(4,...values)/4)*4;
  const selected = hover === null ? null : days[hover];
  const hasData = values.some(v => v>0);
  const x = (i:number) => days.length < 2 ? 450 : 24+i/(days.length-1)*852;
  const y = (v:number) => 200-v/ceiling*170;
  const points = values.map((v,i) => x(i)+','+y(v)).join(' ');
  const total = values.reduce((a,b) => a+b,0);
  const formatDate = (day:string) => new Date(day+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  return <section className={'adp-panel adp-performance '+(!hasData ? 'adp-chart-no-data' : '')}>
    <div className="adp-panel-heading"><h2>Performance</h2><div className="adp-chart-tabs" aria-label="Chart metric">{(['impressions','clicks'] as const).map(m => <button key={m} aria-pressed={metric===m} className={metric===m ? 'adp-tab-active' : ''} onClick={() => {setMetric(m);setHover(null);}}>{m==='impressions' ? 'Impressions' : 'Clicks'}</button>)}</div></div>
    <div className="adp-chart-readout"><div><span>{selected ? formatDate(selected.day) : 'Total '+metric}</span><strong>{num(selected ? Number(selected[metric]) : total)}</strong></div><span className="adp-chart-range">{loading ? 'Updating…' : formatDate(start)+' – '+formatDate(end)}</span></div>
    <div className="adp-chart-wrap"><div className="adp-chart-scale">{[ceiling,ceiling*.75,ceiling*.5,ceiling*.25,0].map(v => <span key={v}>{num(v)}</span>)}</div>
      <div className="adp-plot" role="group" aria-label="Daily performance chart. Use left and right arrow keys to inspect days." tabIndex={hasData ? 0 : undefined} onKeyDown={e => {
        if (!days.length || !['ArrowLeft','ArrowRight','Home','End','Escape'].includes(e.key)) return;
        e.preventDefault();
        setHover(i => e.key === 'Escape' ? null : e.key === 'Home' ? 0 : e.key === 'End' ? days.length-1 : Math.max(0,Math.min(days.length-1,(i ?? days.length-1)+(e.key === 'ArrowLeft' ? -1 : 1))));
      }}>
        <svg viewBox="0 0 900 220" preserveAspectRatio="none" role="img" aria-label={total+' website '+metric+' from '+start+' to '+end} onPointerMove={e => {if(!days.length)return;const box=e.currentTarget.getBoundingClientRect();setHover(Math.max(0,Math.min(days.length-1,Math.round(((e.clientX-box.left)/box.width*900-24)/852*(days.length-1)))));}} onPointerLeave={() => setHover(null)}>
          {[30,72.5,115,157.5,200].map(v => <line key={v} x1="0" y1={v} x2="900" y2={v} className="adp-grid-line"/>)}
          {hasData && <><polygon points={x(0)+',200 '+points+' '+x(days.length-1)+',200'} className="adp-chart-area"/><polyline points={points} fill="none" className="adp-chart-line" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/><circle cx={x(values.length-1)} cy={y(values.at(-1) || 0)} r="3" className="adp-chart-point"/>{hover!==null && days[hover] && <><line x1={x(hover)} x2={x(hover)} y1="12" y2="200" className="adp-chart-crosshair"/><circle cx={x(hover)} cy={y(Number(days[hover][metric]))} r="5" className="adp-chart-point adp-chart-point-selected" strokeWidth="3"/></>}</>}
        </svg>
        {!hasData && <div className="adp-chart-empty"><span><Icon name="chart" /></span><h3>Ready when your campaign is</h3><p>Your daily {metric} will appear here once your ads start reaching builders.</p></div>}
      </div>
    </div>
    <div className="adp-chart-dates"><span>{formatDate(start)}</span><span>{formatDate(end)}</span></div><div className="adp-chart-footer"><span><span className="adp-chart-dot"/>Website {metric}</span><span>Daily totals · UTC</span></div>
  </section>;
}
