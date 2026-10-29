'use client';
import { useRef, useState } from 'react';

/** Store HLS previews can expose separate picture and sound tracks. */
export function VideoPlayer({ src, audioSrc, label, className }: { src: string; audioSrc?: string; label: string; className?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playbackError, setPlaybackError] = useState(false);
  return <>
    {audioSrc && <audio ref={audio} src={audioSrc} preload="auto" />}
    <video src={src} controls playsInline preload="metadata" aria-label={label} className={className}
      onPlay={e => { if (audio.current) { audio.current.currentTime = e.currentTarget.currentTime; void audio.current.play().catch(() => setPlaybackError(true)); } }}
      onPause={() => audio.current?.pause()} onEnded={() => audio.current?.pause()}
      onSeeked={e => { if (audio.current) audio.current.currentTime = e.currentTarget.currentTime; }}
      onVolumeChange={e => { if (audio.current) { audio.current.volume = e.currentTarget.volume; audio.current.muted = e.currentTarget.muted; } }}
      onRateChange={e => { if (audio.current) audio.current.playbackRate = e.currentTarget.playbackRate; }} />
    {playbackError && <p className="text-xs text-muted">Audio playback could not start. The audio track is still included for analysis.</p>}
  </>;
}
