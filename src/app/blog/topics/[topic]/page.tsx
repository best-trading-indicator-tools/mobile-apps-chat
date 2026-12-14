import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { publishedArticles } from '@/lib/blog';
import { articleTopics } from '@/lib/blog-navigation';
import { getFounder } from '@/lib/founders';

export const instant = false;

const topicFor = cache(async (slug: string) => {
  const topic = articleTopics(await publishedArticles()).find(topic => topic.slug === slug);
  if (!topic) notFound();
  return topic;
});

export async function generateMetadata({ params }: PageProps<'/blog/topics/[topic]'>): Promise<Metadata> {
  const topic = await topicFor((await params).topic);
  const url = '/blog/topics/' + topic.slug;
  return { title: topic.title, description: topic.summary, alternates: { canonical: url },
    openGraph: { type: 'website', title: topic.title, description: topic.summary, url } };
}

export default async function TopicGuide({ params }: PageProps<'/blog/topics/[topic]'>) {
  const topic = await topicFor((await params).topic);
  const origin = 'https://gimmethesauce.com';
  const mentors = [...new Set(topic.articles.flatMap(post => post.mentors))].map(slug => getFounder(slug)!);
  const data = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: topic.title, description: topic.summary,
    url: origin + '/blog/topics/' + topic.slug,
    mainEntity: { '@type': 'ItemList', itemListElement: topic.articles.map((post, index) => ({
      '@type': 'ListItem', position: index + 1, name: post.title, url: origin + '/blog/' + post.slug,
    })) },
  };
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
    <Link href="/blog" className="text-sm text-muted hover:text-text">← All field notes</Link>
    <p className="mt-8 text-sm font-semibold text-sauce">A field guide for makers</p>
    <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{topic.title}</h1>
    <p className="mt-6 text-lg leading-8 text-muted">{topic.introduction}</p>
    <h2 className="mt-10 text-xl font-semibold">Which decision are you facing?</h2>
    <ol className="mt-5 space-y-4">{topic.articles.map(post => <li key={post.slug} className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <p className="text-sm font-semibold text-sauce">{post.audience} · {post.topic}</p>
      <h3 className="mt-2 text-xl font-semibold"><Link href={'/blog/' + post.slug} className="underline decoration-line-strong underline-offset-4 hover:decoration-sauce">{post.title}</Link></h3>
      <p className="mt-3 leading-7 text-muted">{post.guideNote}</p>
    </li>)}</ol>
    <aside className="mt-10 border-t border-line pt-6">
      <h2 className="text-lg font-semibold">Work through your own case</h2>
      <p className="mt-2 leading-7 text-muted">Choose a guide first for its worked example and a ready-to-edit discussion prompt. You can also open an AI mentor directly:</p>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">{mentors.map(mentor => <li key={mentor.slug}><Link className="text-sauce underline underline-offset-4" href={'/chat/' + mentor.slug}>{mentor.name} →</Link></li>)}</ul>
      <p className="mt-4 text-sm text-dim">Independent AI personas. The guides are written by GimmeTheSauce editorial.</p>
    </aside>
  </main>;
}
