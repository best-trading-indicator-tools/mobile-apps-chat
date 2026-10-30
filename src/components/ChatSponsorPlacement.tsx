'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { HistoryMessage } from '@/lib/chat-history';
import { claimSponsor, completedSponsorRounds, FIRST_SPONSOR_ROUND, HOUSE_SPONSOR_ID, readSponsorLedger, recordSponsorProgress, SPONSOR_STORAGE_KEY } from '@/lib/sponsor-placement';
import { SponsorCard } from './SponsorCard';
import { countUsage } from '@/lib/usage';
import type { SponsorAd } from '@/lib/sponsors/types';

async function offerPlacement(key: string, baseline: number, completed: number, cancelled: () => boolean): Promise<SponsorAd | 'house' | null> {
  // Web Locks serialize claims across tabs. No storage/locking means no ad, not an uncapped ad.
  if (!navigator.locks) return null;
  try {
    return await navigator.locks.request(SPONSOR_STORAGE_KEY, async () => {
      if (cancelled()) return null;
      const ledger = readSponsorLedger(localStorage.getItem(SPONSOR_STORAGE_KEY));
      if (!ledger) return null;
      const now = Date.now();
      const added = recordSponsorProgress(ledger, key, baseline, completed, now);
      let ad: SponsorAd | 'house' | null = null;
      if (added > 0 && ledger.rounds >= FIRST_SPONSOR_ROUND && document.visibilityState === 'visible') {
        const response = await fetch('/api/sponsorship/placements', { signal: AbortSignal.timeout(10_000) }).catch(() => null);
        const data = response?.ok ? await response.json().catch(() => null) : null;
        const ads: SponsorAd[] = Array.isArray(data?.ads) ? data.ads : [];
        if (!cancelled() && document.visibilityState === 'visible') {
          // Rotate the starting candidate; frequency rules still apply per advertiser.
          const start = Math.floor(Math.random() * ads.length);
          const ordered = [...ads.slice(start), ...ads.slice(0, start)];
          ad = ordered.find(item => claimSponsor(ledger, item.id, Date.now())) || (claimSponsor(ledger, HOUSE_SPONSOR_ID, Date.now()) ? 'house' : null);
        }
      }
      localStorage.setItem(SPONSOR_STORAGE_KEY, JSON.stringify(ledger));
      return ad;
    });
  } catch { return null; }
}

export function ChatSponsorPlacement({ conversationId, messages, streaming }: { conversationId: string; messages: HistoryMessage[]; streaming: boolean }) {
  const completed = completedSponsorRounds(messages);
  const baseline = useRef(completed);
  const [placementLength, setPlacementLength] = useState<number | null>(null);
  const [ad, setAd] = useState<SponsorAd | undefined>(undefined);
  useEffect(() => {
    if (streaming || completed <= baseline.current) return;
    let cancelled = false;
    void offerPlacement(`chat:${conversationId}`, baseline.current, completed, () => cancelled).then(placement => {
      if (placement && !cancelled) {
        setAd(placement === 'house' ? undefined : placement); setPlacementLength(messages.length);
        countUsage({ name: 'Sponsor Shown', props: { brand: placement === 'house' ? 'house' : placement.brand } });
      }
    });
    return () => { cancelled = true; };
  }, [completed, conversationId, messages.length, streaming]);
  // It leaves when a new round starts; it never follows streaming answers down the page.
  if (streaming || placementLength !== messages.length) return null;
  // Counts link opens only; the dismiss button is not a click-through.
  const countClick = (event: MouseEvent) => {
    if ((event.target as Element).closest('a')) countUsage({ name: 'Sponsor Click', props: { brand: ad?.brand ?? 'house' } });
  };
  return <div className="mt-7" onClickCapture={countClick} onAuxClick={countClick}><SponsorCard ad={ad} onDismiss={() => setPlacementLength(null)} /></div>;
}
