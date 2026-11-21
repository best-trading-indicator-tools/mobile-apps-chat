import { roastHook } from '@/lib/roast/hook';
import { roastRoute } from '@/lib/roast/route';

export const maxDuration = 60;
const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
export async function POST(request: Request) {
  return roastRoute(request, 8_000, (body, signal) => roastHook({
    hook: text(body.hook, 600).slice(0, 600), category: text(body.category, 40), app: text(body.app, 60), about: text(body.about, 300),
  }, request, signal));
}
