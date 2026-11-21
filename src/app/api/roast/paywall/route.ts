import { cleanPaywallImages, roastPaywall } from '@/lib/roast/paywall';
import { roastRoute } from '@/lib/roast/route';

export const maxDuration = 60;
const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
export async function POST(request: Request) {
  return roastRoute(request, 4_400_000, (body, signal, run) => roastPaywall({
    images: cleanPaywallImages(body.images), images2: cleanPaywallImages(body.images2, true), niche: text(body.niche, 40), app: text(body.app, 60), note: text(body.note, 400),
    appUrl: text(body.appUrl, 300),
  }, request, signal, run));
}
