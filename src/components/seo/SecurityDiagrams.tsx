import s from './SecurityDiagrams.module.css';

const KeyIcon = ({ size = 12 }: { size?: number }) => <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M15 8l2 2" /></svg>;
const Lock = () => <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;

/** The real path of a user's API key: browser storage → Sauce server memory → the provider's official address. */
export function KeyJourney() {
  return <figure className={s.journey} aria-labelledby="key-journey-caption">
    <div className={s.lanes}>
      <div className={s.node}>
        <span className={s.nodeLabel}>1 · Your browser</span>
        <span className={s.nodeTitle}>Saved here, only here</span>
        <div className={s.window} aria-hidden="true">
          <div className={s.windowBar}><i /><i /><i /><span>Settings · Your AI key</span></div>
          <div className={s.field}><span>sk-••••••••a91f</span><span className={s.lock}><Lock /></span></div>
          <p className={s.saved}>Its own storage entry, apart from chats</p>
        </div>
      </div>
      <div className={s.wire} aria-hidden="true">
        <div className={s.line}><span className={s.packet}><KeyIcon /></span></div>
        <span className={s.wireLabel}><span className={s.lock}><Lock /></span> HTTPS header</span>
      </div>
      <div className={s.node}>
        <span className={s.nodeLabel}>2 · Sauce server</span>
        <span className={s.nodeTitle}>Used, never saved</span>
        <div className={s.memory}><span className={s.memoryKey}><KeyIcon /> key</span><span>in memory while the request runs</span></div>
        <div className={s.slots} aria-label="Never written to">
          <span className={s.slot}>Database</span><span className={s.slot}>Logs</span><span className={s.slot}>Cookies</span>
        </div>
      </div>
      <div className={s.wire} aria-hidden="true">
        <div className={s.line}><span className={s.packet}><KeyIcon /></span></div>
        <span className={s.wireLabel}>Official address only, no redirects</span>
      </div>
      <div className={s.node}>
        <span className={s.nodeLabel}>3 · Your AI provider</span>
        <span className={s.nodeTitle}>Answers and bills you</span>
        <div className={s.providers} aria-hidden="true"><span>OpenAI</span><span>Anthropic</span><span>DeepSeek</span><span>…</span></div>
        <p className={s.nodeNote}>Their retention and spending policies apply.</p>
      </div>
    </div>
    <div className={s.reply} aria-hidden="true"><span>Reply streams back to your browser</span><span className={s.replyLine} /></div>
    <figcaption id="key-journey-caption" className="sr-only">Your key is saved only in your browser. It travels in an HTTPS header to Sauce’s server, which holds it in memory while the request runs and never writes it to a database, logs or cookies, then calls only your provider’s official address. The reply streams back to your browser.</figcaption>
  </figure>;
}

const Device = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e6e8eb" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
const Server = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffb38f" strokeWidth="1.6" aria-hidden="true"><rect x="4" y="3" width="16" height="7" rx="1.5" /><rect x="4" y="14" width="16" height="7" rx="1.5" /><path d="M8 6.5h.01M8 17.5h.01" strokeWidth="2.4" strokeLinecap="round" /></svg>;
const Never = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ff8f8f" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m6 6 12 12" /></svg>;

/** Where each kind of data lives: on the device, on Sauce servers only by choice, or nowhere. */
export function DataMap({ device, server, never, counted }: { device: string[]; server: string[]; never: string[]; counted: string }) {
  return <div className={s.map}>
    <section className={`${s.zone} ${s.zoneDevice}`} aria-labelledby="zone-device">
      <div className={s.zoneHead}><Device /><div><h3 id="zone-device" className={s.zoneTitle}>Your device</h3><p className={s.zoneSub}>The default for everything</p></div></div>
      <ul className={s.chips}>{device.map(x => <li key={x} className={s.chip}>{x}</li>)}</ul>
    </section>
    <section className={`${s.zone} ${s.zoneServer}`} aria-labelledby="zone-server">
      <div className={s.zoneHead}><Server /><div><h3 id="zone-server" className={s.zoneTitle}>Sauce servers</h3><p className={s.zoneSub}>Only if you sign in and choose</p></div></div>
      <ul className={s.chips}>{server.map(x => <li key={x} className={s.chip}>{x}</li>)}</ul>
    </section>
    <section className={`${s.zone} ${s.zoneNever}`} aria-labelledby="zone-never">
      <div className={s.zoneHead}><Never /><div><h3 id="zone-never" className={s.zoneTitle}>Never stored</h3><p className={s.zoneSub}>By Sauce, anywhere</p></div></div>
      <ul className={s.chips}>{never.map(x => <li key={x} className={s.chip}>{x}</li>)}</ul>
      <p className={s.counted}>{counted}</p>
    </section>
  </div>;
}
