'use client';

import Link from '@/components/Link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from './Avatar';
import { CallIcon } from './CallIcon';

export type VoiceClip = {
  slug: string; name: string; headline: string; avatar: string;
  audio: string; source: string; show: string; startsAt: string;
  seconds: number; peaks: number[];
};

// Starting one clip pauses whichever clip was playing elsewhere on the page.
let playingClip: HTMLAudioElement | null = null;

function useClipPlayer(src: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [position, setPosition] = useState({ time: 0, ratio: 0 });
  useEffect(() => { const clip = audio; return () => clip.current?.pause(); }, []);
  useEffect(() => {
    if (status !== 'playing') return;
    let frame = requestAnimationFrame(function tick() {
      const clip = audio.current;
      if (clip?.duration) setPosition({ time: clip.currentTime, ratio: Math.min(1, clip.currentTime / clip.duration) });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [status]);
  const toggle = () => {
    let clip = audio.current;
    if (!clip) {
      clip = audio.current = new Audio(src);
      clip.addEventListener('playing', () => setStatus('playing'));
      clip.addEventListener('waiting', () => setStatus('loading'));
      clip.addEventListener('pause', () => setStatus('paused'));
      clip.addEventListener('ended', () => { setStatus('idle'); setPosition({ time: 0, ratio: 0 }); });
    }
    if (!clip.paused) return clip.pause();
    if (playingClip && playingClip !== clip) playingClip.pause();
    playingClip = clip;
    setStatus('loading');
    clip.play().catch(() => setStatus('idle'));
  };
  return { status, position, toggle, active: status === 'playing' || status === 'loading' };
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function Waveform({ peaks, ratio, intro = false, className }: { peaks: number[]; ratio: number; intro?: boolean; className: string }) {
  const bars = (tone: string) => <div className={`flex h-full items-center gap-px sm:gap-[2px] ${intro ? 'voice-bars-in' : ''}`}>
    {peaks.map((peak, index) => <span key={index} className={`min-w-px flex-1 rounded-full ${tone}`} style={{ height: `${peak * 100}%`, ['--bar' as string]: index }} />)}
  </div>;
  return <div aria-hidden="true" className={`relative ${className}`}>
    {bars('bg-[#3f3f46]')}
    <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - ratio * 100}% 0 0)` }}>{bars('bg-zinc-100')}</div>
  </div>;
}

function PlayButton({ active, loading, size }: { active: boolean; loading: boolean; size: 'lg' | 'sm' }) {
  return <span className={`grid shrink-0 place-items-center rounded-full transition-colors ${size === 'lg' ? 'size-12' : 'size-8'} ${active ? 'bg-zinc-100 text-zinc-900' : size === 'lg' ? 'bg-zinc-100 text-zinc-900 group-hover:bg-white' : 'border border-[#34343b] bg-[#16161a] text-zinc-300 group-hover:border-zinc-500 group-hover:text-white'}`}>
    {loading ? <span className={`animate-spin rounded-full border-2 border-current border-t-transparent ${size === 'lg' ? 'size-4' : 'size-3'}`} /> : <CallIcon name={active ? 'pause' : 'play'} size={size === 'lg' ? 18 : 13} />}
  </span>;
}

/** The hero clip: the transcript lights up roughly in step with the recording. */
export function FeaturedVoiceClip({ clip, transcript }: { clip: VoiceClip; transcript: string }) {
  const { status, position, toggle, active } = useClipPlayer(clip.audio);
  const words = useMemo(() => {
    const list: { word: string; at: number }[] = [];
    for (let offset = 0; offset < transcript.length;) {
      const end = transcript.indexOf(' ', offset), word = transcript.slice(offset, end < 0 ? undefined : end);
      list.push({ word, at: offset / transcript.length });
      offset += word.length + 1;
    }
    return list;
  }, [transcript]);
  const started = status !== 'idle';
  return <div>
    <div className="flex items-center gap-4">
      <span className="relative grid size-16 shrink-0 place-items-center">
        <span aria-hidden="true" className={`absolute -inset-2 rounded-full border transition-colors duration-500 ${active ? 'border-[#3a3a42]' : 'border-[#1d1d22]'}`} />
        <span aria-hidden="true" className={`absolute -inset-4 rounded-full border transition-colors duration-700 ${active ? 'border-[#26262c]' : 'border-[#141418]'}`} />
        <Avatar src={clip.avatar} name={clip.name} size={64} eager />
      </span>
      <div className="ml-3 min-w-0">
        <h2 className="text-lg font-medium tracking-tight">{clip.name}</h2>
        <p className="mt-0.5 truncate text-sm text-zinc-500">{clip.headline}</p>
      </div>
    </div>
    <p className="mt-9 font-serif text-[19px] leading-[1.42] tracking-[-0.005em] sm:text-[23px]" aria-label={transcript}>
      <span aria-hidden="true">“{words.map(({ word, at }, index) => <span key={index} className={`transition-colors duration-200 ${!started ? 'text-zinc-300' : position.ratio >= at ? 'text-white' : 'text-zinc-600'}`}>{word}{index < words.length - 1 ? ' ' : ''}</span>)}”</span>
    </p>
    <button type="button" onClick={toggle} aria-label={`${active ? 'Pause' : 'Play'} the original voice reference for ${clip.name}`} className="group mt-8 flex w-full items-center gap-4 rounded-full border border-[#26262c] bg-[#0b0b0e] p-2 pr-5 text-left transition-colors hover:border-[#3a3a42] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-300">
      <PlayButton active={active} loading={status === 'loading'} size="lg" />
      <Waveform peaks={clip.peaks} ratio={position.ratio} intro className="h-9 flex-1" />
      <span className="w-10 shrink-0 text-right text-xs tabular-nums text-zinc-400 sm:w-14">{started ? clock(position.time) : clock(clip.seconds)}</span>
    </button>
  </div>;
}

function VoiceTile({ clip, hidden }: { clip: VoiceClip; hidden: boolean }) {
  const { status, position, toggle, active } = useClipPlayer(clip.audio);
  return <li className={`flex flex-col rounded-2xl border bg-[#0f0f12] transition-colors ${hidden ? 'hidden' : ''} ${active ? 'border-zinc-500' : 'border-[#1f1f24] hover:border-[#34343b]'}`}>
    <button type="button" onClick={toggle} aria-label={`${active ? 'Pause' : 'Play'} the original voice reference for ${clip.name}`} className="group flex flex-1 flex-col rounded-t-2xl p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-300">
      <span className="flex w-full items-start justify-between gap-3">
        <Avatar src={clip.avatar} name={clip.name} size={44} />
        <PlayButton active={active} loading={status === 'loading'} size="sm" />
      </span>
      <span className="mt-4 block text-sm font-medium text-zinc-100">{clip.name}</span>
      <span className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-zinc-500">{clip.headline}</span>
      <span className="mt-4 flex w-full items-center gap-3">
        <Waveform peaks={clip.peaks} ratio={position.ratio} className="h-6 flex-1" />
        <span className="text-[11px] tabular-nums text-zinc-500">{status === 'idle' ? clock(clip.seconds) : clock(position.time)}</span>
      </span>
    </button>
    <span className="flex items-center justify-between gap-3 border-t border-[#1a1a1f] px-4 py-2.5 text-[11px] text-zinc-500">
      <a href={clip.source} target="_blank" rel="noreferrer" title={`Original source: ${clip.show}, from ${clip.startsAt}`} className="min-w-0 truncate hover:text-white">{clip.show} ↗</a>
      <Link href={`/chat/${clip.slug}`} className="shrink-0 text-zinc-400 hover:text-white">Chat</Link>
    </span>
  </li>;
}

export function VoiceWall({ clips, initial }: { clips: VoiceClip[]; initial: number }) {
  const [expanded, setExpanded] = useState(false);
  return <>
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {clips.map((clip, index) => <VoiceTile key={clip.slug} clip={clip} hidden={!expanded && index >= initial} />)}
    </ul>
    {clips.length > initial && <div className="mt-8 flex justify-center">
      <button type="button" onClick={() => setExpanded(open => !open)} aria-expanded={expanded} className="h-10 rounded-full border border-[#2c2c33] bg-[#0f0f12] px-5 text-sm text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white">
        {expanded ? 'Show fewer voices' : `Show all ${clips.length} voices`}
      </button>
    </div>}
  </>;
}
