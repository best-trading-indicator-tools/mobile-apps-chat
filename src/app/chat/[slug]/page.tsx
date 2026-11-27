import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { mentorRevenue } from "@/lib/cached-mentor-revenue";
import { Chat } from "@/components/Chat";
import { chatPersona, getFounder, PERSONA_ROSTER } from "@/lib/founders";
import { MentorAbout } from "@/components/seo/MentorAbout";
import { publishedArticles } from '@/lib/blog';
import { teamStartersFor } from '@/lib/team-prompt-catalog';
import { profileDescription, profileTitle } from "@/lib/seo/founder-profile";

export function generateStaticParams() {
  return PERSONA_ROSTER.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata(props: PageProps<"/chat/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const founder = getFounder(slug);
  if (!founder) return {};
  // Search intent on a founder's name is "who is this and what did they build", not "chat".
  const title = profileTitle(founder);
  const description = profileDescription(founder);
  return {
    title,
    description,
    alternates: { canonical: `/chat/${slug}`, types: { "text/markdown": `/chat/${slug}/profile.md` } },
    openGraph: {
      title: `${title} · GimmeTheSauce`,
      description,
      url: `/chat/${slug}`,
      siteName: "GimmeTheSauce",
      type: "profile",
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
  // The page is the chat: no section below it. The short profile shows only under an empty chat.
  // Personas go to the browser without their source libraries (B5: ~1.7 MB of HTML per mentor page).
  return <Chat key={slug} founder={{ ...chatPersona(founder, true), revenueLast30Days }} roster={PERSONA_ROSTER.map(persona => chatPersona(persona))}
    attributionArticles={articles.map(article => article.slug)} teamStarters={teamStartersFor(slug)} about={<MentorAbout founder={founder} />} />;
}
