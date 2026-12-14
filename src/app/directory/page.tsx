import Image from "next/image";
import Link from "@/components/Link";
import { PERSONA_ROSTER } from "@/lib/founders";
import { discoveryPersona } from "@/lib/persona-discovery";
import { MentorDirectory } from "./MentorDirectory";
import styles from "./directory.module.css";
import { AskAiLinks } from "@/components/seo/AskAiLinks";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbs, ORIGIN, organization } from "@/lib/seo/site";

export const metadata = {
  title: "Mentor directory and research connector",
  description: "Find an AI mentor by founder, product, or specialty. Explore the public work behind their advice or connect the research library to your own assistant.",
};

const spotlight = ["pieter-levels", "nevo-david", "marc-louvion"];
const roster = PERSONA_ROSTER.map(discoveryPersona);

export default function DirectoryGuide() {
  return <div id="mentors" className={styles.directory}>
    <section className={styles.hero} aria-labelledby="directory-heading">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Mentor directory</p>
        <h1 id="directory-heading">Find your <em>mentor.</em></h1>
        <p className={styles.lede}>Explore AI mentors grounded in the public work of founders and specialists. Choose one to talk through your next product decision.</p>
      </div>
      <div className={styles.portraits}>
        {spotlight.map(slug => {
          const mentor = roster.find(person => person.slug === slug);
          if (!mentor) return null;
          return <Link key={slug} href={`/chat/${slug}`} prefetch={false}
            aria-label={`Open ${mentor.name}’s AI chat`} title={mentor.name} className={styles.cover}>
            <Image src={mentor.avatar} alt="" width={220} height={240} unoptimized loading="eager" />
          </Link>;
        })}
      </div>
    </section>
    <JsonLd nodes={[organization, breadcrumbs([{ name: "Home", path: "/" }, { name: "Mentors", path: "/directory" }]),
      { "@type": "CollectionPage", "@id": ORIGIN + "/directory", name: "GimmeTheSauce mentor directory", url: ORIGIN + "/directory",
        hasPart: PERSONA_ROSTER.map(person => ({ "@type": "ProfilePage", name: person.name, url: `${ORIGIN}/chat/${person.slug}` })) }]} />
    <MentorDirectory mentors={roster} />
    <AskAiLinks className="mx-auto w-full max-w-5xl px-1 py-12" />
    <section id="connector" className={styles.connector} aria-labelledby="connector-title">
      <div>
        <p className={styles.eyebrow}>Research connector</p>
        <h2 id="connector-title">Use the research in your own assistant.</h2>
        <p>Find source links, summaries and dates from the same library. Your assistant uses these to write its own answer.</p>
      </div>
      <div className={styles.setup}>
        <h3>Connect with MCP</h3>
        <p>Add this URL as a remote server. Choose Streamable HTTP and no authentication. No Sauce account or provider key is required.</p>
        <code>https://gimmethesauce.com/mcp/directory</code>
        <details>
          <summary>Try a research question</summary>
          <ul>
            <li>Who built DataFast, and what has he published about finding first customers?</li>
            <li>Find Pieter Levels’ sources on validating a small product before automating it.</li>
            <li>Which Cal AI sources discuss creator marketing?</li>
          </ul>
        </details>
        <a href="/api/integrations">Public API catalog (JSON) ↗</a>
      </div>
    </section>
  </div>;
}
