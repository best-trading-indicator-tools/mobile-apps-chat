'use client';
import { useEffect, useState } from 'react';
import { refreshAccount, useAccount } from '@/components/AccountState';

/** Signed-in players can take all their scores off the board. Shown to everyone signed in; it only ever removes your own. */
export function RemoveFromBoard() {
  const account = useAccount();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  useEffect(() => { void refreshAccount(); }, []);
  if (!account.user) return null;
  async function remove() {
    if (!window.confirm('Remove all your Growth IQ scores from the board?')) return;
    setState('busy');
    const response = await fetch('/api/growth-iq', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sauce-account': account.user!.id }, body: JSON.stringify({ action: 'remove' }) });
    setState(response.ok ? 'done' : 'error');
  }
  return <p className="mt-10 text-sm text-dim">
    {state === 'done' ? 'Your scores were removed. The board updates within a few minutes.' : <>Is this you? <button type="button" onClick={() => void remove()} disabled={state === 'busy'} className="underline underline-offset-4 hover:text-text">Remove my scores from the board</button>{state === 'error' && ' Could not remove them. Try again.'}</>}
  </p>;
}
