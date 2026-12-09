// The face of a feature card: Sauce's photo of someone living the idea, its hook as a caption and the
// three-second moment drawn as a mock screen (a notification, an incoming call, a score, a scan...). No hooks,
// so the server-rendered hero and the client library both use it. Solid surfaces only (AGENTS.md: no glass,
// no translucent panels, no blur); every label is at least 12 px.
import Image from 'next/image';
import { angleOf, captionTop, cardPhoto, nicheLabel, type FeatureConcept, type FeatureIdea } from '@/lib/seo/viral-features';

type Kind = 'verdict' | 'stat' | 'badge' | 'split' | 'scan' | 'voice' | 'call' | 'notification' | 'tarot' | 'doc' | 'live' | 'soft' | 'burst';

/** One solid colour per angle (the frame) and the kind of mock screen its ideas get. */
export const LOOK: Record<string, { mark: string; color: string; kind: Kind }> = {
  roast: { mark: '🔥', color: '#c2410c', kind: 'verdict' },
  toxic: { mark: '🚩', color: '#9f1239', kind: 'notification' },
  'brutal-truth': { mark: '🩸', color: '#7f1d1d', kind: 'stat' },
  unsent: { mark: '✉️', color: '#3f3f46', kind: 'notification' },
  score: { mark: '💯', color: '#be123c', kind: 'stat' },
  identity: { mark: '🪪', color: '#7e22ce', kind: 'badge' },
  future: { mark: '⏳', color: '#4338ca', kind: 'split' },
  'real-cost': { mark: '💸', color: '#15803d', kind: 'stat' },
  reveal: { mark: '🔍', color: '#0e7490', kind: 'scan' },
  voice: { mark: '🎙️', color: '#b45309', kind: 'voice' },
  alive: { mark: '🪴', color: '#4d7c0f', kind: 'notification' },
  'main-character': { mark: '🎬', color: '#854d0e', kind: 'voice' },
  stakes: { mark: '💀', color: '#b91c1c', kind: 'notification' },
  'prove-it': { mark: '📸', color: '#0f766e', kind: 'scan' },
  overkill: { mark: '⚖️', color: '#475569', kind: 'doc' },
  compete: { mark: '🏆', color: '#a16207', kind: 'stat' },
  friends: { mark: '👯', color: '#be185d', kind: 'notification' },
  recap: { mark: '🎁', color: '#166534', kind: 'stat' },
  fate: { mark: '🔮', color: '#6d28d9', kind: 'tarot' },
  transform: { mark: '✨', color: '#0369a1', kind: 'split' },
  together: { mark: '🌍', color: '#1d4ed8', kind: 'live' },
  'money-back': { mark: '💰', color: '#047857', kind: 'stat' },
  tears: { mark: '🥹', color: '#9f1239', kind: 'soft' },
  prank: { mark: '🃏', color: '#a21caf', kind: 'notification' },
  satisfying: { mark: '🫧', color: '#0d9488', kind: 'burst' },
  'not-just': { mark: '🪞', color: '#334155', kind: 'notification' },
};

export function look(idea: FeatureIdea) {
  const base = LOOK[idea.angle];
  const isCall = /\bcall/i.test(idea.name) || /incoming call/i.test(idea.moment);
  return { ...base, kind: isCall && ['voice', 'notification', 'soft'].includes(base.kind) ? 'call' as Kind : base.kind };
}

const quoteOf = (text: string) => text.match(/“([^”]+)”/)?.[1];
const statOf = (text: string) => text.match(/\$\d[\d,]*(?:K)?|\d+(?:[.,]\d+)?\s?\/\s?\d+|\d+(?:[.,]\d+)?%|\d[\d,]*\s?(?:years?|hours?|days?|kg|kilos?|K)\b|\d{2,}[\d,]*/i)?.[0];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const DARK = 'bg-[#111113] text-white ring-1 ring-[#2c2c30]';

export function Screen({ idea, big = false }: { idea: FeatureIdea; big?: boolean }) {
  const { kind, mark } = look(idea);
  const quote = quoteOf(idea.moment);
  const text = big ? 'text-[14px]' : 'text-[12px]';
  const clamp = big ? '' : 'line-clamp-3';
  const label = 'text-[12px] font-semibold';
  switch (kind) {
    case 'verdict':
      return <div className="rounded-2xl rounded-bl-md bg-white p-3 text-black shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
        <p className={`${label} text-[#c2410c]`}>{mark} Roast mode</p>
        <p className={`mt-1 font-semibold leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'stat': {
      const stat = statOf(idea.moment);
      return <div className={`rounded-2xl p-3 text-center ${DARK}`}>
        {stat && <p className={`font-black leading-none tracking-tight ${big ? 'text-5xl' : 'text-[1.75rem]'}`}>{stat}</p>}
        <p className={`mt-1.5 leading-snug text-[#d4d4d8] ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    }
    case 'badge':
      return <div className="rounded-2xl bg-white p-3 text-black shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
        <p className={`${label} uppercase tracking-[0.1em] text-[#7e22ce]`}>{mark} Your type</p>
        <p className={`mt-1.5 font-bold leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'split': {
      const [a, b] = idea.angle === 'future' ? ['Now', 'Later'] : ['Before', 'After'];
      return <div className={`overflow-hidden rounded-2xl ${DARK}`}>
        <div className="grid grid-cols-2">
          <div className={`grid h-12 place-items-center bg-[#1c1c20] ${label} uppercase tracking-widest text-[#a1a1aa]`}>{a}</div>
          <div className={`grid h-12 place-items-center bg-white ${label} uppercase tracking-widest text-black`}>{b}</div>
        </div>
        <p className={`p-2.5 leading-snug text-[#e4e4e7] ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    }
    case 'scan':
      return <div className={`relative rounded-2xl p-3.5 ${DARK}`}>
        {['left-1.5 top-1.5 border-l-2 border-t-2', 'right-1.5 top-1.5 border-r-2 border-t-2', 'bottom-1.5 left-1.5 border-b-2 border-l-2', 'bottom-1.5 right-1.5 border-b-2 border-r-2'].map(c => <span key={c} aria-hidden="true" className={`absolute size-4 border-[#5eead4] ${c}`} />)}
        <span aria-hidden="true" className="absolute inset-x-3 top-1/2 h-0.5 bg-[#5eead4]" />
        <p className={`relative leading-snug ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    case 'voice': {
      const h = hash(idea.slug);
      return <div className={`rounded-2xl p-3 ${DARK}`}>
        <div className="flex h-7 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <span key={i} className="w-[3px] rounded-full bg-[#fbbf24]" style={{ height: `${25 + (((h >>> (i % 24)) + i * 37) % 75)}%` }} />)}
        </div>
        <p className={`mt-2 italic leading-snug ${text} ${clamp}`}>{quote ? `“${quote}”` : idea.moment}</p>
      </div>;
    }
    case 'call':
      return <div className={`rounded-3xl p-3 text-center ${DARK}`}>
        <div className="mx-auto grid size-11 place-items-center rounded-full bg-[#27272a] text-xl" aria-hidden="true">{mark}</div>
        <p className={`mt-1.5 ${label} uppercase tracking-widest text-[#a1a1aa]`}>Incoming call</p>
        <p className={`mt-0.5 font-semibold leading-snug ${text} ${big ? '' : 'line-clamp-2'}`}>{idea.name}</p>
        <div className="mt-2.5 flex justify-center gap-7" aria-hidden="true"><span className="size-8 rounded-full bg-[#ef4444]" /><span className="size-8 rounded-full bg-[#22c55e]" /></div>
      </div>;
    case 'notification':
      return <div className="rounded-2xl bg-white p-3 text-black shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-1.5 text-[12px] text-[#52525b]"><span aria-hidden="true">{mark}</span><span className="font-semibold">{angleOf(idea.angle).short}</span><span className="ml-auto">now</span></div>
        <p className={`mt-1 leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'tarot':
      return <div className="mx-auto w-[82%] rounded-xl border-2 border-[#fde68a] bg-[#1e1036] p-3 text-center">
        <p className="text-base text-[#fde68a]" aria-hidden="true">✦</p>
        <p className={`leading-snug text-[#fef3c7] ${text} ${clamp}`}>{quote ?? idea.moment}</p>
        <p className="text-base text-[#fde68a]" aria-hidden="true">✦</p>
      </div>;
    case 'doc':
      return <div className="rounded-md bg-[#fbfaf6] p-3 text-black shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
        <p className="border-b border-[#d4d4d4] pb-1 text-center font-serif text-[12px] font-bold uppercase tracking-[0.16em]">Official notice</p>
        <p className={`mt-1.5 font-serif leading-snug ${text} ${clamp}`}>{quote ?? idea.moment}</p>
      </div>;
    case 'live': {
      const stat = statOf(idea.moment + ' ' + idea.hook);
      return <div className={`rounded-2xl p-3 ${DARK}`}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef4444] px-2 py-0.5 text-[12px] font-bold"><span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />LIVE</span>
        {stat && <p className={`mt-1.5 font-black tabular-nums leading-none ${big ? 'text-4xl' : 'text-2xl'}`}>{stat}</p>}
        <p className={`mt-1 leading-snug text-[#d4d4d8] ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    }
    case 'soft':
      return <div className="rounded-2xl bg-[#fff7ed] p-3 text-[#431407] shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
        <p className={`${label} text-[#be123c]`}>♥ A moment to keep</p>
        <p className={`mt-1 font-serif leading-snug ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
    case 'burst':
      return <div className={`rounded-2xl p-3 ${DARK}`}>
        <div className="flex gap-1.5" aria-hidden="true">{['#5eead4', '#fbbf24', '#f472b6', '#a78bfa', '#60a5fa'].map(c => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</div>
        <p className={`mt-2 leading-snug ${text} ${clamp}`}>{idea.moment}</p>
      </div>;
  }
}

/** The whole card face: Sauce's photo of the moment, the angle tag, the hook as a caption, the mock screen, then name and niche. */
export function Face({ idea, phone = false }: { idea: FeatureIdea; phone?: boolean }) {
  const l = look(idea);
  const a = angleOf(idea.angle);
  return <span className={`relative flex aspect-[9/16] w-full flex-col overflow-hidden ${phone ? 'rounded-[1.75rem] ring-4 ring-black' : 'rounded-2xl ring-1 ring-[#2c2c30]'} bg-[#0d0d0f] text-left`}>
    <span className="relative min-h-0 flex-1" style={{ background: l.color }}>
      <Image src={cardPhoto(idea)} alt="" fill sizes={phone ? '300px' : '(min-width: 1280px) 20vw, (min-width: 640px) 33vw, 50vw'} className="object-cover" />
      {phone && <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />}
      <span className={`absolute inset-x-2.5 ${phone ? 'top-8' : 'top-2.5'} flex items-start justify-between gap-2`}>
        <span className="inline-flex min-w-0 items-center gap-1 truncate whitespace-nowrap rounded-full bg-black px-2 py-0.5 text-[12px] font-semibold text-white">{l.mark} {a.short}</span>
        {idea.risk === 'orange' && <span className="rounded-full bg-[#fbbf24] px-1.5 py-0.5 text-[12px] font-bold text-black" title="Ship it with care">⚠︎</span>}
      </span>
      {/* The caption sits above or below the face (captionTop), never on it, and always below the angle tag (the px floor for narrow cards). */}
      <span className="absolute inset-x-3 block px-1.5 text-center" style={{ top: `max(${captionTop(cardPhoto(idea), phone)}%, ${phone ? 62 : 40}px)` }}>
        <span className={`${phone ? 'text-[16px]' : 'line-clamp-3 text-[13px] sm:text-[15px]'} font-extrabold leading-[1.45] text-white`}>
          <span className="rounded bg-black box-decoration-clone px-1.5 py-0.5">{idea.hook}</span>
        </span>
      </span>
      {/* Small phone-width cards show the photo and the hook only; the mock screen appears from 640 px and in the dialog. */}
      <span className={`absolute inset-x-2.5 bottom-2.5 ${phone ? 'block' : 'hidden sm:block'}`}><Screen idea={idea} big={phone} /></span>
    </span>
    {!phone && <span className="block border-t border-[#2c2c30] px-3 py-2.5">
      <span className="block truncate text-[14px] font-semibold text-white">{idea.name}</span>
      <span className="block truncate text-[12px] text-[#a1a1aa]">{nicheLabel(idea.niche)}</span>
    </span>}
  </span>;
}

/** The mock screen drawn over a concept's photo: a news banner, a game banner, a receipt or a notification. */
function ConceptScreen({ concept, big }: { concept: FeatureConcept; big: boolean }) {
  const { label, line } = concept.screen;
  const text = big ? 'text-[15px]' : 'text-[12px] sm:text-[13px]';
  if (concept.id === 'breaking-news') return <span className="block overflow-hidden rounded-lg shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
    <span className="flex items-center gap-1.5 bg-[#dc2626] px-2.5 py-1 text-[12px] font-black uppercase tracking-wider text-white"><span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />{label}</span>
    <span className={`block bg-white px-2.5 py-1.5 font-extrabold uppercase leading-tight text-black ${text}`}>{line}</span>
  </span>;
  if (concept.id === 'level-up') return <span className="block text-center [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
    <span className={`block font-black uppercase italic tracking-wide text-[#facc15] ${big ? 'text-3xl' : 'text-xl'}`}>{label}</span>
    <span className={`mt-1 block font-bold text-white ${text}`}>{line}</span>
  </span>;
  if (concept.id === 'receipt') return <span className="block border-y-2 border-dashed border-[#a1a1aa] bg-[#fafaf9] px-3 py-2 font-mono text-black shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
    <span className="block text-center text-[12px] font-bold uppercase tracking-widest">{label}</span>
    <span className={`mt-1 block leading-snug ${text} ${big ? '' : 'line-clamp-3'}`}>{line}</span>
  </span>;
  return <span className="block rounded-2xl bg-white p-3 text-black shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
    <span className="flex items-center gap-1.5 text-[12px] text-[#52525b]"><span aria-hidden="true">{concept.mark}</span><span className="truncate font-semibold">{label}</span></span>
    <span className={`mt-1 block font-semibold leading-snug ${text} ${big ? '' : 'line-clamp-3'}`}>{line}</span>
  </span>;
}

const Handset = ({ className }: { className: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className}><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>;

/** The incoming-call concept is drawn as the phone's own call screen: caller name on top, Decline and Accept below. */
function CallScreen({ concept, phone }: { concept: FeatureConcept; phone: boolean }) {
  const shadow = { textShadow: '0 1px 3px rgba(0,0,0,0.85), 0 0 14px rgba(0,0,0,0.6)' };
  const button = phone ? 'size-14' : 'size-10 sm:size-12';
  return <>
    <span className={`absolute inset-x-3 ${phone ? 'top-14' : 'top-10 sm:top-11'} block text-center text-white`} style={shadow}>
      <span className="block text-[12px] font-medium">{concept.screen.label}…</span>
      <span className={`block font-semibold leading-tight tracking-tight ${phone ? 'text-[30px]' : 'text-[19px] sm:text-[24px]'}`}>{concept.screen.line}</span>
    </span>
    <span className={`absolute inset-x-3 ${phone ? 'top-[44%]' : 'top-[40%] sm:top-[42%]'} block px-1.5 text-center`}>
      <span className={`${phone ? 'text-[16px]' : 'line-clamp-3 text-[13px] sm:text-[15px]'} font-extrabold leading-[1.45] text-white`}>
        <span className="rounded bg-black box-decoration-clone px-1.5 py-0.5">{concept.examples[0].hook}</span>
      </span>
    </span>
    <span className={`absolute inset-x-0 ${phone ? 'bottom-8' : 'bottom-3 sm:bottom-5'} flex justify-around px-4 text-white`} style={shadow}>
      <span className="flex flex-col items-center gap-1"><span className={`grid place-items-center rounded-full bg-[#ff3b30] ${button}`}><Handset className="size-1/2 rotate-[135deg]" /></span><span className="text-[12px] font-medium">Decline</span></span>
      <span className="flex flex-col items-center gap-1"><span className={`grid place-items-center rounded-full bg-[#34c759] ${button}`}><Handset className="size-1/2" /></span><span className="text-[12px] font-medium">Accept</span></span>
    </span>
  </>;
}

/** A concept card: Sauce's photo of someone reacting, the first example's hook as a caption, the mock screen on top. */
export function ConceptFace({ concept, phone = false, priority = false }: { concept: FeatureConcept; phone?: boolean; priority?: boolean }) {
  return <span className={`relative flex aspect-[9/16] w-full flex-col overflow-hidden bg-[#0d0d0f] text-left ${phone ? 'rounded-[1.75rem] ring-4 ring-black' : 'rounded-2xl ring-1 ring-[#2c2c30]'}`}>
    <span className="relative min-h-0 flex-1">
      <Image src={concept.photo} alt="" fill sizes={phone ? '300px' : '(min-width: 1280px) 20vw, (min-width: 640px) 33vw, 50vw'} priority={priority} className="object-cover" />
      {phone && <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />}
      <span className={`absolute inset-x-2.5 ${phone ? 'top-8' : 'top-2.5'} flex items-start justify-between gap-2`}>
        <span className="inline-flex min-w-0 items-center gap-1 truncate whitespace-nowrap rounded-full bg-black px-2 py-0.5 text-[12px] font-semibold text-white">{concept.mark} {concept.short}</span>
        {concept.care && <span className="rounded-full bg-[#fbbf24] px-1.5 py-0.5 text-[12px] font-bold text-black" title="Ship it with care">⚠︎</span>}
      </span>
      {concept.id === 'incoming-call' ? <CallScreen concept={concept} phone={phone} /> : <>
        {/* The caption sits above or below the face (captionTop), never on it, and always below the angle tag (the px floor for narrow cards). */}
        <span className="absolute inset-x-3 block px-1.5 text-center" style={{ top: `max(${captionTop(concept.photo, phone)}%, ${phone ? 62 : 40}px)` }}>
          <span className={`${phone ? 'text-[16px]' : 'line-clamp-3 text-[13px] sm:text-[15px]'} font-extrabold leading-[1.45] text-white`}>
            <span className="rounded bg-black box-decoration-clone px-1.5 py-0.5">{concept.examples[0].hook}</span>
          </span>
        </span>
        {/* Small phone-width cards show the photo and the hook only; the mock screen appears from 640 px and in the dialog. */}
        <span className={`absolute inset-x-2.5 bottom-2.5 ${phone ? 'block' : 'hidden sm:block'}`}><ConceptScreen concept={concept} big={phone} /></span>
      </>}
    </span>
    {!phone && <span className="block border-t border-[#2c2c30] px-3 py-2.5">
      <span className="block truncate text-[14px] font-semibold text-white">{concept.title}</span>
      <span className="block truncate text-[12px] text-[#a1a1aa]">Works in {concept.examples.length} niches</span>
    </span>}
  </span>;
}
