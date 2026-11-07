import type { CallVisual } from './call-visual';

type ReplyEvent = { type: 'delta'; text: string } | { type: 'call-visual'; visual: CallVisual };

/** A display cue can span several provider deltas. Only plain text reaches the captions and speech engine. */
export async function* chatReplyEvents(deltas: AsyncIterable<string>, choices?: CallVisual[]): AsyncGenerator<ReplyEvent> {
  let pending = '', shown = false;
  for await (const chunk of deltas) {
    if (!choices) {
      yield { type: 'delta', text: chunk };
      continue;
    }
    const text = pending + chunk;
    pending = '';
    for (const part of text.split(/(\[\[[\s\S]*?\]\]|\[\[[\s\S]*$|\[$)/)) {
      if (!part) continue;
      if (part === '[' || (part.startsWith('[[') && !part.endsWith(']]'))) {
        pending = part;
      } else if (part.startsWith('[[')) {
        const match = /^\[\[show:(\d+)\]\]$/.exec(part);
        const visual = match && choices[Number(match[1]) - 1];
        if (visual && !shown) {
          yield { type: 'call-visual', visual };
          shown = true;
        }
      } else yield { type: 'delta', text: part };
    }
  }
  // A lone bracket can be ordinary prose. Unfinished display cues are never spoken.
  if (pending === '[') yield { type: 'delta', text: '[' };
}
