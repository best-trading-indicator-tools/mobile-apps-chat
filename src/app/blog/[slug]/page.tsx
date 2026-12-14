import { ArticleAnalytics } from '@/components/ArticleAnalytics';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { displayArticleDate, publishedArticles } from '@/lib/blog';
import { getFounder, PERSONA_ROSTER } from '@/lib/founders';
import { BlogMentorLink } from '@/components/BlogMentorLink';
import { BlogCover } from '@/components/BlogCover';
import { Avatar } from '@/components/Avatar';
import { articleTopics, isReleasedBlogLink } from '@/lib/blog-navigation';
import { breadcrumbs, faqPage, organization, ownImageRights } from '@/lib/seo/site';
import { PageTools } from '@/components/seo/PageTools';
import { articleTools } from '@/lib/seo/page-tools';
import { keepLearning } from '@/lib/seo/keep-learning';
import { KeepLearning } from '@/components/seo/KeepLearning';

const articleFor = cache(async (slug: string) => {
  const published = await publishedArticles();
  const post = published.find(item => item.slug === slug);
  if (!post) notFound();
  return { post, published, related: published.filter(item => post.related.includes(item.slug)) };
});

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { post } = await articleFor((await params).slug);
  const preview = { url: post.image.src, width: post.image.width, height: post.image.height, alt: post.imageAlt, type: 'image/webp' };
  return { title: post.title, description: post.summary, alternates: { canonical: '/blog/' + post.slug },
    robots: { 'max-image-preview': 'large' },
    openGraph: { type: 'article', siteName: 'GimmeTheSauce', title: post.title, description: post.summary, url: '/blog/' + post.slug, publishedTime: post.date, modifiedTime: post.updated || post.date, images: [preview] },
    twitter: { card: 'summary_large_image', title: post.title, description: post.summary, images: [preview] } };
}

// Check the release date before sending headers so unpublished URLs return 404.
export const instant = false;

export default async function BlogPost({ params }: PageProps<'/blog/[slug]'>) {
  const { post, related, published } = await articleFor((await params).slug);
  const topic = articleTopics(published).find(topic => topic.slug === post.section);
  const mentors = post.mentors.map(slug => getFounder(slug)!);
  const names = mentors.map(person => person.name).join(' and ');
  const origin = 'https://gimmethesauce.com';
  const articleData = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    mainEntityOfPage: origin + '/blog/' + post.slug, headline: post.title, description: post.summary,
    datePublished: post.date, dateModified: post.updated || post.date, articleSection: post.topic, inLanguage: 'en',
    author: { '@type': 'Organization', name: 'GimmeTheSauce editorial', url: origin + '/blog' },
    publisher: { '@type': 'Organization', name: 'GimmeTheSauce', url: origin },
    image: { '@type': 'ImageObject', url: origin + post.image.src, contentUrl: origin + post.image.src, width: post.image.width, height: post.image.height, caption: post.imageCaption, ...ownImageRights(post.date) },
  };
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { ...articleData, '@context': undefined, publisher: { '@id': origin + '/#organization' } }, organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Field notes', path: '/blog' }, ...(topic ? [{ name: topic.title, path: '/blog/topics/' + topic.slug }] : []), { name: post.title, path: '/blog/' + post.slug }]),
      ...(post.faq?.length ? [faqPage(post.faq)] : []),
    ] }).replace(/</g, '\\u003c') }} />
    <Link href="/blog" className="text-sm text-muted hover:text-text">← All field notes</Link>
    {topic && <span className="text-sm text-muted"> / <Link href={'/blog/topics/' + topic.slug} className="hover:text-text">{topic.title}</Link></span>}
    <ArticleAnalytics slug={post.slug} />
    <article>
      <header className="mt-8">
        <p className="text-sm font-semibold text-sauce">{post.audience} · {post.topic}</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-[3.5rem]">{post.title}</h1>
        <div className="mt-6 rounded-2xl border border-line-strong bg-panel p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Short answer</p><p className="mt-2 text-lg leading-8 text-text">{post.summary}</p></div>
        <p className="mt-5 text-sm text-dim">GimmeTheSauce editorial · <time dateTime={post.date}>{displayArticleDate(post.date)}</time>{post.updated && post.updated !== post.date && <> · Updated <time dateTime={post.updated}>{displayArticleDate(post.updated)}</time></>}</p>
      </header>
      <figure className="mt-7">
        <BlogCover image={post.image} alt={post.imageAlt} eager />
      </figure>
      <div className="mt-8 space-y-5 text-[1.075rem] leading-8 text-[#d8d7d5] [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-text [&_a]:text-sauce [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-text [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ms-6 [&_li]:mb-2 [&_code]:text-[0.9em] [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-panel [&_pre]:p-4 [&_th]:text-left [&_th]:text-text [&_th]:p-2 [&_td]:p-2 [&_tr]:border-b [&_tr]:border-line">
        <Markdown remarkPlugins={[remarkGfm]} components={{
          table: ({ children }) => <div className="overflow-x-auto"><table className="w-full text-sm">{children}</table></div>,
          a: ({ href = '', children }) => {
            if (!isReleasedBlogLink(href, published)) return <>{children}</>;
            const mentor = post.mentors.find(slug => href === '/chat/' + slug);
            if (mentor) return <BlogMentorLink source={{ kind: 'article', slug: post.slug, placement: 'inline' }} inline mentors={[mentor, ...post.mentors.filter(slug => slug !== mentor)]} roster={PERSONA_ROSTER.map(person => person.slug)} prompt={post.prompt} title={post.title} label={children} />;
            return <a href={href}>{children}</a>;
          },
        }}>{post.body}</Markdown>
      </div>
      {post.faq && post.faq.length > 0 && <section aria-labelledby="article-faq" className="mt-10 border-t border-line pt-6">
        <h2 id="article-faq" className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-line border-y border-line">{post.faq.map(item => <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">{item.question}<span aria-hidden="true" className="shrink-0 text-xl text-muted group-open:rotate-45">+</span></summary>
          <p className="pb-5 pr-6 text-[0.975rem] leading-7 text-muted">{item.answer}</p>
        </details>)}</div>
      </section>}
      <KeepLearning {...keepLearning(post)} />
      <PageTools tools={articleTools(post, published)} />
      {related.length > 0 && <nav aria-label="Related articles" className="mt-10 border-t border-line pt-5">
        <h2 className="text-sm font-semibold text-muted">Related field notes</h2>
        <ul className="mt-2 space-y-2">{related.map(item => <li key={item.slug}><Link className="text-sauce underline underline-offset-4" href={'/blog/' + item.slug}>{item.title}</Link></li>)}</ul>
      </nav>}
      <aside className="mt-10 rounded-2xl border border-line-strong bg-panel p-6 sm:p-8" aria-label="Discuss this article with an AI mentor">
        <div className="flex items-center gap-3">{mentors.map(person => <Avatar key={person.slug} src={person.avatar} name={person.name} size={44} />)}<span className="text-sm text-muted">Discuss this with {mentors.length === 1 ? 'an AI mentor' : 'AI mentors'}</span></div>
        <h2 className="mt-5 text-2xl font-semibold">{post.cta}</h2>
        <p className="mt-3 leading-7 text-muted">{post.prompt}</p>
        <BlogMentorLink source={{ kind: 'article', slug: post.slug, placement: 'final' }} mentors={post.mentors} roster={PERSONA_ROSTER.map(person => person.slug)} prompt={post.prompt} title={post.title} label={'Chat with ' + names} />
      </aside>
      <NewsletterSignup placement="article" preview={published.filter(item => item.slug !== post.slug).slice(0, 3).map(item => ({ title: item.title, href: '/blog/' + item.slug }))} />
    </article>
  </main>;
}
