'use client';

import NextLink from 'next/link';
import { useState, type ComponentProps } from 'react';

type Props = ComponentProps<typeof NextLink>;

/**
 * The site's only link component: next/link that prefetches on hover, focus or touch
 * instead of when the link scrolls into view.
 *
 * Viewport prefetching fetched every visible link's route twice (route tree + segment),
 * about 120 CDN requests per homepage view, and pushed the Vercel project past its
 * Flat Rate CDN tier in December 2026 (1.3M requests and 1.15M ISR reads a month).
 * Hover intent still makes clicks instant. `prefetch={false}` keeps prefetching off entirely.
 */
export default function Link({ prefetch, onMouseEnter, onFocus, onTouchStart, ...props }: Props) {
  const [active, setActive] = useState(false);
  if (prefetch === false) return <NextLink {...props} prefetch={false} onMouseEnter={onMouseEnter} onFocus={onFocus} onTouchStart={onTouchStart} />;
  return (
    <NextLink
      {...props}
      prefetch={active ? (prefetch ?? null) : false}
      onMouseEnter={event => { setActive(true); onMouseEnter?.(event); }}
      onFocus={event => { setActive(true); onFocus?.(event); }}
      onTouchStart={event => { setActive(true); onTouchStart?.(event); }}
    />
  );
}
