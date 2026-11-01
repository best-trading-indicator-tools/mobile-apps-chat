import type { ModeId } from './modes';

export type ShareFormat = 'post' | 'story';
export const SHARE_SIZES: Record<ShareFormat, { width: number; height: number; label: string }> = {
  post: { width: 1080, height: 1350, label: 'Post · 4:5' },
  story: { width: 1080, height: 1920, label: 'Story · 9:16' },
};

// The card quotes the reply's opening: the verdict or punchline, never a cut-off paragraph.
export function sharePunchline(markdown: string, max = 220): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_`~]+/g, '');
  const paragraphs = plain.split(/\n\s*\n/)
    .map(part => part.replace(/^\s*(?:#{1,6}\s+|>\s*|[-+]\s+|\d+[.)]\s+)/gm, '').replace(/\s+/g, ' ').trim())
    .filter(part => part.length > 20 && !/^\|/.test(part));
  const first = paragraphs[0] ?? plain.replace(/\s+/g, ' ').trim();
  // Split on sentence ends followed by a new sentence, so "$6.99" stays whole.
  const sentences = first.split(/(?<=[.!?][”"’)]?)\s+(?=[A-Z0-9“"‘(])/);
  let quote = '';
  for (const sentence of sentences) {
    if (quote && `${quote} ${sentence}`.length > max) break;
    quote = quote ? `${quote} ${sentence}` : sentence;
  }
  return quote.length <= max ? quote : `${quote.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export function shareHeading(mode: ModeId | undefined): string {
  return mode === 'roast' ? '🌶️  ROASTED BY' : 'ADVICE FROM';
}

export function shareLink(slug: string, mode: ModeId | undefined, medium: string): string {
  const url = new URL(`https://gimmethesauce.com/chat/${slug}`);
  if (mode === 'roast') url.searchParams.set('mode', 'roast');
  url.searchParams.set('utm_source', 'share');
  url.searchParams.set('utm_medium', medium);
  return url.toString();
}

export function sharePostText(name: string, mode: ModeId | undefined): string {
  return mode === 'roast' ? `${name}'s AI just roasted my product 🌶️` : `Asked ${name}'s AI about my product. The sauce:`;
}
