import type { RoastGuideline, RoastLocale, RoastLocalization, RoastResult, RoastReviews } from '@/lib/roast/types';
import './localization.css';

const LANG: Record<string, string> = { en: 'English', fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese', it: 'Italian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', ru: 'Russian', ar: 'Arabic', tr: 'Turkish', nl: 'Dutch', pl: 'Polish', hi: 'Hindi' };
const lang = (code?: string) => (code && LANG[code]) || (code ? code.toUpperCase() : 'unknown');
const compact = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n);
const money = (n: number) => `$${n.toFixed(2)}`;

type Mark = { tone: 'good' | 'bad' | 'mid' | 'none'; text: string };
function pageMark(r: RoastLocale, paywall: boolean): Mark {
  switch (r.listing) {
    case 'home': return { tone: 'none', text: 'Home store' };
    case 'native': return { tone: 'good', text: paywall ? 'English copy' : 'English, native' };
    case 'translated': return { tone: 'good', text: `In ${lang(r.lang)}` };
    case 'untranslated': return { tone: 'bad', text: `In ${lang(r.listingLang)}` };
    case 'unavailable': return { tone: 'none', text: 'Not sold here' };
    default: return { tone: 'none', text: paywall ? 'Language not read' : 'Not read' };
  }
}
function shotMark(r: RoastLocale): Mark | null {
  switch (r.shots) {
    case 'translated': return { tone: 'good', text: `Shots in ${lang(r.shotLang)}` };
    case 'own': return { tone: 'mid', text: r.shotLang ? `Own shots, ${lang(r.shotLang)}` : 'Own screenshots' };
    case 'same': return { tone: r.lang === 'en' ? 'none' : 'bad', text: 'Same screenshots' };
    default: return null;
  }
}
const VERDICT = { pricier: 'Pricier for locals', parity: 'Near parity', cheaper: 'Cheaper for locals' } as const;

function Market({ r, paywall }: { r: RoastLocale; paywall: boolean }) {
  const page = pageMark(r, paywall), shots = paywall ? null : shotMark(r), p = r.price;
  return <li className={`loc-card${r.listing === 'home' ? ' loc-home' : ''}`}>
    <div className="loc-head"><span className="loc-flag" aria-hidden="true">{r.flag}</span><b>{r.name}</b>{r.rating !== undefined && r.ratings ? <small>★ {r.rating.toFixed(1)} · {compact(r.ratings)}</small> : r.currency ? <small>{r.currency}</small> : null}</div>
    <ul className="loc-marks">
      <li className={`loc-${page.tone}`}><span className="sr-only">{paywall ? 'Copy:' : 'Store page:'} </span>{page.text}{r.appSpeaks && r.listing === 'untranslated' && <em> · app speaks {lang(r.lang)}</em>}</li>
      {shots && <li className={`loc-${shots.tone}`}><span className="sr-only">Screenshots: </span>{shots.text}</li>}
    </ul>
    {p && <div className={`loc-price loc-${p.verdict ?? 'none'}`}>
      <p><b>{p.local}</b>{p.plan && <span> {p.plan === 'year' ? 'yearly' : p.plan === 'month' ? 'monthly' : p.plan === 'week' ? 'weekly' : p.plan}</span>}{r.currency !== 'USD' && r.country !== 'us' && <span> ≈ {money(p.usd)}</span>}</p>
      {p.median && <p>{p.median.gap >= 0 ? '+' : ''}{p.median.gap}% vs {p.median.region} median {money(p.median.value)}</p>}
      {p.parity !== undefined && p.verdict && <p><strong>{VERDICT[p.verdict]}</strong> · {p.bigMacs} Big Macs{p.usBigMacs !== undefined ? ` vs ${p.usBigMacs} in the US` : ''}</p>}
      {p.parity === undefined && p.bigMacs > 0 && <p>{p.bigMacs} local Big Macs</p>}
    </div>}
    {r.baseline && <p className="loc-base">Price baseline <b>{r.baseline.split(' · ')[0]}</b></p>}
    {!p && !paywall && r.listing !== 'unavailable' && r.listing !== 'home' && !r.baseline && <p className="loc-noprice">No price compared</p>}
  </li>;
}

export function LocalizationStrip({ data }: { data: RoastLocalization }) {
  const paywall = data.kind === 'paywall';
  const id = `loc-${data.title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return <section className="loc" aria-labelledby={id}>
    <div className="roast-section-head"><div><p className="roast-kicker">{paywall ? 'Language and local price' : 'Beyond your home store'}</p><h3 id={id}>{data.title}</h3></div></div>
    {data.summary.length > 0 && <p className="loc-summary">{data.summary.map(s => <span key={s}>{s}</span>)}</p>}
    {data.priority?.length ? <div className="loc-first"><b>Localize first</b>
      <ol>{data.priority.slice(0, 3).map(p => <li key={p.country}><span aria-hidden="true">{p.flag}</span> {p.name} <small>{compact(p.ratings)} ratings · needs {p.missing === 'both' ? 'description + screenshots' : p.missing}</small></li>)}</ol>
      <small>Ranked by the ratings you already have there.</small>
    </div> : null}
    <ul className="loc-grid">{data.rows.map(r => <Market key={r.country + r.name} r={r} paywall={paywall} />)}</ul>
    <p className="roast-credit">{data.anchor ? `Prices: ${data.anchor}. ` : ''}“Big Macs” = the price divided by a local Big Mac: above 1.25× the US count, locals pay more in real terms. {data.credits.map((c, i) => <span key={c.url + i}>{i ? ' · ' : 'Sources: '}<a href={c.url} target="_blank" rel="noopener noreferrer">{c.label}</a></span>)}.</p>
    {data.evidence?.length ? <details className="loc-evidence"><summary>Does localizing pay? What the evidence says</summary>
      <ul>{data.evidence.map(e => <li key={e.text}><p>{e.text}</p><span>{e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.who}</a> : e.who}</span></li>)}</ul>
    </details> : null}
  </section>;
}

export function GuidelineList({ items, date }: { items: RoastGuideline[]; date?: string }) {
  return <section className="loc loc-rules" aria-labelledby="rules-title">
    <div className="roast-section-head"><div><p className="roast-kicker">Apple review risk</p><h3 id="rules-title">Guidelines to check</h3></div></div>
    <ul>{items.map(g => <li key={g.id + g.evidence}>
      <a href={g.url} target="_blank" rel="noopener noreferrer" className="loc-rule-id">{g.id}</a>
      <div><b>{g.title}</b><p>{g.evidence}</p><p className="roast-do"><span aria-hidden="true">→</span>{g.fix}</p></div>
      <small>{g.source === 'rule' ? 'Measured' : 'AI read'}</small>
    </li>)}</ul>
    <p className="roast-credit">Apple App Review Guidelines{date ? `, version of ${date}` : ''}. A risk to check, not a rejection forecast.</p>
  </section>;
}

const STAR_LABEL = ['5★', '4★', '3★', '2★', '1★'];
export function ReviewsBlock({ data }: { data: RoastReviews }) {
  const max = data.stars ? Math.max(...data.stars, 1) : 1;
  return <section className="loc rev" aria-labelledby="rev-title">
    <div className="roast-section-head"><div><p className="roast-kicker">From your reviews</p><h3 id="rev-title">What users say</h3></div></div>
    <div className="rev-grid">
      <div className="rev-stars">
        {data.stars && <ol aria-label="Ratings by stars">{data.stars.map((n, i) => <li key={STAR_LABEL[i]} className={i >= 3 ? 'rev-low' : ''}>
          <span>{STAR_LABEL[i]}</span><i><b style={{ width: `${Math.max(1.5, n / max * 100)}%` }} /></i><em>{data.total ? (n / data.total * 100).toFixed(n / data.total < 0.1 ? 1 : 0) : 0}%</em>
        </li>)}</ol>}
        {data.low && <p><strong>{data.low.share}%</strong> of {compact(data.total)} ratings are 1–2★{data.peerLow !== undefined ? <> · top apps’ median {data.peerLow}%</> : null}</p>}
        {data.recent && <p className={data.recent.low / data.recent.total >= 0.3 ? 'rev-alert' : ''}><strong>{data.recent.low} of the {data.recent.total}</strong> most recent written reviews are 1–2★ <small>({data.recent.from} to {data.recent.to})</small></p>}
      </div>
      <div className="rev-themes">
        {data.complaints.length > 0 ? <ul>{data.complaints.map(c => <li key={c.theme + c.quote}>
          <b>{c.theme}</b>
          <blockquote>“{c.quote}” <small>{c.stars}★{c.date ? ` · ${c.date}` : ''}</small></blockquote>
          {c.fix && <p className="roast-do"><span aria-hidden="true">→</span>{c.fix}</p>}
        </li>)}</ul> : <p className="rev-none">{data.sample ? `No complaint to quote: the ${data.sample} reviews Apple shows are 4–5★, or no theme could be tied to exact words.` : 'Apple showed no written review for this app.'}</p>}
        {data.praise && <p className="rev-praise"><b>Their words</b> “{data.praise.quote}”{data.caption ? <> <span aria-hidden="true">→</span> caption idea: <strong>{data.caption}</strong></> : null}</p>}
      </div>
    </div>
    <p className="roast-credit">Stars are Apple’s own counts. Themes are named by AI from the {data.sample} reviews Apple shows; each quote is checked word for word against the review. Written reviews lean more negative than ratings.</p>
  </section>;
}

/** Optional blocks after the comparison table; renders nothing for results without them. */
export function RoastExtrasBlock({ result }: { result: RoastResult }) {
  return <>
    {result.localization && result.localization.rows.length > 0 && <LocalizationStrip data={result.localization} />}
    {result.storePrices && result.storePrices.rows.length > 0 && <LocalizationStrip data={result.storePrices} />}
    {result.reviews && (result.reviews.stars || result.reviews.sample > 0) && <ReviewsBlock data={result.reviews} />}
    {result.guidelines && result.guidelines.length > 0 && <GuidelineList items={result.guidelines} />}
  </>;
}
