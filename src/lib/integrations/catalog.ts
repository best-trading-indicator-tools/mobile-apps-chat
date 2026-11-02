import { PERSONA_ROSTER, personaExpertise, type Founder } from '@/lib/founders';
import { MODES } from '@/lib/mode-catalog';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '@/lib/persona-discovery';

export const SAUCE_ORIGIN = 'https://gimmethesauce.com';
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
    sourceCount: persona.library?.length || persona.sources.length,
  };
}

export function listPersonas(query = '', kind?: 'founder' | 'expert') {
  const directory = PERSONA_ROSTER.map(persona => {
    const entry = discoveryPersona(persona);
    return { ...entry, bestFor: `${entry.bestFor} ${persona.bio} ${persona.slug}` };
  });
  const matches = new Set(filterPersonas(directory, { ...DEFAULT_PERSONA_FILTERS, q: query, kind: kind || 'all' }).map(persona => persona.slug));
  const personas = PERSONA_ROSTER.filter(persona => matches.has(persona.slug)).map(personaCard);
  return {
    personas,
    total: personas.length,
    modes: MODES.map(({ id, label, blurb }) => ({ id, label, description: blurb })),
    note: 'Independent AI personas based on curated public research. Source counts are links, not independently verified results. Select mentors by relevant expertise, not fame or revenue.',
  };
}
