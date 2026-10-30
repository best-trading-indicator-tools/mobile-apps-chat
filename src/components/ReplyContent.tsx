'use client';

import { useMemo, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { remarkChatLayout } from '@/lib/chat-markdown';
import { remarkReplyMedia, type ReplyMedia } from '@/lib/remark-reply-media';
import { parseReplyVisual, publicMediaUrl, youtubeReference, type ReplyVisualSpec } from '@/lib/reply-visuals';

function NativeVisual({ spec }: { spec: ReplyVisualSpec }) {
  const max = spec.type === 'bars' ? Math.max(...spec.items.map(item => item.value)) || 1 : 1;
  return <figure className="reply-visual" aria-label={spec.title}>
    <figcaption className="reply-visual-title">{spec.title}</figcaption>
    {spec.type === 'flow' ? <ol className={`reply-flow ${spec.steps.length <= 4 ? 'reply-flow-short' : ''}`}>
      {spec.steps.map((step, index) => <li key={index}>
        <span className="reply-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><p className="reply-step-label">{step.label}</p>{step.detail && <p className="reply-step-detail">{step.detail}</p>}</div>
        {index < spec.steps.length - 1 && <span className="reply-flow-arrow" aria-hidden="true">↓</span>}
      </li>)}
    </ol> : <>
      <p className="reply-visual-note">{spec.basis === 'illustrative' ? 'Illustrative example · ' : spec.basis === 'user' ? 'Your figures · ' : 'Source figures · '}{spec.unit}</p>
      <ul className="reply-bars" aria-label={`${spec.title}, in ${spec.unit}`}>
        {spec.items.map((item, index) => <li key={index}>
          <div className="reply-bar-label"><span>{item.label}</span><span>{new Intl.NumberFormat('en', { maximumFractionDigits: 4 }).format(item.value)} <span className="text-dim">{spec.unit}</span></span></div>
          <div className="reply-bar-track" aria-hidden="true"><div style={{ width: `${item.value / max * 100}%` }} /></div>
        </li>)}
      </ul>
      {spec.source && <a className="reply-visual-note" href={spec.source} target="_blank" rel="noreferrer">Chart source ↗</a>}
    </>}
    {spec.caption && <p className="reply-visual-note">{spec.caption}</p>}
  </figure>;
}

function VisualBlock({ raw, pending, limited }: { raw: string; pending: boolean; limited: boolean }) {
  if (pending) return <p className="text-xs text-dim" role="status">Preparing visual…</p>;
  const spec = parseReplyVisual(raw);
  if (spec && !limited) return <NativeVisual spec={spec} />;
  return <details className="reply-visual text-xs text-muted"><summary className="cursor-pointer">{limited ? 'Additional visual details' : 'Visual unavailable · view details'}</summary><pre>{raw.slice(0, 6000)}</pre></details>;
}

function YoutubeCard({ url, label }: { url: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const video = youtubeReference(url);
  if (!video) return null;
  return <figure className="reply-media" aria-label={label}>
    <div className="reply-video-frame">
      {playing ? <iframe title={label} src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0${video.start ? `&start=${video.start}` : ''}`}
        referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : <button type="button" onClick={() => setPlaying(true)} className="reply-video-play" aria-label={`Play ${label}`}>
          {/* Fixed YouTube thumbnail host; no model-supplied query or referrer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!imageFailed && <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />}
          <span className="reply-play-icon" aria-hidden="true">▶</span>
          {imageFailed && <span className="reply-thumbnail-fallback">YouTube video</span>}
        </button>}
    </div>
    <figcaption className="reply-media-caption"><span className="reply-media-kind">YouTube{video.start ? ` · starts at ${Math.floor(video.start / 60)}:${String(video.start % 60).padStart(2, '0')}` : ''}</span>
      <a href={video.url} target="_blank" rel="noreferrer">{label} ↗</a>
      <span className="reply-media-help">{playing ? 'If playback is unavailable, open on YouTube.' : 'Play here or open on YouTube.'}</span>
    </figcaption>
  </figure>;
}

function ImageCard({ url, label }: { url: string; label: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const safe = publicMediaUrl(url);
  if (!safe) return null;
  const host = new URL(safe).hostname;
  return <figure className="reply-media" aria-label={label}>
    {loaded && !failed ? <a href={safe} target="_blank" rel="noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="reply-reference-image" src={safe} alt={label} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    </a> : <div className="reply-image-placeholder">
      <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8" cy="8" r="1.5" /><path d="m4 17 5-5 4 4 3-3 5 5" /></svg>
      <span>{failed ? 'This image could not be loaded.' : label}</span>
      {!failed && <button type="button" onClick={() => setLoaded(true)}>Load image from {host}</button>}
    </div>}
    <figcaption className="reply-media-caption"><a href={safe} target="_blank" rel="noreferrer">{label} ↗</a><span className="reply-media-help">Image hosted by {host}</span></figcaption>
  </figure>;
}

function MediaCard({ raw }: { raw: string }) {
  let media: ReplyMedia;
  try { media = JSON.parse(raw) as ReplyMedia; } catch { return null; }
  if (!media || typeof media.label !== 'string' || typeof media.url !== 'string') return null;
  return media.type === 'youtube' ? <YoutubeCard key={media.url} {...media} /> : media.type === 'image' ? <ImageCard key={media.url} {...media} /> : null;
}

export function ReplyContent({ text, pending = false }: { text: string; pending?: boolean }) {
  // Stable component identities preserve player/image state when the chat scrolls or rerenders.
  const components = useMemo<Components>(() => ({
        a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
        // Defense in depth: media only comes from our validated cards, never raw Markdown image tags.
        img: ({ alt }) => <span>{alt}</span>,
        div: ({ node, children }) => typeof node?.properties['data-reply-media'] === 'string'
          ? <MediaCard raw={node.properties['data-reply-media']} /> : <div>{children}</div>,
        pre: ({ node, children }) => {
          const code = node?.children.find(child => child.type === 'element' && child.tagName === 'code');
          if (code?.type === 'element' && Array.isArray(code.properties.className) && code.properties.className.includes('language-sauce-visual')) {
            const raw = code.children.map(child => child.type === 'text' ? child.value : '').join('');
            return <VisualBlock raw={raw} pending={pending} limited={!!code.properties['data-visual-limit']} />;
          }
          return <pre>{children}</pre>;
        },
      }), [pending]);
  return <div className="prose-chat reply-content">
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm, [remarkChatLayout, { splitLongParagraphs: !pending }], [remarkReplyMedia, { pending }]]}
      components={components}>{text}</ReactMarkdown>
  </div>;
}
