'use client';

import { useId, useMemo, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { referredMentor } from '@/lib/mentor-mentions';
import type { Founder } from '@/lib/founders';
import { remarkChatLayout } from '@/lib/chat-markdown';
import { remarkReplyMedia, type ReplyMedia } from '@/lib/remark-reply-media';
import { parseReplyVisual, publicMediaUrl, youtubeReference, xPostReference, type ReplyVisualSpec } from '@/lib/reply-visuals';
import { prettyReplyJson } from '@/lib/reply-json';
import { XPostCard } from './XPostCard';

function StepIcon({ name }: { name?: string }) {
  const paths: Record<string, React.ReactNode> = {
    target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></>,
    browser: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01M7 13h5M7 16h9" /></>,
    cursor: <path d="m5 3 14 9-7 1-3 7-4-17ZM14 16l4 4" />,
    message: <><path d="M7 19 3 21V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7Z" /><path d="M7 8h10M7 12h7" /></>,
    spark: <path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z" />,
    flag: <path d="M5 21V3h14l-3 4 3 4H5" />,
  };
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name || ''] || <><rect x="4" y="4" width="16" height="16" rx="5" /><path d="M8 12h8m-3-3 3 3-3 3" /></>}</svg>;
}

function NativeVisual({ spec }: { spec: ReplyVisualSpec }) {
  const max = spec.type === 'bars' ? Math.max(...spec.items.map(item => item.value)) || 1 : 1;
  return <figure className="reply-visual" aria-label={spec.title}>
    <div className="reply-visual-eyebrow"><span>{spec.type === 'flow' ? 'The path forward' : 'By the numbers'}</span><span>{spec.type === 'flow' ? `${spec.steps.length} steps` : spec.unit}</span></div>
    <figcaption className="reply-visual-title">{spec.title}</figcaption>
    {spec.type === 'flow' ? <ol className="reply-flow">
      {spec.steps.map((step, index) => <li key={index} className={`reply-step ${index === spec.steps.length - 1 ? 'reply-step-final' : ''}`}>
        <div className="reply-step-heading"><span className="reply-step-icon"><StepIcon name={step.icon} /></span><span className="reply-step-number">{String(index + 1).padStart(2, '0')}</span></div>
        <p className="reply-step-label">{step.label}</p>{step.detail && <p className="reply-step-detail">{step.detail}</p>}
        {index < spec.steps.length - 1 && <span className="reply-flow-connector" aria-hidden="true"><svg viewBox="0 0 28 12"><path d="M0 6h26m-5-4 5 4-5 4" /></svg></span>}
      </li>)}
    </ol> : <>
      <p className="reply-chart-basis">{spec.basis === 'illustrative' ? 'Illustrative example' : spec.basis === 'user' ? 'Your figures' : 'Source figures'}</p>
      <ul className="reply-bars" aria-label={`${spec.title}, in ${spec.unit}`}>
        {spec.items.map((item, index) => <li key={index}>
          <div className="reply-bar-label"><span>{item.label}</span><span>{new Intl.NumberFormat('en', { maximumFractionDigits: 4 }).format(item.value)}</span></div>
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
  return <details className="reply-visual text-xs text-muted"><summary className="cursor-pointer">{limited ? 'Additional visual details' : 'Visual unavailable · view details'}</summary><pre className="reply-json">{prettyReplyJson(raw) ?? raw.slice(0, 6000)}</pre></details>;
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
  const [failed, setFailed] = useState(false);
  const safe = publicMediaUrl(url);
  if (!safe) return null;
  return <figure className="reply-media" aria-label={label}>
    {!failed ? <a href={safe} target="_blank" rel="noreferrer" className="reply-image-link">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="reply-reference-image" src={safe} alt={label} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    </a> : <p className="reply-image-error" role="status">The source couldn’t deliver this image. <a href={safe} target="_blank" rel="noreferrer">Open original ↗</a></p>}
  </figure>;
}

function MediaCard({ raw, replyId }: { raw: string; replyId: string }) {
  let media: ReplyMedia;
  try { media = JSON.parse(raw) as ReplyMedia; } catch { return null; }
  if (!media || typeof media.label !== 'string' || typeof media.url !== 'string') return null;
  return media.type === 'youtube' ? <YoutubeCard key={media.url} {...media} /> : media.type === 'image' ? <ImageCard key={media.url} {...media} /> : media.type === 'x-post' ? <XPostCard key={media.url} {...media} anchorId={`${replyId}-post-${xPostReference(media.url)?.id}`} /> : null;
}

export function ReplyContent({ text, pending = false, roster, onMentorClick }: {
  text: string; pending?: boolean; roster: Founder[]; onMentorClick: (mentor: Founder) => void;
}) {
  const replyId = useId();
  // Stable component identities preserve player/image state when the chat scrolls or rerenders.
  const components = useMemo<Components>(() => ({
        a: ({ href, children }) => {
          const post = xPostReference(href);
          if (post) return pending ? <span>{children}</span> : <a href={`#${replyId}-post-${post.id}`}>{children}</a>;
          const mentor = referredMentor(href, roster);
          if (!mentor) return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
          return <button type="button" className="mentor-referral" aria-haspopup="dialog" title={`Invite ${mentor.name} to this chat`}
            onClick={() => onMentorClick(mentor)}>{children}</button>;
        },
        // Defense in depth: media only comes from our validated cards, never raw Markdown image tags.
        img: ({ alt }) => <span>{alt}</span>,
        div: ({ node, children }) => typeof node?.properties['data-reply-media'] === 'string'
          ? <MediaCard raw={node.properties['data-reply-media']} replyId={replyId} /> : <div>{children}</div>,
        pre: ({ node, children }) => {
          const code = node?.children.find(child => child.type === 'element' && child.tagName === 'code');
          if (code?.type === 'element' && Array.isArray(code.properties.className) && code.properties.className.includes('language-sauce-visual')) {
            const raw = code.children.map(child => child.type === 'text' ? child.value : '').join('');
            return <VisualBlock raw={raw} pending={pending} limited={!!code.properties['data-visual-limit']} />;
          }
          return <pre className={code?.type === 'element' && code.properties['data-reply-json'] ? 'reply-json' : undefined}>{children}</pre>;
        },
      }), [pending, roster, onMentorClick, replyId]);
  return <div className="prose-chat reply-content">
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm, [remarkChatLayout, { splitLongParagraphs: !pending }], [remarkReplyMedia, { pending }]]}
      components={components}>{text}</ReactMarkdown>
  </div>;
}
