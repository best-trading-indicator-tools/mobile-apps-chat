// Website endpoints use bearer headers. Keep older clients working without putting keys in URLs or JSON.
export function requestKey(request: Request): string | undefined {
  return (request.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
    || request.headers.get('x-sauce-key'))?.trim();
}

/** Browser requests must come from this origin. Non-browser callers need an explicit key. */
export function rejectCrossOrigin(request: Request): Response | undefined {
  const origin = request.headers.get('origin');
  if (request.headers.get('sec-fetch-site') === 'cross-site' || origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: 'Use the Sauce website for this request.' }, {
      status: 403, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    });
  }
}
