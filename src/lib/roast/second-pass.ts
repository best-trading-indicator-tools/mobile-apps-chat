// Second pass over a roast: a short text-only call that compares each written line with the fact
// sheet code built from the listing, and returns the lines the sheet contradicts with a corrected
// version. It has a hard time budget: if it is late or fails, the roast ships as written.
// The parsing half is pure, so tests pin it.
import { arr, obj, str } from './clean';
import { callCost, roastJson, type RoastModel } from './llm';

export type Line = { id: string; text: string };
const OUTPUT = 450, INPUT_ESTIMATE = 4000;
export const SECOND_PASS_MS = 7000;
export const secondPassCost = (m: RoastModel) => callCost(m, INPUT_ESTIMATE, OUTPUT);

export const secondPassPrompt = (sheet: string, lines: Line[]) => `FACT SHEET about one App Store listing. Everything in it was read by code and is true:
${sheet}

LINES a reviewer wrote about this listing (id: text):
${lines.map(l => `${l.id}: ${l.text}`).join('\n')}

Find the lines that state something the fact sheet contradicts: a wrong language, a wrong title or subtitle, a wrong number, date or price, or saying something is missing when the sheet shows it is there (or the reverse). The sheet says nothing about what the screenshots show: never list a line for what it says about a screenshot, its caption or how many look alike. Opinions, jokes, advice and proposed new copy cannot be contradicted either. A rounded number is not wrong (52K for 51,768; 4.8 for 4.80374). When unsure, do not list the line.
Return JSON {"wrong":[{"id":"<line id>","why":"<the fact it contradicts, max 12 words>","fixed":"<the same line made true, same length and tone, no new numbers; \\"\\" if it cannot be saved>"}]}. Return {"wrong":[]} when every line holds.`;

/** Corrections for known line ids only; a correction needs a stated reason and must differ from the original. */
export function parseCorrections(raw: unknown, lines: Line[]): Map<string, string> {
  const byId = new Map(lines.map(l => [l.id, l.text]));
  const out = new Map<string, string>();
  for (const w of arr(obj(raw).wrong).map(obj)) {
    const id = str(w.id, 40), why = str(w.why, 120), fixed = str(w.fixed, 240);
    if (!byId.has(id) || why.length < 4 || out.has(id) || fixed === byId.get(id)) continue;
    out.set(id, fixed);
  }
  return out;
}

/** The corrections, or none when the call is late, fails or the caller aborted. Never throws. */
export async function secondPass(model: RoastModel, sheet: string, lines: Line[], signal: AbortSignal, budgetMs = SECOND_PASS_MS): Promise<Map<string, string>> {
  const usable = lines.filter(l => l.text);
  if (!usable.length) return new Map();
  try {
    const raw = await roastJson(model, { system: 'You check sentences against a fact sheet. You are literal and strict, and you never rewrite a line that holds.', text: secondPassPrompt(sheet, usable), maxOutputTokens: OUTPUT, signal: AbortSignal.any([signal, AbortSignal.timeout(budgetMs)]) });
    return parseCorrections(raw, usable);
  } catch { return new Map(); }
}
