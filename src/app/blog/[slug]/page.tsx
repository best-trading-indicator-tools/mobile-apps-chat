import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { displayArticleDate, publishedArticles } from '@/lib/blog';
import { getFounder, PERSONA_ROSTER } from '@/lib/founders';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { Avatar } from '@/components/Avatar';

const articleFor = cache(async (slug: string) => {
  const post = (await publishedArticles()).find(item => item.slug === slug);
  if (!post) notFound();
  return post;
});

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const post = await articleFor((await params).slug);
  return { title: post.title, description: post.summary, alternates: { canonical: '/blog/' + post.slug },
    openGraph: { type: 'article', title: post.title, description: post.summary, url: '/blog/' + post.slug, publishedTime: post.date } };
}

// Check the release date before sending headers so unpublished URLs return 404.
export const instant = false;

export default async function BlogPost({ params }: PageProps<'/blog/[slug]'>) {
  const post = await articleFor((await params).slug);
  const mentors = post.mentors.map(slug => getFounder(slug)!);
  const names = mentors.map(person => person.name).join(' and ');
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
    <Link href="/blog" className="text-sm text-muted hover:text-text">← All field notes</Link>
    <article>
      <header className="mt-8 border-b border-line pb-7">
        <p className="text-sm font-semibold text-sauce">{post.audience} · {post.topic}</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-[3.5rem]">{post.title}</h1>
        <p className="mt-5 text-lg leading-8 text-muted">{post.summary}</p>
        <p className="mt-5 text-sm text-dim">GimmeTheSauce editorial · <time dateTime={post.date}>{displayArticleDate(post.date)}</time></p>
      </header>
      <div className="mt-8 space-y-5 text-[1.075rem] leading-8 text-[#d8d7d5] [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-text [&_a]:text-sauce [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-text [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ms-6 [&_li]:mb-2 [&_code]:text-[0.9em] [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-panel [&_pre]:p-4 [&_th]:text-left [&_th]:text-text [&_th]:p-2 [&_td]:p-2 [&_tr]:border-b [&_tr]:border-line">
        <Markdown remarkPlugins={[remarkGfm]} components={{ table: ({ children }) => <div className="overflow-x-auto"><table className="w-full text-sm">{children}</table></div> }}>{post.body}</Markdown>
      </div>
      <aside className="mt-12 rounded-2xl border border-line-strong bg-panel p-6 sm:p-8" aria-label="Discuss this article with an AI mentor">
        <div className="flex items-center gap-3">{mentors.map(person => <Avatar key={person.slug} src={person.avatar} name={person.name} size={44} />)}<span className="text-sm text-muted">Discuss this with {mentors.length === 1 ? 'an AI mentor' : 'AI mentors'}</span></div>
        <h2 className="mt-5 text-2xl font-semibold">{post.cta}</h2>
        <p className="mt-3 leading-7 text-muted">{post.prompt}</p>
        <BlogMentorLink mentors={post.mentors} roster={PERSONA_ROSTER.map(person => person.slug)} prompt={post.prompt} title={post.title} label={'Chat with ' + names} />
      </aside>
    </article>
  </main>;
}
