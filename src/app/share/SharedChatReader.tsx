'use client';

import Link from '@/components/Link';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { ChatImageViewer } from '@/components/ChatImageViewer';
import { ReplyContent } from '@/components/ReplyContent';
import { SHARE_ID, type PublishedChat } from '@/lib/shared-chat';

type SharedMentor = { slug: string; name: string; avatar?: string; available?: boolean };
type ReadableChat = PublishedChat & { mentors: SharedMentor[] };

const firstName = (name: string) => name.split(' ')[0] || name;
function nameList(people: SharedMentor[]) {
  const names = people.map(person => firstName(person.name));
  if (names.length <= 1) return names[0] || '';
  if (names.length <= 3) return names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
  return names.slice(0, 2).join(', ') + ' and ' + (names.length - 2) + ' more';
}
// Opens a fresh chat with the same mentors, host first, so the reader asks their own question.
function chatHref(chat: ReadableChat, people: SharedMentor[]) {
  const guests = people.filter(person => person.slug !== chat.host).map(person => person.slug);
  return '/chat/' + chat.host + (guests.length ? '?with=' + guests.map(encodeURIComponent).join(',') : '');
}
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
  const otherMentors = chat ? chat.mentors.filter(person => person.slug !== chat.host).length : 0;
  // A mentor removed since sharing can't join; without the host there is no chat to open.
  const people = chat && host?.available !== false ? [host!, ...chat.mentors.filter(person => person.slug !== chat.host && person.available !== false)] : [];
  const names = nameList(people), href = chat && people.length ? chatHref(chat, people) : '/start';
  return <div className="min-h-dvh bg-bg"><SiteHeader /><main>
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
      {chat ? <>
        <div className="mb-8 flex flex-wrap items-center gap-x-3.5 gap-y-4 border-b border-line pb-7">
          {host?.avatar && <Avatar src={host.avatar} name={host.name} size={44} />}
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">Chat with {host?.name || 'Sauce'}{otherMentors > 0 && ` and ${otherMentors} more`}</h1>
            <p className="mt-1.5 text-xs text-muted">Read-only · Shared {new Date(chat.sharedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          </div>
          {people.length > 0 && <Link href={href} className="inline-flex min-h-10 w-full shrink-0 items-center justify-center rounded-lg border border-line-strong bg-panel px-3.5 text-sm font-medium text-text hover:border-sauce sm:w-auto">Chat with {people.length > 1 ? 'them' : names} →</Link>}
        </div>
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
        <section aria-labelledby="shared-cta" className="mt-12 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6">
          {people.length > 0 ? <>
            <div className="flex -space-x-2.5" aria-hidden>
              {people.slice(0, 5).map(person => person.avatar && <span key={person.slug} className="rounded-full ring-2 ring-[var(--panel,#19191f)]"><Avatar src={person.avatar} name={person.name} size={40} /></span>)}
            </div>
            <h2 id="shared-cta" className="mt-4 text-xl font-semibold leading-snug tracking-tight">Ask {names} about your own app</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{people.length > 1 ? 'Same group, a fresh chat for your question.' : 'A fresh chat for your question.'} Sauce is free: it runs on your ChatGPT, Claude or Grok plan, or on your own API key.</p>
            <Link href={href} className="mt-5 inline-flex min-h-11 items-center rounded-xl sauce-bg px-5 text-sm font-semibold text-white">Chat with {names} →</Link>
          </> : <>
            <h2 id="shared-cta" className="text-xl font-semibold tracking-tight">Ask the mentors about your own app</h2>
            <Link href={href} className="mt-4 inline-flex min-h-11 items-center rounded-xl sauce-bg px-5 text-sm font-semibold text-white">Find a mentor →</Link>
          </>}
        </section>
      </> : <section role="status">
        <h1 className="text-2xl font-semibold">{state.status === 'missing' ? 'This shared link is unavailable' : state.status === 'failed' ? 'Couldn’t load the conversation' : 'Loading shared chat…'}</h1>
        {state.status === 'missing' && <p className="mt-3 text-sm text-muted">The link may have been removed. Ask the sender for a new one.</p>}
        {state.status === 'failed' && <button className="mt-4 rounded-lg border border-line-strong bg-panel px-3 py-2 text-sm" onClick={() => setAttempt(value => value + 1)}>Try again</button>}
      </section>}
    </div>
  </main><SiteFooter /></div>;
}
