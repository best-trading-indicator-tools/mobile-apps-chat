'use client';

import { ImageZoom } from './ChatImageViewer';
import { useEffect, useRef, useState } from 'react';
import { xPostReference } from '@/lib/reply-visuals';
import type { SourcePost, SourcePostMedia } from '@/lib/source-post';

function PostMedia({ media }: { media: SourcePostMedia[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const item = media[index];
  if (!item) return null;
  return <div className="reply-post-media">
    {failed ? <p className="reply-post-status" role="status">This attachment couldn’t load.</p>
      : item.type === 'video' ? <video key={item.url} src={item.url} controls playsInline preload="none" poster={item.poster}
        width={item.width} height={item.height} aria-label={item.alt} onError={() => setFailed(true)}>
        Your browser couldn’t play this video.
      </video> : <ImageZoom src={item.url} label={item.alt} className="block w-full">
        {/* Public source-host images, not downloaded or rehosted. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={item.url} src={item.url} alt={item.alt} width={item.width} height={item.height} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      </ImageZoom>}
    {media.length > 1 && <div className="reply-post-gallery" aria-label="Post attachments">
      <button type="button" disabled={index === 0} onClick={() => { setIndex(index - 1); setFailed(false); }} aria-label="Previous attachment">←</button>
      <span aria-live="polite">{index + 1} of {media.length}</span>
      <button type="button" disabled={index === media.length - 1} onClick={() => { setIndex(index + 1); setFailed(false); }} aria-label="Next attachment">→</button>
    </div>}
  </div>;
}

export function XPostCard({ url, label, anchorId }: { url: string; label: string; anchorId?: string }) {
  const reference = xPostReference(url);
  const id = reference?.id;
  const cardRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ id: string; post?: SourcePost; failed?: boolean }>();
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '300px' });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!id || (!visible && typeof IntersectionObserver !== 'undefined')) return;
    const controller = new AbortController();
    fetch(`/api/source-post/${id}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Post unavailable');
        const { post } = await response.json() as { post: SourcePost };
        if (post?.id !== id) throw new Error('Post mismatch');
        if (!controller.signal.aborted) setResult({ id, post });
      }).catch(() => { if (!controller.signal.aborted) setResult({ id, failed: true }); });
    return () => controller.abort();
  }, [visible, id, attempt]);
  if (!reference) return null;
  const current = result?.id === id ? result : undefined;
  const post = current?.post;
  return <figure ref={cardRef} id={anchorId} className="reply-media reply-post" aria-label={label}>
    <figcaption className="reply-media-caption">
      <span className="reply-media-kind">X · Source post</span>
      <span className="reply-post-title">{label}</span>
    </figcaption>
    <div className="reply-post-body">
      {!current && <p className="reply-post-status" role="status">Loading source post…</p>}
      {current?.failed && <div className="reply-post-status" role="status">
        <p>This post couldn’t load here. It may be unavailable or temporarily blocked.</p>
        <button type="button" className="reply-post-toggle" onClick={() => { setResult(undefined); setAttempt(attempt + 1); }}>Try again</button>
      </div>}
      {post && <>
        <header className="reply-post-author">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {post.author.avatar && <img src={post.author.avatar} alt="" width="36" height="36" referrerPolicy="no-referrer" />}
          <div><strong>{post.author.name}</strong><span>@{post.author.handle}</span></div>
          <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
        </header>
        <p className="reply-post-text">{post.text}</p>
        {post.truncated && <p className="reply-post-status">X returned only a preview of this long post.</p>}
        <PostMedia media={post.media} />
      </>}
    </div>
  </figure>;
}
