export const FISH_MODELS = ['s2.1-pro-free', 's2.1-pro'] as const;
export type FishModel = typeof FISH_MODELS[number];
export type MentorVoice = { id: string; title: string; kind?: 'model' | 'prepared' | 'sample' | 'generic'; audio?: string; transcript?: string; language?: 'fr' };
export const VOICE_SAMPLE_RATE = 16000;
export const MIN_VOICE_SECONDS = 10;
export const MAX_VOICE_SECONDS = 30;
export const MAX_VOICE_UPLOAD_BYTES = 1_100_000;
export const isVoiceId = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
export const isFishModel = (value: unknown): value is FishModel => FISH_MODELS.includes(value as FishModel);
// Fish's speaking-rate multiplier changes pace without changing pitch. The call offers a few steps of its 0.5–2 range.
export const VOICE_SPEEDS = [0.75, 0.9, 1, 1.15, 1.3, 1.5] as const;
export const isVoiceSpeed = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0.5 && value <= 2;
/** The `prosody` part of a Fish TTS request; normal speed sends nothing. */
export const fishProsody = (speed: unknown) => isVoiceSpeed(speed) && speed !== 1 ? { prosody: { speed } } : {};

export const CALL_DELIVERY = `VOICE CALL DELIVERY: This is a clearly labeled AI mentor simulation. Refer to yourself only in the first person in every language, including when paraphrasing research written about you. Use I or my for your own perspective, and claim personal experience only when documented. Address the listener directly. Separate a change of thought with a blank line. Speak naturally in the selected persona and tone using the same research and evidence standards. The user is listening in a live back-and-forth conversation. Reply in the language of the latest user message, unless the user explicitly requests another language. French input gets a French reply. If the user switches languages, follow that switch; the voice reference and source research language must not dictate the answer language. Give one useful point in two or three short sentences, at most 60 words per turn. Start directly with a short, complete sentence, not a greeting or a long preamble. For a broad question, give one concrete starting point and ask one focused question, then let the user answer. For a detailed request, explain one part at a time through the conversation. Do not repeat the product profile, deliver an essay, or imitate a long earlier text reply. When other mentors are in the call, speak only as yourself. Build on earlier replies where useful without repeating them or inventing a consensus. The app handles whose turn it is; do not answer for another mentor or stage a dialogue. When one of this turn’s call image choices would help, place its exact [[show:N]] cue before the sentence explaining what to look at, even if the user did not ask for a picture. The app shows the credited image in the transcript. Use at most one choice. If none fits, just speak. Never claim to show an image without its cue. Keep spoken sentences free of formatting. When a chart, table, diagram, source video or post clarifies your point, put its Markdown in a separate <display>...</display> block after the spoken answer. Keep the spoken explanation understandable on its own. The transcript handles the display and follow-up suggestions silently. Do not read URLs aloud. Write for the ear: short sentences that end with a period or question mark, with commas inside them, and no dashes, colons, semicolons, parentheses or quotation marks. You may name a source naturally without inventing one. Do not pretend the real person is on the call. These call rules override written-format templates, lengthy mode examples and source-profile formatting instructions, not factual accuracy or evidence limits.`;

// Words that are common in spoken French and rare in English; accents count as a hint, not proof.
const FRENCH_WORDS = /^(?:je|j|tu|il|elle|nous|vous|ils|elles|le|la|les|des|du|une|et|est|c|ça|ca|que|qu|qui|quoi|pas|ne|n|mais|avec|pour|dans|sur|mon|ma|mes|ton|ta|tes|sa|ses|notre|votre|leur|leurs|ce|cette|ces|comment|pourquoi|quand|combien|oui|non|merci|bonjour|salut|bonsoir|très|bien|aussi|alors|donc|parce|faire|fait|faut|avoir|être|suis|sont|veux|peux|ou|où|ai|as|avez|fais|dis|moi|toi|lui|eux|cela|ici|déjà|encore|toujours|beaucoup|peu|trop|rien|tout|tous|plus|moins)$/;
const ENGLISH_WORDS = /^(?:i|you|he|she|we|they|it|the|a|an|and|is|are|was|were|be|to|of|in|for|with|what|how|why|when|who|my|your|this|that|these|those|do|does|did|have|has|can|could|would|should|will|not|but|or|so|about|just|me|yes|no|hello|hi|thanks)$/;

/** True when a message reads as French, so a call can match the mentor's speaking voice to it. */
export function isFrenchText(text: string): boolean {
  const words = text.toLowerCase().normalize('NFC').split(/[^a-zà-ÿœæ]+/).filter(Boolean);
  if (!words.length) return false;
  const french = words.filter(word => FRENCH_WORDS.test(word)).length, english = words.filter(word => ENGLISH_WORDS.test(word)).length;
  const accented = /[àâçéèêëîïôùûüÿœæ]/.test(text.toLowerCase());
  return french + Number(accented) > english && (french >= 2 || (french >= 1 && (accented || words.length <= 3)));
}

/** Keep markup and hidden follow-up payloads out of synthesized speech. */
export function spokenText(text: string): string {
  return text.replace(/<followups>[\s\S]*$/gi, '').replace(/```[\s\S]*?(?:```|$)/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    // Citations are for reading, not listening: drop "([source](…))" groups and bare citation links.
    .replace(/\s*\((?:\s*\[[^\]]*\]\([^)]*\)\s*[,;]?)+\s*\)/g, '')
    .replace(/\s*\[(?:sources?|src|ref|reference|link|here|\d{1,3})\]\([^)]*\)/gi, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '').replace(/<[^>]*>/g, '').replace(/[*_`#|]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    // Fish voices dashes, colons, semicolons and brackets like sentence ends (falling pitch, long pause)
    // mid-sentence, so speak them as commas. Hyphenated words, number ranges and clock times stay.
    .replace(/(?<!\d)\s*[—–]\s*(?!\d)|\s+-\s+/g, ', ').replace(/[:;](?=\s)/g, ',')
    .replace(/\s*\(\s*/g, ', ').replace(/\s*\)/g, ',').replace(/["“”«»]/g, '').replace(/[!?]+(?=\s+\p{Ll})/gu, '')
    .replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').replace(/,+(?=[.!?])/g, '').replace(/([,.!?])(?:\s*,)+/g, '$1').replace(/^[\s,]+|[\s,]+$/g, '');
}

/** Only release complete sentences; retain incomplete markdown and decimal numbers. */
export function speechChunks(text: string, final = false): { chunks: string[]; rest: string } {
  const chunks: string[] = [];
  let rest = text;
  for (;;) {
    // A lowercase next word continues the sentence, so a quoted question ("what did I just eat?"
    // moment) isn't sent to Fish as two separate utterances. Trailing space still releases early.
    const boundary = /[.!?](?:["”'»])?(?=\s+(?:[^\s\p{Ll}]|$))/gu;
    let match: RegExpExecArray | null, end = 0;
    while ((match = boundary.exec(rest))) {
      const candidate = rest.slice(0, match.index + match[0].length);
      if (candidate.length >= 20 && !candidate.includes('```') && !candidate.includes('<followups>')) { end = candidate.length; break; }
    }
    if (!end) break;
    const chunk = spokenText(rest.slice(0, end));
    if (chunk) chunks.push(chunk);
    rest = rest.slice(end).trimStart();
  }
  if (final) { const chunk = spokenText(rest); if (chunk) chunks.push(chunk); rest = ''; }
  // A model ignoring the spoken format must not cause an unbounded synthesis request.
  return { chunks: chunks.flatMap(chunk => chunk.match(/.{1,1500}(?:\s|$)|\S{1,1500}/g)?.map(s => s.trim()).filter(Boolean) || []), rest };
}

export function encodeVoiceWav(samples: Float32Array): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(44 + samples.length * 2), view = new DataView(bytes.buffer);
  const word = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  word(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); word(8, 'WAVE'); word(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, VOICE_SAMPLE_RATE, true); view.setUint32(28, VOICE_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, 'data'); view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * (sample < 0 ? 32768 : 32767), true));
  return bytes;
}

/** Accept the narrow PCM format we create, not arbitrary user-provided media. */
export function validateVoiceWav(bytes: Uint8Array): number {
  const fail = () => { throw new Error('Use a 10–30 second voice sample prepared by the voice editor.'); };
  if (bytes.length < 44 || bytes.length > MAX_VOICE_UPLOAD_BYTES) return fail();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), word = (a: number, b: number) => new TextDecoder().decode(bytes.subarray(a, b));
  if (word(0, 4) !== 'RIFF' || word(8, 12) !== 'WAVE' || word(12, 16) !== 'fmt ' || word(36, 40) !== 'data'
    || view.getUint32(4, true) !== bytes.length - 8 || view.getUint32(16, true) !== 16 || view.getUint16(20, true) !== 1
    || view.getUint16(22, true) !== 1 || view.getUint32(24, true) !== VOICE_SAMPLE_RATE || view.getUint32(28, true) !== VOICE_SAMPLE_RATE * 2
    || view.getUint16(32, true) !== 2 || view.getUint16(34, true) !== 16 || view.getUint32(40, true) !== bytes.length - 44 || bytes.length % 2) return fail();
  const duration = (bytes.length - 44) / (VOICE_SAMPLE_RATE * 2);
  if (duration < MIN_VOICE_SECONDS || duration > MAX_VOICE_SECONDS) return fail();
  let peak = 0; for (let i = 44; i < bytes.length; i += 2) peak = Math.max(peak, Math.abs(view.getInt16(i, true)));
  if (peak < 100) throw new Error('This sample is silent or too quiet. Choose a clearer speaking segment.');
  return duration;
}
