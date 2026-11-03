import { trackAICrawlerRequest } from '@datafast/ai-crawl';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { datafastSite, isDatafastHost } from './lib/datafast';
import calendar from './data/blog-calendar.generated.json';
import { publicationDay } from './lib/blog-calendar';

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { hostname, origin, pathname } = request.nextUrl;
  if (isDatafastHost(hostname) && (request.method === 'GET' || request.method === 'HEAD')) {
    // Chat and checkout URLs can contain secrets, including in the referrer.
    // Vercel supplies the forwarding headers used for crawler verification.
    const headers = new Headers();
    for (const name of ['user-agent', 'sec-fetch-dest', 'x-vercel-forwarded-for', 'x-forwarded-for']) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const crawl = new Request(origin + pathname, { method: request.method, headers });
    trackAICrawlerRequest(crawl, event, { ...datafastSite, authToken: process.env.DATAFAST_BOT_TOKEN });
  }
  // Return the status before Next streams a page shell. A scheduled 404 must never be cached past release.
  const article = /^\/blog\/([^/]+)\/?$/.exec(pathname);
  if (article) {
    const dates: Record<string, string> = calendar;
    if (!Object.hasOwn(dates, article[1]) || dates[article[1]] > publicationDay()) {
      return NextResponse.rewrite(new URL('/_not-found', request.url), {
        status: 404, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
      });
    }
  }
  return NextResponse.next();
}

export const config = {
  // Keep discovery files, markdown and missing page requests visible to crawlers.
  matcher: ['/((?!api(?:/|$)|mcp(?:/|$)|_next/|_vercel/|.*\\.(?:js|css|png|jpe?g|webp|avif|gif|svg|ico|woff2?|mp4|wav|wasm)$).*)'],
};
