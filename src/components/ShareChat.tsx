'use client';

import { useEffect, useRef, useState } from 'react';
import type { HistoryMessage } from '@/lib/chat-history';
import { chatSnapshot, completedReply, SHARE_ID, type ChatSnapshot } from '@/lib/shared-chat';

type LinkState = { key: string; id?: string };
function readLink(storageKey: string): LinkState | null {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  const value = JSON.parse(raw) as LinkState;
  if (!/^[a-f0-9]{64}$/.test(value.key) || (value.id && !SHARE_ID.test(value.id))) throw new Error('This browser could not read the saved link.');
  return value;
}
const shareUrl = (id: string) => new URL('/share#' + id, location.origin).href;

function ShareDialog({ snapshot, storageKey, onClose }: { snapshot: ChatSnapshot; storageKey: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), field = useRef<HTMLInputElement>(null);
  const [id, setId] = useState(''), [busy, setBusy] = useState(false), [notice, setNotice] = useState(''), [copied, setCopied] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const refresh = () => {
      try { setId(readLink(storageKey)?.id || ''); }
      catch { setNotice('Allow browser storage to create and manage a link.'); }
    };
    refresh();
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('storage', refresh); element?.close(); };
  }, [storageKey]);

  async function copy(link: string) {
    try { await navigator.clipboard.writeText(link); setCopied(true); setNotice('Link copied.'); }
    catch { setNotice('Select the URL and copy it to share.'); field.current?.select(); }
  }

  async function change(remove: boolean) {
    setBusy(true); setNotice(''); setCopied(false);
    async function save() {
      let previous = readLink(storageKey);
      if (remove && !previous) { setId(''); return; }
      if (!remove && previous?.id) { setId(previous.id); await copy(shareUrl(previous.id)); return; }
      if (!previous) {
        const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
        previous = { key };
        // Persist the management key before publishing, including when a response is lost.
        localStorage.setItem(storageKey, JSON.stringify(previous));
      }
      const response = await fetch('/api/shared-chats', {
        method: remove ? 'DELETE' : 'POST', headers: { Authorization: 'Bearer ' + previous.key, 'Content-Type': 'application/json' },
        body: remove ? undefined : JSON.stringify(snapshot), signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (response.status === 410) { localStorage.removeItem(storageKey); setId(''); }
      if (!response.ok) throw new Error(data.error || 'Could not change the link. Try again.');
      if (remove) { localStorage.removeItem(storageKey); setId(''); setNotice('Link removed.'); }
      else {
        if (!SHARE_ID.test(data.id)) throw new Error('Could not read the link. Try again.');
        localStorage.setItem(storageKey, JSON.stringify({ ...previous, id: data.id }));
        setId(data.id);
        await copy(shareUrl(data.id));
      }
    }
    try {
      if (navigator.locks) await navigator.locks.request(storageKey, save);
      else await save();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not change the link. Try again.'); }
    finally { setBusy(false); }
  }

  return <dialog ref={dialog} aria-label="Share chat" onCancel={event => { event.preventDefault(); event.stopPropagation(); if (!busy) onClose(); }}
    onKeyDown={event => event.stopPropagation()}
    className="fixed inset-0 m-auto w-[min(28rem,calc(100%-2rem))] max-h-[90dvh] overflow-y-auto rounded-2xl border border-line-strong bg-[#151518] p-6 text-text shadow-xl backdrop:bg-[#09090c]">
    <div className="flex items-start justify-between gap-4">
      <h2 className="text-xl font-semibold tracking-tight">Share chat</h2>
      <button type="button" disabled={busy} aria-label="Close sharing" onClick={onClose} className="-mr-2 -mt-2 grid size-10 place-items-center rounded-lg text-xl text-muted hover:bg-panel-strong hover:text-text">×</button>
    </div>
    <p className="mt-3 text-sm leading-relaxed text-muted">{id
      ? 'Anyone with this link can read the saved conversation. Later messages stay private.'
      : 'Anyone with the link can read the messages through the last completed reply. Uploads and later messages stay private.'}</p>
    {id ? <div className="mt-5"><label className="mb-2 block text-xs font-medium text-muted" htmlFor="shared-chat-url">Read-only link</label>
      <input id="shared-chat-url" ref={field} readOnly value={shareUrl(id)} onFocus={event => event.target.select()}
        className="w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-sm focus:outline-sauce" /></div>
      : <p className="mt-5 rounded-lg border border-line bg-bg-2 px-3 py-2.5 text-sm text-muted">{snapshot.turns.length} messages included</p>}
    <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
      {id && <button type="button" disabled={busy} onClick={() => void change(true)} className="mr-auto min-h-10 text-sm text-muted hover:text-text">Remove link</button>}
      <button type="button" disabled={busy} onClick={() => id ? void copy(shareUrl(id)) : void change(false)}
        className="min-h-10 rounded-lg bg-sauce px-4 text-sm font-semibold text-black disabled:opacity-60">
        {busy ? (id ? 'Removing…' : 'Creating…') : id ? (copied ? 'Copied ✓' : 'Copy link') : 'Create & copy link'}
      </button>
    </div>
    <p role="status" aria-live="polite" className={notice ? 'mt-3 text-xs text-muted' : ''}>{notice}</p>
  </dialog>;
}

export function ShareChat({ threadId, host, messages }: { threadId: string; host: string; messages: HistoryMessage[] }) {
  const [snapshot, setSnapshot] = useState<ChatSnapshot | null>(null);
  if (!messages.some(completedReply)) return null;
  return <>
    <button type="button" aria-label="Share chat" title="Share chat" aria-haspopup="dialog" onClick={() => setSnapshot(chatSnapshot(host, messages))}
      className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-bg-2 px-2.5 text-xs font-medium text-muted hover:border-line-strong hover:text-text">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>
      <span className="hidden sm:inline">Share</span>
    </button>
    {snapshot && <ShareDialog key={threadId} snapshot={snapshot} storageKey={`sauce.share.v1.${host}.${threadId}`} onClose={() => setSnapshot(null)} />}
  </>;
}
