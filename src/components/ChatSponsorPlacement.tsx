'use client';

import { useEffect, useRef, useState } from 'react';
import type { HistoryMessage } from '@/lib/chat-history';
import { claimSponsor, completedSponsorRounds, HOUSE_SPONSOR_ID, readSponsorLedger, recordSponsorProgress, SPONSOR_STORAGE_KEY } from '@/lib/sponsor-placement';
import { SponsorCard } from './SponsorCard';

async function offerPlacement(key: string, baseline: number, completed: number, cancelled: () => boolean): Promise<boolean> {
  // Web Locks serialize claims across tabs. No storage/locking means no ad, not an uncapped ad.
  if (!navigator.locks) return false;
  try {
    return await navigator.locks.request(SPONSOR_STORAGE_KEY, () => {
      if (cancelled()) return false;
      const ledger = readSponsorLedger(localStorage.getItem(SPONSOR_STORAGE_KEY));
      if (!ledger) return false;
      const now = Date.now();
      const added = recordSponsorProgress(ledger, key, baseline, completed, now);
      const show = added > 0 && document.visibilityState === 'visible' && claimSponsor(ledger, HOUSE_SPONSOR_ID, now);
      localStorage.setItem(SPONSOR_STORAGE_KEY, JSON.stringify(ledger));
      return show;
    });
  } catch { return false; }
}

export function ChatSponsorPlacement({ conversationId, messages, streaming }: { conversationId: string; messages: HistoryMessage[]; streaming: boolean }) {
  const completed = completedSponsorRounds(messages);
  const baseline = useRef(completed);
  const [placementLength, setPlacementLength] = useState<number | null>(null);
  useEffect(() => {
    if (streaming || completed <= baseline.current) return;
    let cancelled = false;
    void offerPlacement(`chat:${conversationId}`, baseline.current, completed, () => cancelled).then(show => {
      if (show && !cancelled) setPlacementLength(messages.length);
    });
    return () => { cancelled = true; };
  }, [completed, conversationId, messages.length, streaming]);
  // It leaves when a new round starts; it never follows streaming answers down the page.
  if (streaming || placementLength !== messages.length) return null;
  return <div className="mt-7"><SponsorCard onDismiss={() => setPlacementLength(null)} /></div>;
}
