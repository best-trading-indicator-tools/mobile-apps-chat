import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Chat } from "@/components/Chat";
import { getFounder, RANKED, EXPERTS } from "@/lib/founders";

export function generateStaticParams() {
  return [...EXPERTS, ...RANKED].map((f) => ({ slug: f.slug }));
}

export async function generateMetadata(props: PageProps<"/chat/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const founder = getFounder(slug);
  if (!founder) return {};
  return {
    title: `Chat with ${founder.name}`,
    description: `Chat with an AI version of ${founder.name}. ${founder.bio}`,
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
  return <Chat key={slug} founder={founder} roster={[...EXPERTS, ...RANKED]} />;
}
