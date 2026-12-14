import type { Metadata } from 'next';
import Link from '@/components/Link';
import { EVIDENCE_LABEL } from '@/lib/knowledge';
import { PERSONA_ROSTER } from '@/lib/founders';
import { breadcrumbs, DATA_TERMS, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader, SectionTitle } from '@/components/seo/PageParts';
import { EvidencePipeline } from '@/components/seo/PageVisuals';

const title = 'How GimmeTheSauce Builds and Checks Its AI Mentors';
const description = 'The sourcing, evidence labels, revenue rules, refresh schedule and limits behind every GimmeTheSauce AI mentor.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/methodology' }, openGraph: { title, description, url: '/methodology' } };

const EVIDENCE_HELP: Record<keyof typeof EVIDENCE_LABEL, string> = {
  verified: 'We opened the original post, video or article and checked the claim against it.',
  captured: 'We saved an excerpt of the original text, so the claim can be checked even if the post changes.',
  curated: 'A research summary written from the source, reviewed before it informs answers.',
  secondary: 'A lead found through search or a third party that has not been checked against the original. It does not inform answers as fact.',
  reference: 'A link to public material, such as a report or documentation, listed for context.',
};

export default function Methodology() {
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Methodology', path: '/methodology' }]),
      { '@type': 'WebPage', '@id': ORIGIN + '/methodology', name: title, description, url: ORIGIN + '/methodology' }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Methodology' }]} />
    <PageHeader eyebrow="Methodology" title="How we build and check our AI mentors" lede={<p>Each of our {PERSONA_ROSTER.length} AI mentors is built from public material, labeled by how far it was checked, and limited to what that material supports. This page explains the rules.</p>} />
    <EvidencePipeline />

    <SectionTitle>1. Public sources only</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">A mentor is built from what a founder or specialist published: posts, interviews, talks, articles and reports. We don’t use private messages, leaked data or paid courses. Every mentor page lists its sources with dates, so you can open them yourself.</p>

    <SectionTitle>2. Evidence labels</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">Not every source is equally reliable, so each one carries a label:</p>
    <dl className="mt-4 divide-y divide-line border-y border-line">{(Object.keys(EVIDENCE_LABEL) as (keyof typeof EVIDENCE_LABEL)[]).map(key => <div key={key} className="py-4">
      <dt className="font-semibold">{EVIDENCE_LABEL[key]}</dt><dd className="mt-1 text-sm leading-6 text-muted">{EVIDENCE_HELP[key]}</dd>
    </div>)}</dl>

    <SectionTitle>3. Sourced decisions with limits</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">For every mentor we write realistic decisions a maker faces, the guidance the sources support, the source itself and an explicit limit on what an answer may claim. These are editorial summaries, not quotes, and they never present a past result as current. The same guidance reaches the website, voice calls, the MCP connector and the Agent Skill.</p>

    <SectionTitle>4. Revenue figures</SectionTitle>
    <ul className="mt-4 list-disc space-y-2 ps-5 leading-7 text-[#d8d7d5]">
      <li>We show only figures a founder made public, with the date and a link to the claim.</li>
      <li>We normalize to a monthly amount for comparison (annual ÷ 12) and keep ranges and labels such as “historical” or “portfolio”.</li>
      <li>When the original post shows a number belongs to someone else, we correct the attribution. See the <Link href="/revenue-index" className="text-sauce underline underline-offset-4">Revenue Index</Link>.</li>
      <li>Self-reported revenue is not audited, and revenue is not profit.</li>
    </ul>

    <SectionTitle>5. Refresh schedule</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">Mentor knowledge is refreshed weekly and revenue figures monthly. New material goes through the same original-text and verification checks before it can inform answers. Each mentor page shows when its research was last checked.</p>

    <SectionTitle>6. What our mentors are not</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">They are AI personas, not the real people. GimmeTheSauce is independent and not affiliated with or endorsed by the founders featured, unless a mentor page says otherwise. Answers are AI-generated and can be wrong; check the sources before a decision that matters. People can ask us to remove their persona, and we honor that.</p>

    <SectionTitle id="data-license">7. Using our data</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">The <Link href="/revenue-index" className="text-sauce underline underline-offset-4">Revenue Index</Link> and <Link href="/benchmarks" className="text-sauce underline underline-offset-4">benchmarks</Link> are free to read, download and reuse with attribution to GimmeTheSauce and a link to the page. {DATA_TERMS}</p>

    <SectionTitle>Corrections</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">If you find an error or you are a featured founder, <a href="/directory/support" className="text-sauce underline underline-offset-4">contact us</a>. We fix sourcing errors and record the correction.</p>
  </main>;
}
