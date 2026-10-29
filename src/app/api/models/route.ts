import { describeError, isProvider, listModels } from "@/lib/providers";
import { issueSearchAccess } from '@/lib/search/access';

// Validates a user's key and returns the models it can use, most capable first.
export async function POST(request: Request) {
  const apiKey = request.headers.get("x-sauce-key")?.trim();
  let provider: unknown;
  try {
    ({ provider } = await request.json());
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!apiKey || apiKey.length > 512 || !isProvider(provider)) return Response.json({ error: "Bad request." }, { status: 400 });

  try {
    const models = await listModels(provider, apiKey);
    if (!models.length) return Response.json({ error: "No chat models found for this key." }, { status: 404 });
    return Response.json({ models, searchAccess: issueSearchAccess(provider, apiKey) }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const { status, message } = describeError(err);
    return Response.json({ error: message }, { status });
  }
}
