import { ImageResponse } from 'next/og';
import { readPlayer } from '@/lib/growth-iq/board';
import { TRACKS, TRACK_IDS } from '@/lib/growth-iq/tracks';

export const alt = 'A Growth IQ score card on GimmeTheSauce';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function ScoreCardImage({ params }: { params: Promise<{ player: string }> }) {
  const p = await readPlayer((await params).player).catch(() => null);
  if (!p) return new Response('Score card not found', { status: 404 });
  const nameSize = p.handle.length > 14 ? 76 : 96;
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#09090b', color: '#f6f2e9', padding: '56px 64px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, letterSpacing: -1 }}><span>GimmeThe</span><span style={{ color: '#ff4427' }}>Sauce</span></div>
        <div style={{ display: 'flex', fontSize: 24, color: '#b4b1ac', letterSpacing: 4 }}>GROWTH IQ</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: nameSize, fontWeight: 700, letterSpacing: -3 }}>@{p.handle}</div>
        <div style={{ display: 'flex', fontSize: 40, color: '#b4b1ac', marginTop: 8 }}>scored <span style={{ color: '#f6f2e9', fontWeight: 700, margin: '0 12px' }}>{p.total}/{p.max}</span> on app growth benchmarks</div>
      </div>
      <div style={{ display: 'flex', gap: 18 }}>{TRACK_IDS.map(t => { const s = p.tracks[t]; return <div key={t} style={{ display: 'flex', flexDirection: 'column', flex: 1, border: '2px solid #29292d', borderRadius: 18, padding: '18px 22px', background: '#121215' }}>
        <div style={{ display: 'flex', fontSize: 22, color: '#8d8a85' }}>{TRACKS[t].name}</div>
        <div style={{ display: 'flex', fontSize: 52, fontWeight: 700, marginTop: 6, color: s ? '#f6f2e9' : '#4a4a52' }}>{s ? `${s.score}/${s.total}` : '—'}</div>
      </div>; })}</div>
    </div>,
    size,
  );
}
