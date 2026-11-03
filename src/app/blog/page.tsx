import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { displayArticleDate, publishedArticles } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'Field notes for app and SaaS makers',
  description: 'Worked examples and practical guides to acquiring, activating and keeping customers for your app or SaaS.',
  alternates: { canonical: '/blog' },
};

export default function Blog() {
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
    <p className="text-sm font-semibold text-sauce">GimmeTheSauce / Blog</p>
    <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight sm:text-7xl">Field notes for <span className="font-serif font-normal italic">makers.</span></h1>
    <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">A decision you can make, an example you can check, and an AI mentor to help you apply it to your product.</p>
    <Suspense fallback={<p className="mt-12 text-muted">Loading field notes…</p>}><Archive /></Suspense>
  </main>;
}

async function Archive() {
  const posts = await publishedArticles();
  const months = [...new Set(posts.map(post => post.date.slice(0, 7)))];
  return <div className="mt-12">{months.map(month => <section key={month} aria-label={month} className="mb-12 border-t border-line">
    <h2 className="py-4 text-sm font-semibold text-muted">{new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01T00:00:00Z'))}</h2>
    {posts.filter(post => post.date.startsWith(month)).map(post => <article key={post.slug} className="border-b border-line py-6 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-8">
      <div className="mb-2 text-sm leading-6 text-muted"><time dateTime={post.date}>{displayArticleDate(post.date)}</time><p className="text-sauce">{post.topic}</p></div>
      <div><Link href={'/blog/' + post.slug} className="group"><h3 className="max-w-2xl text-2xl font-semibold tracking-tight group-hover:underline sm:text-3xl">{post.title}</h3></Link>
        <p className="mt-3 max-w-2xl leading-7 text-muted">{post.summary}</p></div>
    </article>)}
  </section>)}</div>;
}
