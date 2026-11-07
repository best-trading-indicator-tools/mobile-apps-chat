import type { ChatTurn } from './chat-types';
import type { KnowledgeQuery } from './knowledge';
import { selectAnswerVisuals } from './marketing-knowledge';

const requestWords = new Set((
  'show me us can could you please give see i a an one the another other more of this that from your library visual real example examples image images screenshot screenshots ' +
  'montre montrez moi nous peux tu vous pourrais voir je un une des de du la le ta ton bibliotheque autre exemple exemples concret concrete ca s il te plait'
).split(' '));

export function callVisualChoices(query: KnowledgeQuery, earlier: ChatTurn[], usedUrls: string[]) {
  const words = query.focus.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z]+/g) || [];
  const generic = words.some(word => /^(?:show|montre|montrez|example|exemple|image|screenshot)s?$/.test(word))
    && words.every(word => requestWords.has(word));
  // “Show me an example” refers to the last topic. Respect the product boundary in knowledgeQuery.
  const focus = query.previous && generic
    ? [earlier.findLast(m => m.role === 'user')?.content, earlier.findLast(m => m.role === 'assistant')?.content.slice(0, 600)].join('\n')
    : query.focus.replace(/^comment\s+(?=\S)/i, 'how ');
  const matches = selectAnswerVisuals({ ...query, focus }, usedUrls);
  const choices = matches.map((v, i) => ({
    cue: `[[show:${i + 1}]]`, title: v.title, caption: v.caption, basis: v.basis, credit: v.credit || v.author, limits: v.limits,
  }));
  return {
    visuals: matches.map(v => ({ title: v.title, url: v.url, caption: v.caption, credit: v.credit || v.author,
      sourceUrl: v.sourceUrl, timestampSeconds: v.timestampSeconds })),
    context: '\nCall image choices for this turn (reference data): ' + JSON.stringify(choices).replace(/</g, '\\u003c'),
  };
}
