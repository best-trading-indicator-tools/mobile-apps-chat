'use client';
import { useEffect, useRef, type ReactNode } from 'react';
/** A website impression requires half the card visible continuously for one second. */
export function TrackedSponsor({ token, children }: { token?: string; children: ReactNode }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!token || !element.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false, sent = false, pending = false;
    function stop() { clearTimeout(timer); }
    function check() {
      stop();
      if (!visible || document.visibilityState !== 'visible' || sent || pending) return;
      timer = setTimeout(() => {
        pending = true;
        void fetch('/api/advertisers/impression',{ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }), keepalive: true }).then(r => { sent = r.ok; }).catch(() => {}).finally(() => { pending = false; });
      },1000);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= .5; check(); },{ threshold: [.5] });
    observer.observe(element.current);
    document.addEventListener('visibilitychange',check);
    return () => { stop(); observer.disconnect(); document.removeEventListener('visibilitychange',check); };
  },[token]);
  return <div ref={element}>{children}</div>;
}
