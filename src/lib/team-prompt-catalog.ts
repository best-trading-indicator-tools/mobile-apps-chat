import { getFounder } from './founders';
import { PROMPT_EXAMPLES } from './integrations/prompt-examples';
import { teamStarterHref, type TeamStarter } from './team-starters';

const LANDING_ORDER = ['indie-shark-tank', 'launch-team', 'ugc-growth-team', 'price-experiment', 'retention-rescue', 'acquisition-review'];

// Free pages that go deeper on each goal: the playbook first, then the most useful template, examples or benchmark.
const GO_DEEPER: Record<string, { label: string; href: string }[]> = {
  'indie-shark-tank': [{ label: 'Bootstrapping playbook', href: '/playbooks/bootstrapping' }, { label: 'Revenue Index', href: '/revenue-index' }, { label: 'Founder questions', href: '/questions' }],
  'launch-team': [{ label: 'Organic growth playbook', href: '/playbooks/organic-growth' }, { label: 'Video ad template', href: '/templates/video-ads' }, { label: 'This week’s trends', href: '/trends' }],
  'ugc-growth-team': [{ label: 'UGC playbook', href: '/playbooks/ugc' }, { label: 'Creator brief template', href: '/templates/ugc-creator-brief' }, { label: 'Creator deal calculator', href: '/tools/creator-deal' }],
  'paywall-team': [{ label: 'Paywall template', href: '/templates/paywall' }, { label: '331 real paywalls', href: '/paywalls' }, { label: 'Check your conversion', href: '/benchmarks/check' }],
  'price-experiment': [{ label: 'Paywall examples', href: '/paywalls' }, { label: 'Check your conversion', href: '/benchmarks/check' }],
  'retention-rescue': [{ label: 'Retention playbook', href: '/playbooks/subscriptions' }, { label: 'Trial cancellation benchmarks', href: '/benchmarks/trial-cancellation-rate' }, { label: 'Churn → lifetime', href: '/tools/churn-to-lifetime' }],
  'acquisition-review': [{ label: 'Paid acquisition playbook', href: '/playbooks/paid-acquisition' }, { label: 'Meta ads benchmarks', href: '/benchmarks/meta-ads' }, { label: 'Ads → Payback', href: '/tools/ads-to-payback' }],
};

// Resolve portraits and names on the server; the interactive section receives only six small teams.
export function websiteTeamPrompts(ids = LANDING_ORDER) {
  return ids.map(id => {
    const example = PROMPT_EXAMPLES.find(item => item.id === id);
    if (!example?.chat || example.chat.roles.length !== example.mentors.length) throw new Error(`Invalid website team: ${id}`);
    const people = example.mentors.map(slug => {
      const founder = getFounder(slug);
      if (!founder) throw new Error(`Unknown team mentor: ${slug}`);
      return { slug, name: founder.name, avatar: founder.avatar, accent: founder.accent };
    });
    const draft = [example.chat.question, people.map((person, index) => `${person.name}: ${example.chat!.roles[index]}`).join('\n'), example.chat.outcome, `${example.chat.context}: [add context].`].join('\n\n');
    const starter: TeamStarter = { id, title: example.label, mentors: example.mentors, draft };
    return { ...starter, ...example.chat, people, href: teamStarterHref(example), deeper: GO_DEEPER[id] ?? [] };
  });
}

export function teamStartersFor(slug: string): TeamStarter[] {
  // Previously featured teams still open from their original shared links.
  return websiteTeamPrompts(PROMPT_EXAMPLES.filter(example => example.chat && example.mentors[0] === slug).map(example => example.id))
    .map(({ id, title, mentors, draft }) => ({ id, title, mentors, draft }));
}
