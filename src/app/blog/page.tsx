import type { Metadata } from 'next';
import Link from '@/components/Link';
import { BlogCover } from '@/components/BlogCover';
import { NewsletterSignup } from '@/components/NewsletterSignup';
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
    <div className="mt-6"><NewsletterSignup placement="blog_index" compact /></div>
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
    {topics.length > 0 && <nav aria-labelledby="problems-heading" className="border-t border-line pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="problems-heading" className="text-2xl font-semibold tracking-tight">Start with a problem</h2>
        <p className="text-sm text-muted">{posts.length} worked guides, grouped by the decision you face</p>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">{topics.map(topic => <li key={topic.slug} className="flex">
        <Link href={'/blog/topics/' + topic.slug} className="group flex w-full flex-col rounded-2xl border border-line bg-panel p-5 transition-colors duration-150 hover:border-line-strong hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce sm:p-6">
          <span className="flex items-start justify-between gap-4">
            <span className="text-xl font-semibold leading-snug tracking-tight">{topic.title}</span>
            <span className="mt-0.5 shrink-0 rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-muted">{topic.articles.length} guides</span>
          </span>
          <span className="mt-4 flex flex-col gap-2 border-t border-line pt-4">{topic.articles.slice(0, 2).map(post => <span key={post.slug} className="flex gap-2.5 text-sm leading-6 text-muted">
            <span aria-hidden className="mt-[0.7rem] h-px w-3 shrink-0 bg-line-strong" />
            <span className="line-clamp-2">{post.title}</span>
          </span>)}</span>
          <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-sauce">
            Open the guide <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
          </span>
        </Link>
      </li>)}</ul>
    </nav>}
  </main>;
}
