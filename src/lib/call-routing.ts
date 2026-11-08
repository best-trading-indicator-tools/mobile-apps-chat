import { instructionText } from './conversation-instructions';
import type { Founder } from './founders';

export type CallRecipient = 'auto' | 'team' | string;
type Mentor = Pick<Founder, 'slug' | 'name' | 'handle'>;
const normalizeText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const normalizeSpeech = (text: string) => normalizeText(text).replace(/[’']/g, ' ').replace(/[-_]/g, ' ');
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Routing stays local: no extra paid model call, and only people in this call can answer. */
export function callRespondents(text: string, people: Mentor[], focused: string, recipient: CallRecipient = 'auto'): string[] {
  const input = normalizeSpeech(instructionText(text)).replace(/\s+/g, ' ').trim();
  const { named, excluded } = addressedMentors(input, people, 'voice');
  const slugs = people.map(person => person.slug).filter(slug => !excluded.has(slug));
  if (!slugs.length) return [];
  // A spoken address chooses this question's speakers, even when Whole team stays selected.
  if (named.length) return named;
  // Require an address/request, not a casual mention of "my team" or "everyone".
  const wholeTeam = /^(?:(?:hey|okay|ok|please|bon|alors)[,!.]?\s+)?(?:everyone|everybody|guys|all of you|whole team|team|tout le monde|toute l equipe|vous (?:deux|trois|tous)|tous les (?:deux|trois))(?=\s*[,.?!:;]|\s+(?:please|can|could|would|review|help|tell|give|what|how|your|que|qu |quel|votre|vos|aidez|dites|donnez|repondez)\b)/.test(input)
    || /\b(?:ask|hear from|answer from|answers from|thoughts from|question for) (?:the )?(?:whole team|everyone|all of you|each of you|all (?:two|three|four) of you)\b/.test(input)
    || /\b(?:demande a|avis de|reponse de|repondez|qu en pensez vous) (?:toute l equipe|tout le monde|vous tous|tous les trois)\b/.test(input)
    || /\b(?:what do|what would) (?:you all|all of you|each of you)\b/.test(input);
  const negatedTeam = /\b(?:don t|do not|not|no need to|pas|ne|sans)\b.{0,45}\b(?:team|everyone|everybody|all of you|equipe|tout le monde|tous)\b/.test(input);
  if (wholeTeam && !negatedTeam) return slugs;
  if (/^(?:thanks|thank you|merci) (?:everyone|everybody|team|all|tout le monde)\b/.test(input)
    || /\b(?:everyone|whole team|tout le monde|toute l equipe) (?:except|sauf)\b/.test(input)) return slugs;
  if (recipient === 'team' && !negatedTeam && !briefThanks(input)) return slugs;
  if (recipient !== 'auto' && slugs.includes(recipient)) return [recipient];
  return [slugs.includes(focused) ? focused : slugs[0]];
}

/** A typed address applies to one message; an unaddressed message goes to the team. */
function briefThanks(text: string) {
  return /^(?:thanks|thank you|thx|merci)(?: (?:man|mate|bro|mec|beaucoup|a lot))?[.!\s🙏]*$/u.test(text);
}

export function chatRespondents(text: string, people: Mentor[], lastSpeaker?: string): string[] {
  const team = people.map(person => person.slug);
  const input = normalizeText(instructionText(text)).trim();
  const { named, excluded } = addressedMentors(input, people, 'text');
  if (named.length) return named;
  const eligible = team.filter(slug => !excluded.has(slug));
  if (eligible.length && briefThanks(input)) return [lastSpeaker && eligible.includes(lastSpeaker) ? lastSpeaker : eligible[0]];
  return eligible;
}

/** Recognize address lists, not names mentioned in the subject of a question. */
function addressedMentors(input: string, people: Mentor[], channel: 'text' | 'voice') {
  const normalize = channel === 'voice' ? normalizeSpeech : normalizeText;
  const owners = new Map<string, Set<string>>();
  for (const person of people) {
    const first = person.name.split(' ')[0];
    const uniqueFirst = people.filter(p => normalize(p.name.split(' ')[0]) === normalize(first)).length === 1;
    // ASR commonly spells Marc as Mark. Only accept it when it cannot name another participant.
    const markAvailable = !people.some(p => p.slug !== person.slug && normalize(p.name.split(' ')[0]) === 'mark');
    const aliases = [person.name, person.slug, person.handle || '', ...(uniqueFirst ? [first] : []), ...(person.slug === 'marc-louvion' ? ['Marc Lou', ...(channel === 'voice' && uniqueFirst && markAvailable ? ['Mark'] : [])] : [])].filter(Boolean).map(normalize);
    for (const alias of aliases) {
      const matches = owners.get(alias) || new Set<string>();
      matches.add(person.slug); owners.set(alias, matches);
    }
  }
  const aliases = new Map([...owners].filter(([, slugs]) => slugs.size === 1).map(([alias, slugs]) => [alias, [...slugs][0]]));
  const excluded = new Set<string>();
  if (!aliases.size) return { named: [], excluded };
  // Longest first keeps "Marc Louvion" together instead of stopping at "Marc".
  const alias = `(?:${[...aliases.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')})`;
  const name = `@?${alias}`;
  const separator = '(?:\\s*,\\s*(?:(?:and|et|then|puis)\\s+)?|\\s+(?:and|et|then|puis)\\s+|\\s*&\\s*)';
  const list = `(${name}(?:${separator}${name})*)`;
  const namesIn = (value: string) => [...value.matchAll(new RegExp(name, 'g'))].map(m => aliases.get(m[0].replace(/^@/, ''))!);
  const exclusion = new RegExp(`\\b(?:except|excluding|sauf|without|sans|(?:do not|don.t|don t|ne pas) (?:ask|invite|include|demander a))\\s+${list}(?![\\p{L}\\p{N}_-])`, 'gu');
  input = input.replace(exclusion, (_clause, list: string) => {
    for (const slug of namesIn(list)) excluded.add(slug);
    return ' ';
  }).trim();
  const patterns = [
    new RegExp(`(?:^|[;.!?]\\s*)(?:only|just|seulement|uniquement)\\s+${list}(?![\\p{L}\\p{N}_-])`, 'gu'),
    new RegExp(`(?:^|[;.!?]\\s*)${list}\\s+(?:only|seulement|uniquement)\\b`, 'g'),
    // Casual direct addresses often have no comma, especially in transcripts.
    new RegExp(`^${list}\\s+(?:(?:thanks|thank you|cheers|merci|thx|ty|good point|got it|appreciate it|bien vu)\\b)`, 'g'),
    new RegExp(`^(?:thanks|thank you|cheers|merci|thx|ty)\\s+${list}(?=\\s*[,!.?]|$)`, 'g'),
    new RegExp(`(?:^|[.!?]\\s*|\\b(?:ask|hey|hi|hello|okay|ok|salut|bonjour|and you|et toi|demande a|question pour)\\s*[,!:]?\\s+)${list}(?=\\s*[,.?:!;]|\\s+(?:can|could|would|what|how|help|tell|please|tu|vous|peux|pourrais|aide|dis|qu|que|comment|ton avis|your take)\\b|$)`, 'g'),
    new RegExp(`(?:[,;]|\\b(?:what do you think|what about you|(?:same )?question for(?: you)?|et toi|ton avis))\\s*${list}\\s*[?!.]?$`, 'g'),
  ];
  if (channel === 'text') {
    // A typed tag is explicit anywhere in the message. Match the entire token.
    patterns.push(new RegExp(`(?:^|[\\s(,:;])(@${alias})(?![\\p{L}\\p{N}_-])`, 'gu'));
    // Greetings and requests for a particular person need no comma after the name.
    patterns.push(new RegExp(`\\b(?:hey|hi|hello|salut|bonjour|ask|hear from|(?:thoughts|feedback|input) from|question for|over to|can|could|would)\\s*[,!:]?\\s+${list}(?![\\p{L}\\p{N}_-])`, 'gu'));
    // A message can give separate assignments: "Karol, review this; Ilias, check SEO."
    patterns.push(new RegExp(`(?:^|[;\\n]|\\b(?:and|then))\\s*${list}(?=\\s*[,:]|\\s+(?:review|check|explain|answer|give|write|suggest|roast|share|take a look|do you|any|thoughts)\\b)`, 'g'));
    patterns.push(new RegExp(`(?:^|\\s)${list}(?=[’']s\\s+(?:take|feedback|opinion|advice|thoughts)\\b|\\s+to\\s+(?:answer|reply|weigh in|chime in)\\b)`, 'g'));
  }
  const addresses = patterns.flatMap(pattern => [...input.matchAll(pattern)]).sort((a, b) => a.index - b.index);
  const ordered = addresses.flatMap(address => [...address[1].matchAll(new RegExp(name, 'g'))].map(match => aliases.get(match[0].replace(/^@/, ''))!));
  return { named: [...new Set(ordered)].filter(slug => !excluded.has(slug)), excluded };
}
