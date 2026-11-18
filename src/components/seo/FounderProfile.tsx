import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { formatMonthlyRevenue, personaProfile, personaSubtitle, type Founder } from '@/lib/founders';
import { breadcrumbs, faqPage, isoDateTime, ORIGIN, organization } from '@/lib/seo/site';
import {
  evidenceLabel, isPersonProfile, lastChecked, mentorDecisions, mentorEvidenceGaps,
  profileDescription, profileFaq, profileSources, similarMentors,
} from '@/lib/seo/founder-profile';
import { JsonLd } from './JsonLd';
import { EvidenceGlance } from './EvidenceGlance';
import { PageTools } from './PageTools';
import type { ToolCard } from '@/lib/seo/page-tools';

type Article = { slug: string; title: string; summary: string; mentors: string[] };

const SOURCE_LIMIT = 12;
const DECISION_LIMIT = 6;

function displayDate(date?: string) {
  if (!date) return '';
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Server-rendered profile under a mentor chat: who the person is, what they built,
 * their sourced playbook and the public material behind the AI mentor.
 */
export function FounderProfile({ founder, articles, tools = [] }: { founder: Founder; articles: Article[]; tools?: ToolCard[] }) {
  const person = isPersonProfile(founder);
  const allDecisions = mentorDecisions(founder.slug);
  const decisions = allDecisions.slice(0, DECISION_LIMIT);
  const gaps = mentorEvidenceGaps(founder.slug);
  const sources = profileSources(founder);
  const faq = profileFaq(founder);
  const similar = similarMentors(founder);
  const notes = articles.filter(article => article.mentors.includes(founder.slug)).slice(0, 6);
  const profile = personaProfile(founder);
  const checked = lastChecked(founder);
  const first = founder.name.split(' ')[0];
  const url = `${ORIGIN}/chat/${founder.slug}`;

  const subject = person
    ? {
      '@type': 'Person', '@id': url + '#person', name: founder.name, description: founder.bio,
      image: ORIGIN + founder.avatar,
      sameAs: [...new Set([profile.url, founder.handle ? `https://x.com/${founder.handle}` : ''])].filter(u => /^https:\/\//.test(u)),
      ...(founder.tags.length ? { knowsAbout: founder.tags } : {}),
    }
    : { '@type': 'Thing', name: founder.name, description: founder.bio };

  return <section id="about" aria-labelledby="about-title" className="border-t border-line bg-bg">
    <JsonLd nodes={[
      organization,
      {
        '@type': person ? 'ProfilePage' : 'WebPage', '@id': url, url, name: `${founder.name} · GimmeTheSauce`,
        description: profileDescription(founder), isPartOf: { '@id': ORIGIN + '/#website' },
        ...(checked ? { dateModified: isoDateTime(checked) } : {}),
        [person ? 'mainEntity' : 'about']: subject,
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Mentors', path: '/directory' }, { name: founder.name, path: `/chat/${founder.slug}` }]),
      faqPage(faq),
    ]} />
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <nav aria-label="Breadcrumb" className="text-sm text-dim">
        <Link href="/" className="hover:text-text">Home</Link> / <Link href="/directory" className="hover:text-text">Mentors</Link> / <span className="text-muted">{founder.name}</span>
      </nav>
      <div className="mt-6 flex items-center gap-4">
        <Avatar src={founder.avatar} name={founder.name} size={64} accent={founder.accent} ring />
        <div>
          <h2 id="about-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">{person ? `Who is ${founder.name}?` : `About the ${founder.name}`}</h2>
          <p className="mt-1 text-sm text-dim">{personaSubtitle(founder)}</p>
        </div>
      </div>
      <p className="mt-6 text-lg leading-8 text-[#d8d7d5]">{founder.bio}</p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        {founder.apps.length > 0 && <div className="rounded-2xl border border-line bg-panel p-5">
          <dt className="text-xs uppercase tracking-[0.16em] text-dim">{person ? 'Built' : 'Covers'}</dt>
          <dd className="mt-2 text-sm leading-6 text-text">{founder.apps.map(app => <span key={app.name} className="block">{app.name}{app.note && <span className="text-muted"> · {app.note}</span>}</span>)}</dd>
        </div>}
        {founder.mrr && <div className="rounded-2xl border border-line bg-panel p-5">
          <dt className="text-xs uppercase tracking-[0.16em] text-dim">Reported revenue</dt>
          <dd className="mt-2 text-sm leading-6 text-text">
            <span className="block text-xl font-semibold">{formatMonthlyRevenue(founder.mrr)}<span className="text-sm font-normal text-muted"> / month, normalized</span></span>
            {founder.mrr.label} · {founder.mrr.asOf}.{' '}
            {founder.mrr.source && <a href={founder.mrr.source} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">Original claim ↗</a>}
            <span className="mt-1 block text-xs text-dim">Self-reported public figure, not audited. <Link href="/revenue-index" className="underline underline-offset-4 hover:text-text">See the Revenue Index</Link></span>
          </dd>
        </div>}
        {founder.exit && <div className="rounded-2xl border border-line bg-panel p-5">
          <dt className="text-xs uppercase tracking-[0.16em] text-dim">Exit</dt>
          <dd className="mt-2 text-sm leading-6 text-text">{founder.exit}</dd>
        </div>}
        {founder.tags.length > 0 && <div className="rounded-2xl border border-line bg-panel p-5">
          <dt className="text-xs uppercase tracking-[0.16em] text-dim">Known for</dt>
          <dd className="mt-2 flex flex-wrap gap-2">{founder.tags.map(tag => <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">{tag}</span>)}</dd>
        </div>}
      </dl>
      <p className="mt-4 text-sm text-muted">
        <a href={profile.url} rel="nofollow noopener" target="_blank" className="underline underline-offset-4 hover:text-text">{profile.label} ↗</a>
        {checked && <> · Research last checked {displayDate(checked)}</>}
      </p>
      <EvidenceGlance sources={sources} decisions={allDecisions.length} gaps={gaps.length} notes={notes.length} checked={checked} />

      {decisions.length > 0 && <>
        <h2 className="mt-14 text-2xl font-semibold tracking-tight">{person ? `${founder.name}’s playbook, by decision` : 'What the research says, by decision'}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Editorial summaries of public material, each with its source and its limits. They are not quotes, and they don’t prove current results.</p>
        <div className="mt-6 space-y-4">
          {decisions.map(decision => <article key={decision.question} className="rounded-2xl border border-line p-5">
            <h3 className="font-semibold leading-snug text-text">{decision.question}</h3>
            <p className="mt-2 text-[0.975rem] leading-7 text-[#d8d7d5]">{decision.guidance}</p>
            {decision.answerBoundary && <p className="mt-2 text-sm leading-6 text-dim"><span className="text-muted">Limit:</span> {decision.answerBoundary}</p>}
            <a href={decision.sourceUrl} rel="nofollow noopener" target="_blank" className="mt-3 inline-block text-sm text-sauce underline underline-offset-4">{decision.sourceTitle} ↗</a>
          </article>)}
        </div>
      </>}

      <PageTools tools={tools} heading={person ? `Tools for ${first}’s playbook` : 'Tools for this topic'} />
      {sources.length > 0 && <>
        <h2 className="mt-14 text-2xl font-semibold tracking-tight">Sources behind this AI mentor</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{sources.length} public {sources.length === 1 ? 'source' : 'sources'}, newest first. Labels show how far each one was checked.</p>
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {sources.slice(0, SOURCE_LIMIT).map(source => <li key={source.id + source.url} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <a href={source.url} rel="nofollow noopener" target="_blank" className="text-sm leading-6 text-text underline-offset-4 hover:underline">{source.title}</a>
            <span className="shrink-0 text-xs text-dim">{evidenceLabel(source)}{(source.publishedAt || source.checkedAt) && ' · ' + displayDate(source.publishedAt || source.checkedAt)}</span>
          </li>)}
        </ul>
        {sources.length > SOURCE_LIMIT && <p className="mt-3 text-sm text-muted">{sources.length - SOURCE_LIMIT} more sources are in the <Link href="/directory#connector" className="underline underline-offset-4 hover:text-text">research library</Link>. <Link href="/methodology" className="underline underline-offset-4 hover:text-text">How we check sources</Link></p>}
        {gaps.length > 0 && <p className="mt-4 text-sm leading-6 text-dim"><span className="text-muted">Evidence gaps:</span> {gaps.join(' ')}</p>}
      </>}

      {notes.length > 0 && <>
        <h2 className="mt-14 text-2xl font-semibold tracking-tight">Field notes featuring {person ? first : 'this mentor'}</h2>
        <ul className="mt-4 space-y-3">{notes.map(note => <li key={note.slug}>
          <Link href={'/blog/' + note.slug} className="text-sauce underline underline-offset-4">{note.title}</Link>
          <p className="mt-1 text-sm leading-6 text-muted">{note.summary}</p>
        </li>)}</ul>
      </>}

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {faq.map(item => <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">{item.question}<span aria-hidden="true" className="shrink-0 text-xl text-muted group-open:rotate-45">+</span></summary>
          <p className="pb-5 pr-6 text-sm leading-relaxed text-muted">{item.answer}</p>
        </details>)}
      </div>

      {similar.length > 0 && <>
        <h2 className="mt-14 text-2xl font-semibold tracking-tight">Similar mentors</h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{similar.map(other => <li key={other.slug} className="min-w-0">
          <Link href={'/chat/' + other.slug} className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:bg-panel">
            <Avatar src={other.avatar} name={other.name} size={40} accent={other.accent} />
            <span className="min-w-0"><span className="block truncate text-sm font-medium">{other.name}</span><span className="block truncate text-xs text-dim">{other.headline}</span></span>
          </Link>
        </li>)}</ul>
      </>}

      <p className="mt-12 text-xs leading-6 text-dim">
        Independent project, not affiliated with or endorsed by {founder.name}. Answers are AI-generated from public material and can be wrong.{' '}
        <Link href="/methodology" className="underline underline-offset-4 hover:text-text">How Sauce builds its mentors</Link>
      </p>
      <a href="#top" className="mt-6 inline-flex rounded-full bg-sauce px-4 py-2 text-sm font-medium text-bg">{person ? `Ask ${first}’s AI mentor` : 'Ask this AI mentor'} ↑</a>
    </div>
  </section>;
}
