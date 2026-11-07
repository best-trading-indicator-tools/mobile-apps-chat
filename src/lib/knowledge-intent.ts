import { knowledgeTokens, type KnowledgeQuery } from './knowledge';

// Resolve references conservatively. A concrete new question must not inherit an
// old campaign/topic merely because it shares a generic word such as "search".
const followupWords = new Set('and what would change changed your mind other experiment experiments should compare comparison this that those these with it how test measure decide decision evidence example examples more next why which one first second instead about tell give make practical plan do we i our could can you convince otherwise result results recommendation enough certain sure different option options long wait run stop know working prove proof stronger detail expand so'.split(' '));
export function resolvedKnowledgeQuery(input: KnowledgeQuery): KnowledgeQuery {
  const terms = knowledgeTokens(input.focus);
  const refersBack = /\b(?:this|that|those|these|it|your mind|more|next|instead|other|otherwise|second)\b|^(?:go on|continue)[.!?\s]*$/i.test(input.focus);
  const continuation = Boolean(input.previous) && input.focus.trim().length > 0 && input.focus.length <= 300
    && (refersBack || /^(?:why|how|what|which|should|can)\b/i.test(input.focus.trim()))
    && terms.every(term => followupWords.has(term) || ['continue', 'go'].includes(term));
  return { ...input, focus: continuation ? `${input.previous}\n${input.focus}` : input.focus, previous: '' };
}
