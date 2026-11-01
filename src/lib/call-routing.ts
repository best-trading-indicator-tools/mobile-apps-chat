import type { Founder } from './founders';

export type CallRecipient = 'auto' | 'team' | string;
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, ' ').replace(/[-_]/g, ' ');
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Routing stays local: no extra paid model call, and only people in this call can answer. */
export function callRespondents(text: string, people: Pick<Founder, 'slug' | 'name' | 'handle'>[], focused: string, recipient: CallRecipient = 'auto'): string[] {
  const slugs = people.map(person => person.slug);
  if (!slugs.length) return [];
  const input = normalize(text).replace(/\s+/g, ' ').trim();
  const named = addressedMentors(input, people);
  // A spoken address chooses this question's speakers, even when Whole team stays selected.
  if (named.length) return named;
  // Require an address/request, not a casual mention of "my team" or "everyone".
  const wholeTeam = /^(?:(?:hey|okay|ok|please|bon|alors)[,!.]?\s+)?(?:everyone|everybody|guys|all of you|whole team|team|tout le monde|toute l equipe|vous (?:deux|trois|tous)|tous les (?:deux|trois))(?=\s*[,.?!:;]|\s+(?:please|can|could|would|review|help|tell|give|what|how|your|que|qu |quel|votre|vos|aidez|dites|donnez|repondez)\b)/.test(input)
    || /\b(?:ask|hear from|answer from|answers from|thoughts from|question for) (?:the )?(?:whole team|everyone|all of you|each of you|all (?:two|three|four) of you)\b/.test(input)
    || /\b(?:demande a|avis de|reponse de|repondez|qu en pensez vous) (?:toute l equipe|tout le monde|vous tous|tous les trois)\b/.test(input)
    || /\b(?:what do|what would) (?:you all|all of you|each of you)\b/.test(input);
  const negatedTeam = /\b(?:don t|do not|not|no need to|pas|ne|sans)\b.{0,45}\b(?:team|everyone|everybody|all of you|equipe|tout le monde|tous)\b/.test(input);
  if (wholeTeam && !negatedTeam) return slugs;
  if (recipient === 'team') return slugs;
  if (recipient !== 'auto' && slugs.includes(recipient)) return [recipient];
  return [slugs.includes(focused) ? focused : slugs[0]];
}

/** Recognize address lists, not names mentioned in the subject of a question. */
function addressedMentors(input: string, people: Pick<Founder, 'slug' | 'name' | 'handle'>[]): string[] {
  const owners = new Map<string, Set<string>>();
  for (const person of people) {
    const first = person.name.split(' ')[0];
    const uniqueFirst = people.filter(p => normalize(p.name.split(' ')[0]) === normalize(first)).length === 1;
    // ASR commonly spells Marc as Mark. Only accept it when it cannot name another participant.
    const markAvailable = !people.some(p => p.slug !== person.slug && normalize(p.name.split(' ')[0]) === 'mark');
    const aliases = [person.name, person.slug, person.handle || '', ...(uniqueFirst ? [first] : []), ...(person.slug === 'marc-louvion' ? ['Marc Lou', ...(uniqueFirst && markAvailable ? ['Mark'] : [])] : [])].filter(Boolean).map(normalize);
    for (const alias of aliases) {
      const matches = owners.get(alias) || new Set<string>();
      matches.add(person.slug); owners.set(alias, matches);
    }
  }
  const aliases = new Map([...owners].filter(([, slugs]) => slugs.size === 1).map(([alias, slugs]) => [alias, [...slugs][0]]));
  if (!aliases.size) return [];
  // Longest first keeps "Marc Louvion" together instead of stopping at "Marc".
  const name = `@?(?:${[...aliases.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')})`;
  const separator = '(?:\\s*,\\s*(?:(?:and|et|then|puis)\\s+)?|\\s+(?:and|et|then|puis)\\s+|\\s*&\\s*)';
  const list = `(${name}(?:${separator}${name})*)`;
  const patterns = [
    new RegExp(`(?:^|[.!?]\\s*|\\b(?:ask|hey|hi|hello|okay|ok|salut|bonjour|and you|et toi|demande a|question pour)\\s*[,!:]?\\s+)${list}(?=\\s*[,.?:!;]|\\s+(?:can|could|would|what|how|help|tell|please|tu|vous|peux|pourrais|aide|dis|qu|que|comment|ton avis|your take)\\b|$)`, 'g'),
    new RegExp(`(?:[,;]|\\b(?:what do you think|what about you|(?:same )?question for(?: you)?|et toi|ton avis))\\s*${list}\\s*[?!.]?$`, 'g'),
  ];
  const addresses = patterns.flatMap(pattern => [...input.matchAll(pattern)]).sort((a, b) => a.index - b.index);
  const ordered = addresses.flatMap(address => [...address[1].matchAll(new RegExp(name, 'g'))].map(match => aliases.get(match[0].replace(/^@/, ''))!));
  return [...new Set(ordered)];
}
