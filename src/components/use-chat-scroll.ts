'use client';

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type UIEvent, type WheelEvent, type TouchEvent } from 'react';

/** New tokens may follow the bottom, but must never override a reader's scroll intent. */
export function useChatScroll(messages: readonly unknown[], error: string | null, streaming: boolean) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const followingRef = useRef(true);
  const previousTop = useRef(0);
  const downwardIntent = useRef(false);
  const touchY = useRef<number | null>(null);
  const [following, setFollowing] = useState(true);

  const pause = useCallback(() => {
    followingRef.current = false;
    downwardIntent.current = false;
    setFollowing(false);
  }, []);

  const jumpToLatest = useCallback(() => {
    followingRef.current = true;
    downwardIntent.current = false;
    setFollowing(true);
    const el = scrollRef.current;
    if (el) { el.scrollTop = el.scrollHeight; previousTop.current = el.scrollTop; }
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && followingRef.current) {
      el.scrollTop = el.scrollHeight;
      previousTop.current = el.scrollTop;
    }
  }, [messages, error, streaming]);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    // Also catches keyboard and scrollbar movement, even one pixel above the bottom.
    if (el.scrollTop < previousTop.current - 0.5) pause();
    previousTop.current = el.scrollTop;
    // Content growth / browser anchoring alone cannot turn auto-follow back on.
    if (downwardIntent.current && el.scrollHeight - el.clientHeight - el.scrollTop <= 2) jumpToLatest();
  };
  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (event.deltaY < 0) pause();
    else if (event.deltaY > 0) downwardIntent.current = true;
  };
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => { touchY.current = event.touches[0]?.clientY ?? null; };
  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const y = event.touches[0]?.clientY;
    if (y === undefined || touchY.current === null) return;
    if (y > touchY.current) pause();
    else if (y < touchY.current) downwardIntent.current = true;
    touchY.current = y;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input, textarea, select, button, [contenteditable="true"]')) return;
    if (['ArrowUp', 'PageUp', 'Home'].includes(event.key) || event.key === ' ' && event.shiftKey) pause();
    else if (['ArrowDown', 'PageDown', 'End', ' '].includes(event.key)) downwardIntent.current = true;
  };

  return { scrollRef, following, jumpToLatest, scrollEvents: { onScroll, onWheel, onTouchStart, onTouchMove, onKeyDown, onPointerDown: pause } };
}
