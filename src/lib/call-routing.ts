import type { Founder } from './founders';

export type CallRecipient = 'auto' | 'team' | string;
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, ' ').replace(/[-_]/g, ' ');
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Routing stays local: no extra paid model call, and only people in this call can answer. */
export function callRespondents(text: string, people: Pick<Founder, 'slug' | 'name' | 'handle'>[], focused: string, recipient: CallRecipient = 'auto'): string[] {
  const slugs = people.map(person => person.slug);
  if (!slugs.length) return [];
  if (recipient === 'team') return slugs;
  if (recipient !== 'auto' && slugs.includes(recipient)) return [recipient];
  const input = normalize(text).replace(/\s+/g, ' ').trim();
  // Require an address/request, not a casual mention of "my team" or "everyone".
  const wholeTeam = /^(?:(?:hey|okay|ok|please|bon|alors)[,!.]?\s+)?(?:everyone|everybody|guys|all of you|whole team|team|tout le monde|toute l equipe|vous (?:deux|trois|tous)|tous les (?:deux|trois))(?=\s*[,.?!:;]|\s+(?:please|can|could|would|review|help|tell|give|what|how|your|que|qu |quel|votre|vos|aidez|dites|donnez|repondez)\b)/.test(input)
    || /\b(?:ask|hear from|answer from|answers from|thoughts from|question for) (?:the )?(?:whole team|everyone|all of you|each of you|all (?:two|three|four) of you)\b/.test(input)
    || /\b(?:demande a|avis de|reponse de|repondez|qu en pensez vous) (?:toute l equipe|tout le monde|vous tous|tous les trois)\b/.test(input)
    || /\b(?:what do|what would) (?:you all|all of you|each of you)\b/.test(input);
  const negatedTeam = /\b(?:don t|do not|not|no need to|pas|ne|sans)\b.{0,45}\b(?:team|everyone|everybody|all of you|equipe|tout le monde|tous)\b/.test(input);
  if (wholeTeam && !negatedTeam) return slugs;
  const named = people.filter(person => {
    const first = person.name.split(' ')[0];
    const uniqueFirst = people.filter(p => normalize(p.name.split(' ')[0]) === normalize(first)).length === 1;
    // ASR commonly spells Marc as Mark. Only accept it when it cannot name another participant.
    const markAvailable = !people.some(p => p.slug !== person.slug && normalize(p.name.split(' ')[0]) === 'mark');
    const aliases = [person.name, person.slug, person.handle || '', ...(uniqueFirst ? [first] : []), ...(person.slug === 'marc-louvion' ? ['Marc Lou', ...(uniqueFirst && markAvailable ? ['Mark'] : [])] : [])].filter(Boolean).map(normalize);
    return aliases.some(alias => {
      const name = escape(alias);
      return new RegExp(`(?:^|[.!?]\\s*|\\b(?:ask|hey|and you|et toi|demande a|question pour)\\s+)@?${name}(?=\\s*[,?:!]|\\s+(?:can|could|would|what|how|help|tell|please|tu|vous|peux|pourrais|aide|dis|qu |que |comment|ton avis|your take)\\b|$)`).test(input)
        || new RegExp(`(?:[,;]|what do you think|what about you|(?:same )?question for(?: you)?|et toi|ton avis)\\s*@?${name}\\s*[?!.]?$`).test(input);
    });
  });
  return named.length ? named.map(person => person.slug) : [slugs.includes(focused) ? focused : slugs[0]];
}
