"use client";
import { useState } from 'react';
import type { CallVisual } from '@/lib/call-visual';

export function CallVisualCard({ visual, featured = false }: { visual: CallVisual; featured?: boolean }) {
  const [failedUrl, setFailedUrl] = useState('');
  const path = new URL(visual.url).pathname;
  return <figure aria-label={visual.title} className={`mx-auto w-full text-left ${featured ? 'flex min-h-0 max-h-[22rem] max-w-[480px] flex-1 flex-col' : 'mt-3 max-w-lg'}`}>
    <a href={path} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${visual.title}`}
      className={`block overflow-hidden rounded-lg text-center focus-visible:outline-offset-[-2px] ${featured ? 'min-h-0 flex-1' : ''}`}>
      {failedUrl === visual.url ? <span className="block p-3 text-sm text-muted">Image unavailable · Open original ↗</span> : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={path} alt={visual.caption || visual.title} onError={() => setFailedUrl(visual.url)}
          className={`mx-auto w-full object-contain ${featured ? 'h-full' : 'max-h-56'}`} />
      )}
    </a>
  </figure>;
}

// Attribution belongs to the mentor’s transcript line, outside the image.
export function CallVisualSource({ visual }: { visual: CallVisual }) {
  const time = visual.timestampSeconds;
  const credit = visual.credit + (time === undefined ? '' : ` · ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`);
  return <a href={visual.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Image source: ${credit}`} title={credit}
    className="ml-2 shrink-0 whitespace-nowrap text-xs font-normal text-muted underline decoration-line-strong underline-offset-2 hover:text-text">Source ↗</a>;
}
