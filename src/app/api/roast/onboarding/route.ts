import { cleanOnboardingImages, roastOnboarding } from '@/lib/roast/onboarding';
import { roastRoute } from '@/lib/roast/route';

export const maxDuration = 120;
const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
/** A recording's length and the time of each screen cut from it, when the screens came from a video. */
function video(v: unknown, screens: number) {
  const o = v && typeof v === 'object' ? v as { duration?: unknown; times?: unknown } : null;
  const duration = Number(o?.duration), times = Array.isArray(o?.times) ? o.times.map(Number) : [];
  return o && Number.isFinite(duration) && duration > 0 && duration <= 300 && times.length === screens && times.every(t => Number.isFinite(t) && t >= 0 && t <= duration) ? { duration, times } : undefined;
}
export async function POST(request: Request) {
  return roastRoute(request, 4_400_000, (body, signal, run) => { const images = cleanOnboardingImages(body.images); return roastOnboarding({
    images, video: video(body.video, images.length), category: text(body.category, 40), app: text(body.app, 60), note: text(body.note, 400),
  }, request, signal, run); });
}
