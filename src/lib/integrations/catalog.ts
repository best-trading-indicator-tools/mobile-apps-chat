import { PERSONA_ROSTER, personaExpertise, type Founder } from '@/lib/founders';
import { MODES } from '@/lib/modes';

export const SAUCE_ORIGIN = 'https://sauce-peach.vercel.app';
export const SAUCE_MCP_URL = `${SAUCE_ORIGIN}/mcp`;

export function personaCard(persona: Founder) {
  return {
    slug: persona.slug,
    name: persona.name,
    kind: persona.kind || 'founder',
    expertise: personaExpertise(persona),
    bio: persona.bio,
    products: persona.apps,
    topics: persona.tags,
    url: `${SAUCE_ORIGIN}/chat/${persona.slug}`,
    sourceCount: persona.sources.length,
  };
}

export function listPersonas(query = '', kind?: 'founder' | 'expert') {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const personas = PERSONA_ROSTER.filter(persona => {
    if (kind && (persona.kind || 'founder') !== kind) return false;
    const searchable = [persona.name, persona.slug, persona.handle, personaExpertise(persona), persona.bio,
      ...persona.tags, ...persona.apps.map(app => app.name)].join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term));
  }).map(personaCard);
  return {
    personas,
    total: personas.length,
    modes: MODES.map(({ id, label, blurb }) => ({ id, label, description: blurb })),
    note: 'Independent AI personas based on curated public research. Source counts are links, not independently verified results. Select mentors by relevant expertise, not fame or revenue.',
  };
}
