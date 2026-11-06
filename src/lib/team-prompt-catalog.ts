import { getFounder } from './founders';
import { PROMPT_EXAMPLES } from './integrations/prompt-examples';
import { teamStarterHref, type TeamStarter } from './team-starters';

const LANDING_ORDER = ['indie-shark-tank', 'launch-team', 'ugc-growth-team', 'paywall-team', 'retention-rescue', 'acquisition-review'];

// Resolve portraits and names on the server; the interactive section receives only six small teams.
export function websiteTeamPrompts() {
  return LANDING_ORDER.map(id => {
    const example = PROMPT_EXAMPLES.find(item => item.id === id);
    if (!example?.chat || example.chat.roles.length !== example.mentors.length) throw new Error(`Invalid website team: ${id}`);
    const people = example.mentors.map(slug => {
      const founder = getFounder(slug);
      if (!founder) throw new Error(`Unknown team mentor: ${slug}`);
      return { slug, name: founder.name, avatar: founder.avatar, accent: founder.accent };
    });
    const draft = [example.chat.question, people.map((person, index) => `${person.name}: ${example.chat!.roles[index]}`).join('\n'), example.chat.outcome, `${example.chat.context}: [add context].`].join('\n\n');
    const starter: TeamStarter = { id, title: example.label, mentors: example.mentors, draft };
    return { ...starter, ...example.chat, people, href: teamStarterHref(example) };
  });
}

export function teamStartersFor(slug: string): TeamStarter[] {
  return websiteTeamPrompts().filter(example => example.mentors[0] === slug)
    .map(({ id, title, mentors, draft }) => ({ id, title, mentors, draft }));
}
