'use client';

import { useEffect, useRef, useState } from 'react';
import { youtubeReference, type YoutubeReference } from '@/lib/reply-visuals';
import { loadYoutubePlayer, type YoutubePlayer } from '@/lib/youtube-player';

export function YoutubeCard({ url, label }: { url: string; label: string }) {
  const video = youtubeReference(url);
  return video ? <YoutubeVideo key={video.url} video={video} label={label} /> : null;
}

function YoutubeVideo({ video, label }: { video: YoutubeReference; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!attempt || !host.current) return;
    const container = host.current;
    let cancelled = false;
    let player: YoutubePlayer | undefined;
    const dispose = () => { player?.destroy(); player = undefined; container.replaceChildren(); };
    const fail = () => {
      if (cancelled) return;
      cancelled = true;
      clearTimeout(timeout);
      dispose();
      setStatus('error');
    };
    // iframe.onload only confirms its document loaded, not that YouTube can play it.
    const timeout = setTimeout(fail, 20000);
    void loadYoutubePlayer().then(api => {
      if (cancelled) return;
      const frame = document.createElement('iframe');
      const params = new URLSearchParams({ enablejsapi: '1', origin: window.location.origin,
        autoplay: '1', controls: '1', playsinline: '1', rel: '0' });
      if (video.start) params.set('start', String(video.start));
      frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?${params}`;
      frame.title = label;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      container.append(frame);
      player = new api.Player(frame, { events: {
        onReady: ({ target }) => {
          if (cancelled) return;
          clearTimeout(timeout);
          setStatus('ready');
          target.playVideo();
        },
        onAutoplayBlocked: () => {
          if (cancelled) return;
          clearTimeout(timeout);
          // Keep YouTube's own play button usable when the browser requires another tap.
          setStatus('ready');
        },
        onError: fail,
      } });
    }).catch(fail);
    return () => { cancelled = true; clearTimeout(timeout); dispose(); };
  }, [attempt, video.id, video.start, label]);

  const play = () => { setStatus('loading'); setAttempt(value => value + 1); };
  return <figure className="reply-media" aria-label={label}>
    <div className="reply-video-frame">
      <div ref={host} className="reply-youtube-host" aria-hidden={status !== 'ready'} style={{ visibility: status === 'ready' ? 'visible' : 'hidden' }} />
      {status === 'idle' && <button type="button" onClick={play} className="reply-video-play" aria-label={`Play ${label}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {!imageFailed && <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />}
        <span className="reply-play-icon" aria-hidden="true">▶</span>
        {imageFailed && <span className="reply-thumbnail-fallback">YouTube video</span>}
      </button>}
      {status === 'loading' && <div className="reply-video-status" role="status"><span>Loading video…</span></div>}
      {status === 'error' && <div className="reply-video-status">
        <span role="status">This video couldn’t load here.</span>
        <div className="reply-video-recovery"><button type="button" onClick={play}>Try again</button><a href={video.url} target="_blank" rel="noreferrer">Open on YouTube ↗</a></div>
      </div>}
    </div>
  </figure>;
}
