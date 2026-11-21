import { roastAppStore } from '@/lib/roast/app-store';
import { roastRoute } from '@/lib/roast/route';

export const maxDuration = 60;
export async function POST(request: Request) {
  return roastRoute(request, 80_000, (body, signal, run) => roastAppStore(typeof body.url === 'string' ? body.url : '', request, signal, run));
}
