'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { ChatImageViewer } from '@/components/ChatImageViewer';
import { ReplyContent } from '@/components/ReplyContent';
import { SauceLogo } from '@/components/SauceLogo';
import { SHARE_ID, type PublishedChat } from '@/lib/shared-chat';

type ReadableChat = PublishedChat & { mentors: { slug: string; name: string; avatar?: string }[] };
type ReaderState = { status: 'loading' | 'missing' | 'failed' } | { status: 'ready'; chat: ReadableChat };

export function SharedChatReader() {
  const [state, setState] = useState<ReaderState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let controller: AbortController;
    async function read() {
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      const id = location.hash.slice(1);
      if (!SHARE_ID.test(id)) { setState({ status: 'missing' }); return; }
      setState({ status: 'loading' });
      try {
        const result = await fetch('/api/shared-chats?id=' + id, { signal, cache: 'no-store', credentials: 'omit' });
        if (result.status === 404) { setState({ status: 'missing' }); return; }
        if (!result.ok) throw new Error('Could not load snapshot');
        const chat: ReadableChat = await result.json();
        if (!signal.aborted) setState({ status: 'ready', chat });
      } catch { if (!signal.aborted) setState({ status: 'failed' }); }
    }
    void read();
    window.addEventListener('hashchange', read);
    return () => { controller?.abort(); window.removeEventListener('hashchange', read); };
  }, [attempt]);

  const chat = state.status === 'ready' ? state.chat : null;
  const host = chat?.mentors.find(person => person.slug === chat.host);
  const firstQuestion = chat?.turns.find(turn => turn.role === 'user' && turn.text !== '[Attachment omitted]')?.text.trim();
  const title = firstQuestion ? firstQuestion.length > 95 ? firstQuestion.slice(0, 92).trimEnd() + '…' : firstQuestion : 'Mentor conversation';
  return <main className="min-h-dvh bg-bg">
    <header className="border-b border-line"><div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3 sm:px-9">
      <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
      <span className="text-xs text-muted">Shared chat</span>
    </div></header>
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
      {chat ? <>
        <div className="flex items-center gap-2.5 text-sm text-muted">
          {host?.avatar && <Avatar src={host.avatar} name={host.name} size={28} />}
          <span>{host?.name || 'Sauce'} · AI mentor</span>
        </div>
        <h1 className="mt-5 break-words text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        <p className="mb-8 mt-3 border-b border-line pb-7 text-xs text-muted">Read-only conversation · Shared {new Date(chat.sharedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
        <ChatImageViewer><ol aria-label="Shared messages" className="space-y-8">
          {chat.turns.map((turn, i) => {
            if (turn.role === 'user') return <li key={i} className="ml-auto w-fit max-w-[92%]">
              <p className="mb-1.5 text-right text-xs text-muted">User</p>
              <div className="whitespace-pre-wrap break-words rounded-2xl border border-line bg-bg-2 px-4 py-3 text-[15px] leading-relaxed">{turn.text}</div>
            </li>;
            const person = chat.mentors.find(item => item.slug === turn.mentor);
            return <li key={i} className="flex min-w-0 gap-3">
              {person?.avatar && <Avatar src={person.avatar} name={person.name} size={30} />}
              <div className="min-w-0 flex-1 break-words"><p className="mb-2 text-xs font-medium text-muted">{person?.name || 'AI mentor'}</p>
                <ReplyContent text={turn.text} roster={[]} /></div>
            </li>;
          })}
        </ol></ChatImageViewer>
        <div className="mt-10 border-t border-line pt-6"><Link href={'/chat/' + chat.host} className="inline-flex min-h-10 items-center rounded-lg border border-line-strong bg-panel px-4 text-sm font-medium hover:border-sauce">Start your own chat ↗</Link></div>
      </> : <section role="status">
        <h1 className="text-2xl font-semibold">{state.status === 'missing' ? 'This shared link is unavailable' : state.status === 'failed' ? 'Couldn’t load the conversation' : 'Loading shared chat…'}</h1>
        {state.status === 'missing' && <p className="mt-3 text-sm text-muted">The link may have been removed. Ask the sender for a new one.</p>}
        {state.status === 'failed' && <button className="mt-4 rounded-lg border border-line-strong bg-panel px-3 py-2 text-sm" onClick={() => setAttempt(value => value + 1)}>Try again</button>}
      </section>}
    </div>
  </main>;
}
