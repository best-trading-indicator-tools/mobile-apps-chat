import { ImageResponse } from 'next/og';
import { COURSE_STEPS } from './course';
import { CERT_COURSE, CERT_SUBTITLE, certDate, certNameSize, type Certificate } from './course-certificate';

// The certificate as an image: the link preview on X, LinkedIn and messages, and the PNG learners download.
// Same 1200 × 630 layout as components/course/Certificate.tsx.
const ORANGE = '#ff6a2b';

/** A Google font as TTF (the CSS API serves TTF to a client that does not ask for woff2), optionally subset to `text`. */
async function googleFont(query: string, text?: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${query}${text ? `&text=${encodeURIComponent(text)}` : ''}`, { cache: 'force-cache' })).text();
    const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const res = await fetch(url, { cache: 'force-cache' });
    return res.ok ? await res.arrayBuffer() : null;
  } catch { return null; }
}

export async function certificateImage(cert: Certificate, opts: { scale?: number; headers?: Record<string, string> } = {}) {
  const u = opts.scale ?? 1;
  const px = (n: number) => n * u;
  const steps = COURSE_STEPS.length;
  const name = cert.name;
  // The site's fonts: Geist for text, Instrument Serif italic for the name and signature. Each falls back to the default font.
  const [font, regular, bold] = await Promise.all([googleFont('Instrument+Serif:ital@1', name + 'David Attias'), googleFont('Geist:wght@400'), googleFont('Geist:wght@700')]);
  const nameSize = certNameSize(name);
  const seal = 228;
  const ring = Array.from({ length: 48 }, (_, i) => i);
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0d0e11', color: '#f6f2e9', fontFamily: regular ? 'Geist' : 'sans-serif' }}>
      {/* Frame */}
      <div style={{ position: 'absolute', top: px(18), left: px(18), right: px(18), bottom: px(18), display: 'flex', border: `${px(1)}px solid rgba(255,106,43,.42)`, borderRadius: px(7) }}>
        <div style={{ position: 'absolute', top: px(8), left: px(8), right: px(8), bottom: px(8), display: 'flex', border: `${px(1)}px solid #26282d`, borderRadius: px(4) }} />
      </div>
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([r, b], i) => <div key={i} style={{ position: 'absolute', width: px(26), height: px(26), display: 'flex',
        ...(b ? { bottom: px(17) } : { top: px(17) }), ...(r ? { right: px(17) } : { left: px(17) }),
        borderColor: ORANGE, borderStyle: 'solid', borderTopWidth: b ? 0 : px(2), borderBottomWidth: b ? px(2) : 0, borderLeftWidth: r ? 0 : px(2), borderRightWidth: r ? px(2) : 0 }} />)}
      {/* Rosette */}
      <svg width={px(480)} height={px(480)} viewBox="0 0 400 400" style={{ position: 'absolute', right: px(-48), top: px(72), opacity: 0.13 }}>
        <g fill="none" stroke={ORANGE} strokeWidth=".6">{Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return <circle key={i} cx={200 + Math.cos(a) * 92} cy={200 + Math.sin(a) * 92} r="96" />; })}</g>
        <circle cx="200" cy="200" r="196" fill="none" stroke={ORANGE} strokeWidth=".8" />
      </svg>

      {/* Top */}
      <div style={{ position: 'absolute', left: px(64), right: px(64), top: px(53), display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', fontSize: px(25), fontWeight: 700, letterSpacing: px(-1.2) }}><span>GimmeThe</span><span style={{ color: ORANGE, marginLeft: px(-6) }}>Sauce</span></div>
        <div style={{ display: 'flex', fontSize: px(13), letterSpacing: px(4), color: '#cfcdca' }}>CERTIFICATE OF COMPLETION</div>
      </div>

      {/* Body */}
      <div style={{ position: 'absolute', left: px(64), top: px(142), width: px(780), display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: px(19), color: '#a19e99' }}>This certifies that</div>
        <div style={{ display: 'flex', marginTop: px(4), paddingBottom: px(8), borderBottom: `${px(1)}px solid rgba(255,106,43,.55)`, fontSize: px(nameSize), lineHeight: 1.1,
          fontFamily: font ? 'Instrument Serif' : 'sans-serif', fontStyle: font ? 'italic' : 'normal', letterSpacing: font ? 0 : px(-2), overflow: 'hidden', whiteSpace: 'nowrap' }}>{name}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: px(20), fontSize: px(19), lineHeight: 1.5, color: '#cfcdca', width: px(672) }}>
          {`has completed ${CERT_COURSE}, ${CERT_SUBTITLE.toLowerCase()}: ${steps} steps and ${cert.chapters} chapters, each one passed with its quiz.`}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: px(22), gap: px(6) }}>{COURSE_STEPS.map((s, i) => <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: px(6), border: `${px(1)}px solid #2f3238`, background: '#15161a', borderRadius: px(99), padding: `${px(4)}px ${px(9)}px ${px(4)}px ${px(4)}px`, fontSize: px(12), color: '#e4e2df' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: px(18), height: px(18), borderRadius: px(99), background: ORANGE, color: '#160a04', fontSize: px(10), fontWeight: 700 }}>{i + 1}</div>{s.short}
        </div>)}</div>
      </div>

      {/* Seal */}
      <div style={{ position: 'absolute', right: px(84), top: px(162), width: px(seal), height: px(seal), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={px(seal)} height={px(seal)} viewBox="0 0 200 200" style={{ position: 'absolute', top: 0, left: 0 }}>
          <circle cx="100" cy="100" r="96" fill="#16100c" stroke={ORANGE} strokeWidth="2" />
          <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,106,43,.5)" strokeWidth="1" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(255,106,43,.5)" strokeWidth="1" />
          {ring.map(i => { const a = (i / ring.length) * Math.PI * 2; const r1 = 68, r2 = i % 4 === 0 ? 82 : 76;
            return <line key={i} x1={100 + Math.cos(a) * r1} y1={100 + Math.sin(a) * r1} x2={100 + Math.cos(a) * r2} y2={100 + Math.sin(a) * r2} stroke={i % 4 === 0 ? ORANGE : 'rgba(255,176,143,.55)'} strokeWidth={i % 4 === 0 ? 2 : 1} />; })}
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: px(50), fontWeight: 700, letterSpacing: px(-2), lineHeight: 1 }}>{steps}/{steps}</div>
          <div style={{ display: 'flex', fontSize: px(12), letterSpacing: px(4), color: '#ffb08f', marginTop: px(4) }}>STEPS</div>
        </div>
      </div>

      {/* Foot */}
      <div style={{ position: 'absolute', left: px(64), right: px(64), bottom: px(53), display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', marginRight: px(60) }}>
          <div style={{ display: 'flex', fontSize: px(12), letterSpacing: px(2.6), color: '#7d7b78' }}>COMPLETED</div>
          <div style={{ display: 'flex', fontSize: px(20), fontWeight: 700, marginTop: px(6) }}>{certDate(cert.date)}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: px(12), letterSpacing: px(2.6), color: '#7d7b78' }}>QUIZ AVERAGE</div>
          <div style={{ display: 'flex', fontSize: px(20), fontWeight: 700, marginTop: px(6) }}>{cert.score}%</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginLeft: 'auto' }}>
          <div style={{ display: 'flex', fontSize: px(font ? 41 : 30), lineHeight: 1, padding: `0 ${px(5)}px ${px(6)}px`, borderBottom: `${px(1)}px solid #4a4d55`, fontFamily: font ? 'Instrument Serif' : 'sans-serif', fontStyle: font ? 'italic' : 'normal' }}>David Attias</div>
          <div style={{ display: 'flex', fontSize: px(12), letterSpacing: px(1.4), color: '#7d7b78', marginTop: px(6) }}>DAVID ATTIAS · FOUNDER, GIMMETHESAUCE</div>
        </div>
      </div>
    </div>,
    { width: px(1200), height: px(630), headers: opts.headers, fonts: [
      ...(regular ? [{ name: 'Geist', data: regular, style: 'normal' as const, weight: 400 as const }] : []),
      ...(bold ? [{ name: 'Geist', data: bold, style: 'normal' as const, weight: 700 as const }] : []),
      ...(font ? [{ name: 'Instrument Serif', data: font, style: 'italic' as const, weight: 400 as const }] : []),
    ] },
  );
}
