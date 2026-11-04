import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogCover } from '@/components/BlogCover';
import { displayArticleDate, publishedArticles } from '@/lib/blog';
import { articleTopics } from '@/lib/blog-navigation';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const [latest] = await publishedArticles();
  const title = 'Field notes for app and SaaS makers';
  const description = 'Worked examples and practical guides to acquiring, activating and keeping customers for your app or SaaS.';
  const images = latest ? [{ url: latest.image.src, alt: latest.imageAlt, width: latest.image.width, height: latest.image.height }] : undefined;
  return { title, description, robots: { 'max-image-preview': 'large' }, alternates: { canonical: '/blog' },
    openGraph: { type: 'website', siteName: 'GimmeTheSauce', title, description, url: '/blog', images },
    twitter: { card: 'summary_large_image', title, description, images } };
}

export default async function Blog() {
  const posts = await publishedArticles();
  const months = [...new Set(posts.map(post => post.date.slice(0, 7)))];
  const topics = articleTopics(posts);
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
    <p className="text-sm font-semibold text-sauce">GimmeTheSauce / Blog</p>
    <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight sm:text-7xl">Field notes for <span className="font-serif font-normal italic">makers.</span></h1>
    <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Practical guides to finding customers, measuring what they do, and deciding what to build next.</p>
    {topics.length > 0 && <nav aria-label="Guides by problem" className="mt-8 rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-muted">Start with a problem</h2>
      <ul className="mt-3 grid gap-5 sm:grid-cols-2">{topics.map(topic => <li key={topic.slug}>
        <Link href={'/blog/topics/' + topic.slug} className="font-semibold text-sauce underline underline-offset-4">{topic.title} →</Link>
        <p className="mt-1 text-sm leading-6 text-muted">{topic.summary}</p>
      </li>)}</ul>
    </nav>}
    <div className="mt-8 sm:mt-10">{months.map(month => <section key={month} aria-label={month} className="mb-12 border-t border-line">
    <h2 className="py-4 text-sm font-semibold text-muted">{new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01T00:00:00Z'))}</h2>
    <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2">
      {posts.filter(post => post.date.startsWith(month)).map(post => <article key={post.slug} className="min-w-0">
        <Link href={'/blog/' + post.slug} aria-labelledby={'title-' + post.slug} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce">
          <BlogCover image={post.image} alt={post.imageAlt} card eager={post.slug === posts[0].slug} />
          <div className="mt-4 flex flex-wrap items-center gap-x-3 text-xs leading-6"><span className="font-semibold text-sauce">{post.topic}</span><time className="text-muted" dateTime={post.date}>{displayArticleDate(post.date)}</time></div>
          <h3 id={'title-' + post.slug} className="mt-1 text-2xl font-semibold leading-tight tracking-tight group-hover:underline sm:text-[1.75rem]">{post.title}</h3>
        </Link>
        <p className="mt-3 leading-7 text-muted">{post.summary}</p>
      </article>)}
    </div>
  </section>)}</div>
  </main>;
}
