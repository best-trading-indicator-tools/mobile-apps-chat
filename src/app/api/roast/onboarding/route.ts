import { cleanOnboardingImages, roastOnboarding } from '@/lib/roast/onboarding';
import { roastRoute } from '@/lib/roast/route';

export const maxDuration = 60;
const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
export async function POST(request: Request) {
  return roastRoute(request, 4_400_000, (body, signal) => roastOnboarding({
    images: cleanOnboardingImages(body.images), category: text(body.category, 40), app: text(body.app, 60), note: text(body.note, 400),
  }, request, signal));
}
