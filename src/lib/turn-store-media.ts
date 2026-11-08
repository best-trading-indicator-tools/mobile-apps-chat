import { instructionText } from './conversation-instructions';
import type { AppProfile } from './app-profile';
import type { HistoryMessage } from './chat-history';

export type StoreChoices = { screenshots?: boolean; preview?: boolean; previewUrl?: string };
const artwork = '(?:(?:aso|store|app store|play store|saved|listing) )?(?:screenshots?|screen shots?|captures? d.ecran|images? aso|aso images?)';
const trailer = '(?:(?:app(?: store)?|store|aso|saved) preview(?: videos?)?|preview videos?|preview|video de presentation|video (?:de )?preview)';
const item = '(?:' + artwork + '|' + trailer + ')';
const determiner = '(?:(?:my|our|the|app.s|product.s|all|saved|selected|both|nine|[0-9]+|mes|les|la|le|ma|mon|des|nos) +)*';
const positive = '(?:include|attach|send|use|inspect|review|analy[sz]e|compare|look at|check|watch|with|using|show|inclus|inclure|joins|ajoute|analyse|regarde|avec|utilise)';
const negative = '(?:(?:do not|don.t|never|ne pas) +'+positive+'|(?:n.)?(?:inclus|utilise|ajoute|envoie|regarde) pas|exclude|omit|skip|without|no|not|sans|ignore|except)';
const action = new RegExp('\\b('+negative+'|'+positive+') +('+determiner+item+'(?: *(?:,|and|or|et|ou|&) *'+determiner+item+')*)\\b', 'g');
const isNegative = new RegExp('^(?:'+negative+')$');
const screen = new RegExp('\\b'+artwork+'\\b');
const video = new RegExp('\\b'+trailer+'\\b');

/** Attach only on an explicit instruction. Talking about store assets alone is a text question. */
export function turnStoreMedia(text: string, overrides: StoreChoices = {}) {
  const input = instructionText(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’]/g, "'").replace(/[-_\s]+/g, ' ');
  let screenshots = false, preview = false;
  for (const match of input.matchAll(action)) {
    // A question about whether to use an asset does not request its pixels.
    if (/(?:should (?:i|we|you)|(?:how |when |why )?do (?:i|you|we)|does it|why (?:do you|does it)|whether to|if (?:i|we|you))\s*$/.test(input.slice(0, match.index))) continue;
    const lead = input.slice(0, match.index).split(/[.!?;,]/).at(-1) || '';
    if (/\b(?:should (?:i|we|you)|whether (?:i|we|you) should)\b[^,;.!?]{0,80}$/.test(lead)
      || /\bused to\s*$/.test(lead)) continue;
    const declined = /\b(?:do not|don't|did not|didn't|never) (?:want|ask|tell)(?: you| the mentor)? to\s*$/.test(lead);
    const include = !declined && !isNegative.test(match[1]);
    if (screen.test(match[2])) screenshots = include;
    if (video.test(match[2])) preview = include;
  }
  const only = new RegExp('^(?:only +'+determiner+'('+item+')|'+determiner+'('+item+') +only)[.!]?$').exec(input.trim());
  if (only) { screenshots = screen.test(only[1] || only[2]); preview = video.test(only[1] || only[2]); }
  if (/\b(?:text only|texte uniquement|sans medias?)\b/.test(input)) screenshots = preview = false;
  return { screenshots: overrides.screenshots ?? screenshots, preview: overrides.preview ?? preview };
}

export function storePreviews(profile: AppProfile) {
  return [...new Map(profile.listings.flatMap(listing => listing.previews || []).map(p => [p.url, p])).values()];
}

export function resolveStorePreview(profile: AppProfile, url?: string) {
  const previews = storePreviews(profile);
  const selected = url ? previews.find(p => p.url === url) : previews.length === 1 ? previews[0] : undefined;
  if (!selected && previews.length > 1) throw new Error('Choose which app preview to include in this message.');
  if (!selected?.mediaUrl) throw new Error('No downloadable app preview is selected. Upload the video file or turn off App preview.');
  return selected;
}

/** A past store preview remains visible in the transcript. Only the turn that selected it sends its frames. */
export function pastTurnMedia(history: HistoryMessage[]): HistoryMessage[] {
  return history.map(m => m.video?.storePreviewUrl ? { ...m, video: undefined, videoName: m.video.name, videoSourceUrl: m.video.storePreviewUrl } : m);
}
