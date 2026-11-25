'use client';

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type UIEvent, type WheelEvent, type TouchEvent } from 'react';

/** Hold new rounds at their first answer, until the reader chooses where to scroll. */
export function useChatScroll(messages: readonly unknown[], error: string | null, streaming: boolean, linkedReply: string | null = null) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const replySpaceRef = useRef<HTMLDivElement>(null);
  const roundRef = useRef<{ index: number; locked: boolean } | null>(null);
  const followingRef = useRef(true);
  const previousTop = useRef(0);
  const downwardIntent = useRef(false);
  const touchY = useRef<number | null>(null);
  const [following, setFollowing] = useState(true);

  const pause = useCallback(() => {
    if (roundRef.current) roundRef.current.locked = false;
    followingRef.current = false;
    downwardIntent.current = false;
    setFollowing(false);
  }, []);

  const beginReply = useCallback((index: number) => {
    roundRef.current = { index, locked: true };
    followingRef.current = false;
    downwardIntent.current = false;
    setFollowing(false);
  }, []);

  const jumpToLatest = useCallback(() => {
    roundRef.current = null;
    if (replySpaceRef.current) replySpaceRef.current.style.height = '0px';
    followingRef.current = true;
    downwardIntent.current = false;
    setFollowing(true);
    const el = scrollRef.current;
    if (el) { el.scrollTop = el.scrollHeight; previousTop.current = el.scrollTop; }
  }, []);

  const position = useCallback(() => {
    const el = scrollRef.current;
    const content = contentRef.current;
    const space = replySpaceRef.current;
    if (!el || !content || !space) return;
    const round = roundRef.current;
    const anchor = round && content.querySelector<HTMLElement>(`[data-chat-message="${round.index}"]`);
    if (round && anchor) {
      const top = anchor.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 24;
      const end = space.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop + parseFloat(getComputedStyle(content).paddingBottom || '0');
      // Give a short/empty round room to sit at the top. The space shrinks as replies grow,
      // but remains after completion so a short final answer cannot snap back down.
      const height = Math.max(0, Math.ceil(top + el.clientHeight - end));
      if (space.style.height !== `${height}px`) space.style.height = `${height}px`;
      if (round.locked) el.scrollTop = Math.max(0, top);
    } else {
      if (round) roundRef.current = null; // Preparation failed and the unsent turn was restored.
      space.style.height = '0px';
      if (followingRef.current) el.scrollTop = content.querySelector('[data-chat-message]') ? el.scrollHeight : 0;
    }
    previousTop.current = el.scrollTop;
  }, []);

  useLayoutEffect(position, [position, messages, error, streaming]);
  useLayoutEffect(() => {
    if (linkedReply === null || !/^(0|[1-9]\d*)$/.test(linkedReply)) return;
    const target = contentRef.current?.querySelector<HTMLElement>(`[data-chat-message="${linkedReply}"][data-chat-role="assistant"]`);
    if (!target) return;
    beginReply(Number(linkedReply));
    position();
    target.focus({ preventScroll: true });
  }, [linkedReply, beginReply, position]);
  useLayoutEffect(() => {
    // Positioning changes the reply spacer inside the observed content.
    // Apply that layout change after the browser finishes delivering resize events.
    let frame: number | null = null;
    const observer = new ResizeObserver(() => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        position();
      });
    });
    if (scrollRef.current) observer.observe(scrollRef.current);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [position]);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    // Also catches keyboard and scrollbar movement. Programmatic positioning updates previousTop.
    if (el.scrollTop < previousTop.current - 0.5 || roundRef.current?.locked && Math.abs(el.scrollTop - previousTop.current) > 0.5) pause();
    previousTop.current = el.scrollTop;
    // Content growth alone cannot turn auto-follow back on.
    if (downwardIntent.current && el.scrollHeight - el.clientHeight - el.scrollTop <= 2) jumpToLatest();
  };
  // Pushing further down while already following at the end moves nothing; pausing there
  // would flash "Jump to latest" on every wheel/touch tick at the bottom of the conversation.
  const holdsLatest = (down: boolean) => {
    const el = scrollRef.current;
    return down && followingRef.current && !!el && el.scrollHeight - el.clientHeight - el.scrollTop <= 2;
  };
  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (event.deltaY === 0 || holdsLatest(event.deltaY > 0)) return;
    pause();
    downwardIntent.current = event.deltaY > 0;
  };
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => { touchY.current = event.touches[0]?.clientY ?? null; };
  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const y = event.touches[0]?.clientY;
    if (y === undefined || touchY.current === null || y === touchY.current) return;
    if (holdsLatest(y < touchY.current)) { touchY.current = y; return; }
    pause();
    downwardIntent.current = y < touchY.current;
    touchY.current = y;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input, textarea, select, button, [contenteditable="true"]')) return;
    if (['ArrowUp', 'PageUp', 'Home', 'ArrowDown', 'PageDown', 'End', ' '].includes(event.key)) {
      const down = ['ArrowDown', 'PageDown', 'End'].includes(event.key) || event.key === ' ' && !event.shiftKey;
      if (holdsLatest(down)) return;
      pause();
      downwardIntent.current = down;
    }
  };

  return { scrollRef, contentRef, replySpaceRef, following, beginReply, jumpToLatest,
    scrollEvents: { onScroll, onWheel, onTouchStart, onTouchMove, onKeyDown, onPointerDown: pause } };
}
