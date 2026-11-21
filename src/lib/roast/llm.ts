import 'server-only';
import { streamChat } from '../providers';
import type { ImageAttachment } from '../chat-types';
import { FREE_MODEL, freeRoastKey } from '../free-roast';

/**
 * One vision-capable model per roast. DeepSeek Flash first (the model that read the
 * paywall library, and Sauce's default provider); otherwise the owner-funded OpenAI model
 * that already serves the free chat roast. Rates are integer nanodollars per token.
 */
export type RoastModel = { provider: 'deepseek' | 'openai'; model: string; apiKey: string; input: number; output: number };
export function roastModel(): RoastModel | null {
  const deepseek = process.env.SAUCE_ROAST_DEEPSEEK_KEY || process.env.DEEPSEEK_API_KEY;
  if (deepseek) return { provider: 'deepseek', model: 'deepseek-flash', apiKey: deepseek, input: 300, output: 1200 };
  const openai = freeRoastKey();
  // gpt-6.1-sol: $2 input / $10 output per 1M tokens (see free-roast.ts).
  return openai ? { provider: 'openai', model: FREE_MODEL, apiKey: openai, input: 2000, output: 10000 } : null;
}

/** Worst-case input tokens: bytes / 2 for text, 1,500 per image. */
export const estimateTokens = (text: string, images: number) => Math.ceil(new TextEncoder().encode(text).length / 2) + 1500 * images;
export const callCost = (m: RoastModel, inputTokens: number, outputTokens: number) => inputTokens * m.input + outputTokens * m.output;

/**
 * Escapes stray double quotes inside strings (models quote captions like "GET STRONGER"
 * without escaping): a quote closes a string only when the next non-space character is
 * structural (, : } ]).
 */
export function repairJson(text: string): string {
  let out = '', inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString && ch === '\\') { out += ch + (text[i + 1] ?? ''); i++; continue; }
    if (ch === '"') {
      if (!inString) { inString = true; out += ch; continue; }
      const next = text.slice(i + 1).match(/^\s*(.)/)?.[1];
      if (next === undefined || ',:}]'.includes(next)) { inString = false; out += ch; } else out += '\\"';
      continue;
    }
    out += inString && ch === '\n' ? '\\n' : ch;
  }
  return out;
}

/** Lenient JSON: fenced blocks, prose around the object and stray quotes are accepted. */
export function parseJsonObject(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text)?.[1];
  const body = (fenced ?? text).trim();
  const start = body.indexOf('{'), end = body.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('The model did not return JSON.');
  const json = body.slice(start, end + 1);
  try { return JSON.parse(json); } catch { return JSON.parse(repairJson(json)); }
}

export async function roastJson(m: RoastModel, input: { system: string; text: string; images?: ImageAttachment[]; maxOutputTokens: number; signal: AbortSignal }): Promise<unknown> {
  // One retry when the reply is not usable JSON; the reservation covers the worst case of one call, and retries are rare.
  for (let attempt = 0; ; attempt++) {
    let out = '';
    for await (const delta of streamChat(m.provider, {
      apiKey: m.apiKey, model: m.model, persona: input.system, mode: 'Reply with one JSON object only. No Markdown. Escape any double quote inside a string as \\".',
      effort: 'low', fastJson: true, backgroundTask: true, maxOutputTokens: input.maxOutputTokens, signal: input.signal,
      messages: [{ role: 'user', content: input.text, images: input.images?.length ? input.images : undefined }],
    })) out += delta;
    try { return parseJsonObject(out); }
    catch (e) { if (attempt >= 1 || input.signal.aborted) throw e; }
  }
}
