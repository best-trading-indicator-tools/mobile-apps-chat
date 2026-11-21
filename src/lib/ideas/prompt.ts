// Client-safe: builds the question that opens the mentor team chat from an idea's own facts.
// Facts are built by code in ./index.ts; the visitor's angle is their own words.

export const IDEA_PROMPT_MAX = 600; // TEAM_ROAST_MAX_LENGTH

export function buildIdeaPrompt(idea: { title: string; angle: string; facts: string[] }, angle = '', max = IDEA_PROMPT_MAX): string {
  const mine = angle.trim().replace(/\s+/g, ' ').slice(0, 280);
  const end = (t: string) => /[.!?]$/.test(t) ? t : t + '.';
  const tail = ' What is the weakest assumption, and what should I test first?';
  let text = `Roast my angle on this app idea before I build it: ${idea.title}. My angle: ${end(mine || idea.angle)}`;
  let first = true;
  for (const fact of idea.facts.slice(0, 3)) {
    const add = (first ? ' Receipts from gimmethesauce.com/ideas:' : '') + ' ' + fact;
    if ((text + add + tail).length > max) continue;
    text += add; first = false;
  }
  return (text + tail).slice(0, max);
}
