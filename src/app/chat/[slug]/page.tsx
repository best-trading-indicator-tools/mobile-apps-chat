import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { mentorRevenue } from "@/lib/cached-mentor-revenue";
import { Chat } from "@/components/Chat";
import { getFounder, PERSONA_ROSTER } from "@/lib/founders";
import { publishedArticles } from '@/lib/blog';
import { mentorFieldNotes } from '@/lib/blog-navigation';
import { teamStartersFor } from '@/lib/team-prompt-catalog';

export function generateStaticParams() {
  return PERSONA_ROSTER.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata(props: PageProps<"/chat/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const founder = getFounder(slug);
  if (!founder) return {};
  const title = `Chat with ${founder.name}`;
  const description = `Chat with an AI version of ${founder.name}. ${founder.bio}`;
  return {
    title,
    description,
    alternates: { canonical: `/chat/${slug}` },
    openGraph: {
      title: `${title} · GimmeTheSauce`,
      description,
      url: `/chat/${slug}`,
      siteName: "GimmeTheSauce",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · GimmeTheSauce`,
      description,
      images: [{ url: `/chat/${slug}/opengraph-image`, alt: `${founder.name}'s AI mentor on GimmeTheSauce` }],
    },
  };
}

// Not async: the params promise is awaited inside Suspense so navigation stays instant.
export default function ChatPage(props: PageProps<"/chat/[slug]">) {
  return (
    <Suspense fallback={<div className="h-dvh bg-bg" />}>
      <FounderChat params={props.params} />
    </Suspense>
  );
}

async function FounderChat({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const founder = getFounder(slug);
  if (!founder) notFound();
  const [articles, revenueLast30Days] = await Promise.all([publishedArticles(), mentorRevenue(slug)]);
  const guides = mentorFieldNotes(articles, slug);
  return <Chat key={slug} founder={{ ...founder, revenueLast30Days }} roster={PERSONA_ROSTER} guides={guides} attributionArticles={articles.map(article => article.slug)} teamStarters={teamStartersFor(slug)} />;
}
