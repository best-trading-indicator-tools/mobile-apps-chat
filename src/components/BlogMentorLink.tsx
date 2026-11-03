'use client';

import { useRouter } from 'next/navigation';
import { getChatHistory } from './chat-history-store';

export function BlogMentorLink({ mentors, roster, prompt, title, label }: {
  mentors: string[]; roster: string[]; prompt: string; title: string; label: string;
}) {
  const router = useRouter();
  return <a href={'/chat/' + mentors[0]} className="mt-6 inline-block rounded-full bg-sauce px-5 py-3 font-semibold text-black hover:brightness-110"
    onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const history = getChatHistory(roster);
      const chat = history.create(mentors[0], 'normal');
      history.update(chat.slug, chat.id, { messages: [], draft: prompt, mode: 'normal', mentorSlugs: mentors.slice(1) });
      history.rename(chat.slug, chat.id, title);
      event.preventDefault();
      router.push('/chat/' + chat.slug + '?chat=' + chat.id);
    }}>{label} ↗</a>;
}
