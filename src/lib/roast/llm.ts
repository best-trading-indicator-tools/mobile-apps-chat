import 'server-only';
import { streamChat } from '../providers';
import type { ImageAttachment } from '../chat-types';
import type { ProviderId } from '../provider-catalog';

/**
 * The model that runs a roast on the server: always the visitor's own (their API key, sent per request).
 * Sauce has no house model (Dave, 29 November 2026). Rates are integer nanodollars per token, 0 for a visitor's key.
 */
export type RoastModel = { provider: ProviderId; model: string; apiKey: string; input: number; output: number };

/** Day key of the daily roast caches (peer sets, storefront reads): the calendar day in Dubai. */
export const roastDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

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
 * Who runs a roast: always the visitor's own AI. "key": their API key, sent per request like the chat and
 * never stored. "device": their paired ChatGPT, Claude or Grok plan (Sauce Connect): a first request returns
 * the prompt for the browser to run locally, a second one sends the device's raw reply back and the same
 * code checks it.
 */
export type RoastRun = { mode: 'key' | 'device'; model: RoastModel | null; deviceOutput?: string };
/** A request that names no AI: the page shows the visitor how to connect theirs. */
export const OWN_AI_REQUIRED = { error: 'Connect your ChatGPT, Claude or Grok plan, or add your API key, to run this roast.', status: 401, code: 'own-ai' as const };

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

