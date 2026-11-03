import { trackAICrawlerRequest } from '@datafast/ai-crawl';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { datafastSite, isDatafastHost } from './lib/datafast';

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
  return NextResponse.next();
}

export const config = {
  // Keep discovery files, markdown and missing page requests visible to crawlers.
  matcher: ['/((?!api(?:/|$)|mcp(?:/|$)|_next/|_vercel/|.*\\.(?:js|css|png|jpe?g|webp|avif|gif|svg|ico|woff2?|mp4|wav|wasm)$).*)'],
};
