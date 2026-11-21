import 'server-only';
import { streamChat } from '../providers';
import type { ImageAttachment } from '../chat-types';
import type { ProviderId } from '../provider-catalog';
import { FREE_MODEL, freeRoastKey, reserveToolRoast } from '../free-roast';

/**
 * One vision-capable model per roast. DeepSeek Flash first (the model that read the
 * paywall library, and Sauce's default provider); otherwise the owner-funded OpenAI model
 * that already serves the free chat roast. Rates are integer nanodollars per token.
 */
export type RoastModel = { provider: ProviderId; model: string; apiKey: string; input: number; output: number };
export function roastModel(): RoastModel | null {
  const deepseek = process.env.SAUCE_ROAST_DEEPSEEK_KEY || process.env.DEEPSEEK_API_KEY;
  if (deepseek) return { provider: 'deepseek', model: 'deepseek-flash', apiKey: deepseek, input: 300, output: 1200 };
  const openai = freeRoastKey();
  // gpt-6.1-sol: $2 input / $10 output per 1M tokens (see free-roast.ts).
  return openai ? { provider: 'openai', model: FREE_MODEL, apiKey: openai, input: 2000, output: 10000 } : null;
}

/** Worst-case input tokens: bytes / 2 for text, 1,500 per image. */
export const estimateTokens = (text: string, images: number) => Math.ceil(new TextEncoder().encode(text).length / 2) + 1500 * images;
export const callCost = (m: RoastModel | null, inputTokens: number, outputTokens: number) => m ? inputTokens * m.input + outputTokens * m.output : 0;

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

export type RoastInput = { system: string; text: string; images?: ImageAttachment[]; maxOutputTokens: number; signal: AbortSignal };
export async function roastJson(m: RoastModel | null, input: RoastInput): Promise<unknown> {
  // A device run has no server model: side reads (peer screenshots, storefront captions) fall back to their cache.
  if (!m) throw new Error('No server model for this run.');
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

/**
 * Who pays for a roast. "free": Sauce's model under the shared daily cap. "key": the visitor's own API key,
 * sent per request like the chat and never stored. "device": the visitor's paired ChatGPT, Claude or Grok
 * plan (Sauce Connect): a first request returns the prompt for the browser to run locally, a second one
 * sends the device's raw reply back and the same code checks it. Only "free" spends the daily budget.
 */
export type RoastRun = { mode: 'free' | 'key' | 'device'; model: RoastModel | null; deviceOutput?: string };
export const FREE_RUN = (): RoastRun => ({ mode: 'free', model: roastModel() });

/** Thrown in the device's first pass: the route returns this prompt instead of a report. */
export class DevicePrompt extends Error {
  constructor(readonly payload: { system: string; text: string; images: ImageAttachment[] }) { super('device-prompt'); }
}
export const DEVICE_JSON_RULE = 'Reply with one JSON object only, exactly in the requested shape. No Markdown, no prose around it. Escape any double quote inside a string as \\".';

/** The roast's main model call, whoever runs it. */
export async function roastCall(run: RoastRun, input: RoastInput): Promise<unknown> {
  if (run.mode !== 'device') return roastJson(run.model, input);
  if (run.deviceOutput === undefined) throw new DevicePrompt({ system: input.system, text: input.text, images: input.images ?? [] });
  return parseJsonObject(run.deviceOutput);
}

/** Only free runs spend the shared budget; the visitor's own key or plan pays for the others. */
export const reserveRun = (run: RoastRun, request: Request, cost: number) => run.mode === 'free' ? reserveToolRoast(request, cost) : Promise.resolve('ok' as const);
export const FREE_LIMIT = { used: 'You’ve used today’s free roasts.', paused: 'Today’s free roasts are used up for everyone.' };
/** The error a free run returns when the cap is reached: the page offers the visitor's own AI instead. */
export const limitError = (reserved: 'used' | 'unavailable') => ({ error: reserved === 'used' ? FREE_LIMIT.used : FREE_LIMIT.paused, status: reserved === 'used' ? 429 : 503, code: 'free-limit' as const });
