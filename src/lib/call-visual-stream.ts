import { splitReply } from './chat-followups';
import type { CallVisual } from './call-visual';

type ReplyEvent = { type: 'delta'; text: string } | { type: 'call-visual'; visual: CallVisual } | { type: 'call-display'; markdown: string };

/** Written replies keep their existing stream. For a call, only the reviewed explanation reaches speech. */
export async function* chatReplyEvents(deltas: AsyncIterable<string>, choices?: CallVisual[]): AsyncGenerator<ReplyEvent> {
  if (!choices) {
    for await (const text of deltas) yield { type: 'delta', text };
    return;
  }
  let final = '';
  for await (const chunk of deltas) final += chunk;
  const { text, followups } = splitReply(final);
  const display = /<display\s*>/i.exec(text);
  const explanation = display ? text.slice(0, display.index) : text;
  const appendix = display ? text.slice(display.index + display[0].length).split(/<\/display\s*>/i)[0].trim() : '';
  // If the model omitted the wrapper, a standalone chart, table, image or source link still belongs on screen.
  const unwrapped = /(?:^|\n)[ \t]*(?=\||```|!\[|\[[^\]\n]+\]\(https?:)/m.exec(explanation);
  const markdown = [unwrapped ? explanation.slice(unwrapped.index) : '', appendix].filter(Boolean).join('\n\n').trim();
  let visual: CallVisual | undefined;
  const speech = (unwrapped ? explanation.slice(0, unwrapped.index) : explanation)
    .replace(/\[\[([\s\S]*?)(\]\]|$)/g, (_cue, body: string, end: string) => {
      const match = end && /^show:(\d+)$/.exec(body);
      if (match) visual ??= choices[Number(match[1]) - 1];
      return '';
    }).trim();
  if (!speech) throw new Error('The mentor returned no spoken explanation. Try this reply again.');
  if (visual) yield { type: 'call-visual', visual };
  if (markdown) yield { type: 'call-display', markdown };
  yield { type: 'delta', text: speech };
  if (followups.length) yield { type: 'delta', text: '\n<followups>' + followups.join('||') + '</followups>' };
}
