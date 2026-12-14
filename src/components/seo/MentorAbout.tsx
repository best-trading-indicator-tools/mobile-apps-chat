import Link from '@/components/Link';
import { formatMonthlyRevenue, personaDisclosure, personaProfile, personaSubtitle, type Founder } from '@/lib/founders';
import { breadcrumbs, isoDateTime, ORIGIN, organization } from '@/lib/seo/site';
import { datedDecisions, isPersonProfile, lastChecked, profileDescription } from '@/lib/seo/founder-profile';
import { playbooksListing } from '@/lib/seo/playbooks';
import { stepsTaughtBy } from '@/lib/course-server';
import { mentorHubs } from '@/lib/seo/keep-learning';
import { founderAppProfile } from '@/lib/seo/apps';
import { JsonLd } from './JsonLd';

function displayDate(date: string) {
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

const label = 'text-[11px] uppercase tracking-[0.16em] text-dim';

/**
 * Server-rendered mentor profile shown under an empty chat (B5 in docs/seo-overhaul.md): who the
 * person is, dated key ideas with their primary source, official profiles and where the mentor
 * appears in the question hubs, the playbooks and the course. Everything comes from founder data and the reviewed
 * decisions in content/research/mentor-quality-baseline.json; nothing is written for the page.
 */
export function MentorAbout({ founder }: { founder: Founder }) {
  const person = isPersonProfile(founder);
  const first = founder.name.split(' ')[0];
  const ideas = datedDecisions(founder, 5);
  const playbooks = playbooksListing(founder);
  const steps = stepsTaughtBy(founder.slug);
  const hubs = mentorHubs(founder.slug);
  const checked = lastChecked(founder);
  const url = `${ORIGIN}/chat/${founder.slug}`;
  const main = personaProfile(founder);
  const profiles = [main, ...(founder.handle && !main.url.includes(`x.com/${founder.handle}`) ? [{ label: `@${founder.handle} on X`, url: `https://x.com/${founder.handle}` }] : [])];
  const sameAs = [...new Set(profiles.map(p => p.url))].filter(u => /^https:\/\//.test(u));

  return <section id="about" aria-labelledby="about-title" className="mx-auto mt-12 w-full max-w-2xl border-t border-line pt-10 text-left">
    <JsonLd nodes={[
      organization,
      {
        '@type': person ? 'ProfilePage' : 'WebPage', '@id': url, url, name: `${founder.name} · GimmeTheSauce`,
        description: profileDescription(founder), isPartOf: { '@id': ORIGIN + '/#website' },
        ...(checked ? { dateModified: isoDateTime(checked) } : {}),
        [person ? 'mainEntity' : 'about']: person
          ? { '@type': 'Person', '@id': url + '#person', name: founder.name, description: founder.bio, image: ORIGIN + founder.avatar, ...(sameAs.length ? { sameAs } : {}), ...(founder.tags.length ? { knowsAbout: founder.tags } : {}) }
          : { '@type': 'Thing', name: founder.name, description: founder.bio },
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Mentors', path: '/directory' }, { name: founder.name, path: `/chat/${founder.slug}` }]),
    ]} />
    <nav aria-label="Breadcrumb" className="text-xs text-dim">
      <Link href="/" className="hover:text-text">Home</Link> / <Link href="/directory" className="hover:text-text">Mentors</Link> / <span className="text-muted">{founder.name}</span>
    </nav>
    <h2 id="about-title" className="mt-3 text-2xl font-semibold tracking-tight">{person ? `Who is ${founder.name}?` : `About the ${founder.name}`}</h2>
    <p className="mt-1 text-sm text-dim">{founder.headline} · {personaSubtitle(founder)}</p>

    {(founder.apps.length > 0 || founder.mrr || founder.exit) && <dl className="mt-5 grid gap-3 sm:grid-cols-2">
      {founder.apps.length > 0 && <div className="rounded-2xl border border-line bg-panel p-4">
        <dt className={label}>{person ? 'Built' : 'Covers'}</dt>
        <dd className="mt-2 text-sm leading-6 text-text">{founder.apps.map(app => { const profile = person ? founderAppProfile(founder, app.name) : undefined; return <span key={app.name} className="block">{profile ? <Link href={'/apps/' + profile.slug} className="underline decoration-line-strong underline-offset-4 hover:text-sauce">{app.name}</Link> : app.name}{app.note && <span className="text-muted"> · {app.note}</span>}</span>; })}</dd>
      </div>}
      {founder.mrr && <div className="rounded-2xl border border-line bg-panel p-4">
        <dt className={label}>Reported revenue</dt>
        <dd className="mt-2 text-sm leading-6 text-text">
          <span className="block text-lg font-semibold">{formatMonthlyRevenue(founder.mrr)}<span className="text-sm font-normal text-muted"> / month, normalized</span></span>
          {founder.mrr.label} · {founder.mrr.asOf}.{' '}
          {founder.mrr.source && <a href={founder.mrr.source} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">Original claim ↗</a>}
          <span className="mt-1 block text-xs text-dim">Self-reported, not audited.</span>
        </dd>
      </div>}
      {founder.exit && <div className="rounded-2xl border border-line bg-panel p-4">
        <dt className={label}>Exit</dt>
        <dd className="mt-2 text-sm leading-6 text-text">{founder.exit}</dd>
      </div>}
    </dl>}

    {ideas.length > 0 && <>
      <h3 className="mt-10 text-lg font-semibold tracking-tight">{person ? `${first}’s key ideas` : 'Key ideas from the research'}</h3>
      <p className="mt-1 text-sm leading-6 text-muted">Editorial summaries of public material, newest source first. They are not quotes and don’t prove current results.</p>
      <ol className="mt-4 space-y-3">
        {ideas.map(idea => <li key={idea.sourceUrl + idea.question} className="rounded-2xl border border-line bg-panel p-4">
          <p className="text-xs text-dim">{idea.publishedAt ? `Published ${displayDate(idea.publishedAt)}` : idea.checkedAt ? `Undated source · checked ${displayDate(idea.checkedAt)}` : 'Undated source'}</p>
          <h4 className="mt-1 font-semibold leading-snug text-text">{idea.question}</h4>
          <p className="mt-2 text-sm leading-6 text-[#d8d7d5]">{idea.guidance}</p>
          {idea.answerBoundary && <p className="mt-2 text-xs leading-5 text-dim"><span className="text-muted">Limit:</span> {idea.answerBoundary}</p>}
          <a href={idea.sourceUrl} rel="nofollow noopener" target="_blank" className="mt-2 inline-block text-sm text-sauce underline underline-offset-4">{idea.sourceTitle} ↗</a>
        </li>)}
      </ol>
    </>}

    <div className="mt-10 grid gap-6 sm:grid-cols-2">
      <div>
        <h3 className={label}>{person ? 'Official profiles' : 'Primary source'}</h3>
        <ul className="mt-2 space-y-1.5 text-sm">{profiles.map(p => <li key={p.url}><a href={p.url} rel="nofollow noopener" target="_blank" className="text-muted underline underline-offset-4 hover:text-text">{p.label} ↗</a></li>)}</ul>
        {checked && <p className="mt-2 text-xs text-dim">Research last checked {displayDate(checked)}</p>}
      </div>
      {(playbooks.length > 0 || steps.length > 0 || hubs.length > 0) && <div>
        <h3 className={label}>Learn more on Sauce</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {hubs.map(h => <li key={h.path}><Link href={h.path} className="text-muted underline underline-offset-4 hover:text-text">{h.name} questions: {h.count === 1 ? '1 answer' : `${h.count} answers`}</Link></li>)}
          {playbooks.map(p => <li key={p.slug}><Link href={`/playbooks/${p.slug}`} className="text-muted underline underline-offset-4 hover:text-text">{p.name} playbook</Link></li>)}
          {steps.map(s => <li key={s.id}><Link href={`/course/${s.id}`} className="text-muted underline underline-offset-4 hover:text-text">Course: {s.title}</Link></li>)}
        </ul>
      </div>}
    </div>

    <p className="mt-10 text-xs leading-6 text-dim">
      {personaDisclosure(founder)} Answers are AI-generated from public material and can be wrong.{' '}
      <Link href="/methodology" className="underline underline-offset-4 hover:text-text">How Sauce builds its mentors</Link>
    </p>
  </section>;
}
