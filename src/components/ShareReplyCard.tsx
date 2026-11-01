'use client';

import { useEffect, useRef, useState } from 'react';
import { formatMonthlyRevenue, type Founder } from '@/lib/founders';
import type { ModeId } from '@/lib/modes';
import type { AppContext } from '@/lib/app-profile';
import { SHARE_SIZES, shareHeading, shareLink, sharePostText, sharePunchline, type ShareFormat } from '@/lib/share-card';
import { countUsage } from '@/lib/usage';

type Props = { founder: Founder; text: string; mode?: ModeId; app?: AppContext };

// One tap turns a reply into an image people can post. Everything renders in the browser:
// nothing is uploaded, and the chat itself stays private.
export function ShareReplyButton(props: Props) {
  const [open, setOpen] = useState(false);
  const roast = props.mode === 'roast';
  return <>
    <button type="button" onClick={() => { setOpen(true); countUsage({ name: 'Share Opened', props: { persona: props.founder.slug, mode: props.mode ?? 'normal' } }); }}
      className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-xs font-medium text-text transition hover:border-sauce hover:text-sauce">
      <span aria-hidden="true">{roast ? '🌶️' : '↗'}</span>{roast ? 'Share this roast' : 'Share this answer'}
    </button>
    {open && <ShareDialog {...props} onClose={() => setOpen(false)} />}
  </>;
}

function ShareDialog({ founder, text, mode, app, onClose }: Props & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<ShareFormat>('post');
  const [withApp, setWithApp] = useState(!!app?.name);
  const [rendered, setRendered] = useState<{ key: string; url: string; blob: Blob } | null>(null);
  const [status, setStatus] = useState('');
  const quote = sharePunchline(text);
  const key = `${format}|${withApp}`;
  // A size or app toggle shows "Making your card…" until its own image is ready.
  const image = rendered?.key === key ? rendered : null;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    let cancelled = false, url = '';
    void drawCard({ founder, quote, mode, app: withApp ? app : undefined, format }).then(blob => {
      if (cancelled || !blob) return;
      url = URL.createObjectURL(blob);
      setRendered({ key: `${format}|${withApp}`, url, blob });
    });
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [founder, quote, mode, app, withApp, format]);

  const shared = (action: 'download' | 'share' | 'copy' | 'x') => countUsage({ name: 'Reply Shared', props: { persona: founder.slug, action } });
  const file = () => image && new File([image.blob], `sauce-${founder.slug}-${format}.png`, { type: 'image/png' });
  const canShareFile = typeof navigator !== 'undefined' && !!image && !!navigator.canShare?.({ files: [file()!] });
  const canCopy = typeof window !== 'undefined' && 'ClipboardItem' in window;

  async function nativeShare() {
    const shareFile = file();
    if (!shareFile) return;
    try { await navigator.share({ files: [shareFile], text: `${sharePostText(founder.name, mode)} ${shareLink(founder.slug, mode, 'share-sheet')}` }); shared('share'); }
    catch { /* The share sheet was dismissed. */ }
  }
  async function copyImage() {
    if (!image) return;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': image.blob })]); setStatus('Image copied. Paste it into your post.'); shared('copy'); }
    catch { setStatus('Copy is blocked here. Download the image instead.'); }
  }
  function postToX() {
    const intent = new URL('https://x.com/intent/post');
    intent.searchParams.set('text', sharePostText(founder.name, mode));
    intent.searchParams.set('url', shareLink(founder.slug, mode, 'x'));
    window.open(intent.toString(), '_blank', 'noopener,noreferrer');
    setStatus('Attach the downloaded or copied image to your post.');
    shared('x');
  }

  return <dialog ref={dialog} onClose={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }} aria-labelledby="share-card-title"
    className="m-auto w-[min(560px,calc(100vw-32px))] rounded-3xl border border-line-strong bg-panel p-0 text-text backdrop:bg-black">
    <div className="flex max-h-[calc(100dvh-32px)] flex-col gap-4 overflow-y-auto p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="share-card-title" className="text-lg font-semibold">{mode === 'roast' ? 'Share this roast' : 'Share this answer'}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-panel-strong hover:text-text">×</button>
      </div>
      <div role="group" aria-label="Image size" className="flex gap-2">
        {(Object.keys(SHARE_SIZES) as ShareFormat[]).map(option => <button key={option} type="button" aria-pressed={format === option} onClick={() => setFormat(option)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${format === option ? 'border-sauce bg-sauce-soft text-text' : 'border-line bg-bg text-muted hover:text-text'}`}>{SHARE_SIZES[option].label}</button>)}
      </div>
      <div className="grid place-items-center rounded-2xl border border-line bg-bg p-3">
        {image ? /* eslint-disable-next-line @next/next/no-img-element */
          <img src={image.url} alt={`Share card: ${founder.name}'s AI says “${quote}”`} className={`h-auto rounded-xl ${format === 'story' ? 'max-h-[52dvh] w-auto' : 'max-h-[52dvh] w-auto'}`} />
          : <p className="py-24 text-sm text-muted" role="status">Making your card…</p>}
      </div>
      {app?.name && <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={withApp} onChange={event => setWithApp(event.target.checked)} className="h-4 w-4 accent-orange-500" />Show “{app.name}” on the card</label>}
      <div className="grid gap-2 sm:grid-cols-2">
        {image && <a href={image.url} download={`sauce-${founder.slug}-${format}.png`} onClick={() => shared('download')}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-black hover:bg-[#e6e6e5]">Download image</a>}
        {canShareFile ? <button type="button" onClick={nativeShare} className="min-h-11 rounded-full border border-line-strong bg-bg px-4 text-sm font-medium hover:border-sauce">Share…</button>
          : canCopy && <button type="button" onClick={copyImage} disabled={!image} className="min-h-11 rounded-full border border-line-strong bg-bg px-4 text-sm font-medium hover:border-sauce disabled:opacity-40">Copy image</button>}
        <button type="button" onClick={postToX} className="min-h-11 rounded-full border border-line-strong bg-bg px-4 text-sm font-medium hover:border-sauce sm:col-span-2">Post on X</button>
      </div>
      <p className="text-xs text-dim" role="status">{status || 'Made on your device. Nothing from your chat is uploaded.'}</p>
    </div>
  </dialog>;
}

const COLORS = { bg: '#07070a', text: '#f5f5f4', muted: '#a8a29e', dim: '#78716c', sauce: '#ff6a2b', line: '#32323a' };

function cssFont(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

// Store icons are cross-origin; the existing same-origin proxy keeps the canvas exportable.
async function loadAppIcon(app?: AppContext): Promise<HTMLImageElement | null> {
  const icon = app?.listings.find(listing => listing.icon)?.icon;
  if (!icon) return null;
  try {
    const response = await fetch('/api/app-profile/image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: icon }), signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const url = URL.createObjectURL(await response.blob());
    const image = await loadImage(url);
    URL.revokeObjectURL(url);
    return image;
  } catch { return null; }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function roundedImage(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, size: number, radius: number) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.clip();
  ctx.drawImage(image, x, y, size, size);
  ctx.restore();
}

async function drawCard({ founder, quote, mode, app, format }: { founder: Founder; quote: string; mode?: ModeId; app?: AppContext; format: ShareFormat }): Promise<Blob | null> {
  const { width, height } = SHARE_SIZES[format];
  const sans = cssFont('--font-geist-sans', 'system-ui, sans-serif');
  const serif = cssFont('--font-instrument-serif', 'Georgia, serif');
  await Promise.all([document.fonts.load(`italic 80px ${serif}`), document.fonts.load(`600 54px ${sans}`)]).catch(() => {});
  const [avatar, icon] = await Promise.all([loadImage(founder.avatar), loadAppIcon(app)]);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const pad = 96, inner = width - pad * 2;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(width - 120, 120, 0, width - 120, 120, 700);
  glow.addColorStop(0, 'rgba(255,106,43,0.22)');
  glow.addColorStop(1, 'rgba(255,106,43,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = COLORS.sauce;
  ctx.fillRect(0, 0, width, 12);

  const top = format === 'story' ? 200 : 110;
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLORS.sauce;
  ctx.font = `600 30px ${sans}`;
  ctx.letterSpacing = '6px';
  ctx.fillText(shareHeading(mode), pad, top);
  ctx.letterSpacing = '0px';

  const avatarSize = 148, avatarY = top + 74;
  ctx.beginPath();
  ctx.arc(pad + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 9, 0, Math.PI * 2);
  ctx.fillStyle = founder.accent;
  ctx.fill();
  if (avatar) roundedImage(ctx, avatar, pad, avatarY, avatarSize, avatarSize / 2);
  const textX = pad + avatarSize + 40, textWidth = width - textX - pad;
  ctx.fillStyle = COLORS.text;
  ctx.font = `600 50px ${sans}`;
  const nameLines = wrap(ctx, `${founder.name}'s AI`, textWidth).slice(0, 2);
  nameLines.forEach((line, index) => ctx.fillText(line, textX, avatarY + 8 + index * 58));
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 30px ${sans}`;
  const detail = founder.mrr ? `${founder.headline} · ${formatMonthlyRevenue(founder.mrr)}/mo claimed` : founder.headline;
  wrap(ctx, detail, textWidth).slice(0, 2).forEach((line, index) => ctx.fillText(line, textX, avatarY + 18 + nameLines.length * 58 + index * 38));

  // The quote takes the largest size that fits its area.
  const footerTop = height - (format === 'story' ? 360 : 250);
  const appBlock = app?.name ? 120 : 0;
  const quoteTop = avatarY + avatarSize + (format === 'story' ? 150 : 90), quoteBottom = footerTop - 60 - appBlock;
  let size = format === 'story' ? 96 : 84, lines: string[] = [];
  for (; size >= 44; size -= 4) {
    ctx.font = `italic 400 ${size}px ${serif}`;
    lines = wrap(ctx, quote, inner);
    if (lines.length * size * 1.18 <= quoteBottom - quoteTop - size * 0.6) break;
  }
  const lineHeight = size * 1.18;
  const quoteY = quoteTop + Math.max(0, (quoteBottom - quoteTop - size * 0.6 - lines.length * lineHeight) / 2);
  ctx.fillStyle = COLORS.sauce;
  ctx.font = `italic 400 ${Math.round(size * 1.6)}px ${serif}`;
  ctx.fillText('“', pad - 8, quoteY - size * 0.7);
  ctx.fillStyle = COLORS.text;
  ctx.font = `italic 400 ${size}px ${serif}`;
  lines.forEach((line, index) => ctx.fillText(line, pad, quoteY + size * 0.6 + index * lineHeight));

  if (app?.name) {
    const appY = quoteBottom + 30;
    if (icon) roundedImage(ctx, icon, pad, appY, 72, 18);
    ctx.fillStyle = COLORS.muted;
    ctx.font = `500 32px ${sans}`;
    ctx.fillText(`on ${app.name}`, pad + (icon ? 96 : 0), appY + 18);
  }

  ctx.fillStyle = COLORS.line;
  ctx.fillRect(pad, footerTop, inner, 2);
  ctx.fillStyle = COLORS.text;
  ctx.font = `700 46px ${sans}`;
  ctx.fillText('gimmethesauce.com', pad, footerTop + 44);
  ctx.fillStyle = COLORS.sauce;
  ctx.font = `500 32px ${sans}`;
  ctx.fillText(mode === 'roast' ? 'Get your product roasted free 🌶️' : 'Ask the founders who print', pad, footerTop + 108);
  ctx.fillStyle = COLORS.dim;
  ctx.font = `400 22px ${sans}`;
  ctx.fillText(`AI persona built from public posts and interviews. Not the real ${founder.name}.`, pad, height - (format === 'story' ? 150 : 72));

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}
