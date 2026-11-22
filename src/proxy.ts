import { trackAICrawlerRequest } from '@datafast/ai-crawl';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { datafastSite, isDatafastHost } from './lib/datafast';
import calendar from './data/blog-calendar.generated.json';
import { publicationDay } from './lib/blog-calendar';
import { isReleasedToolPath } from './lib/tool-calendar';
import newsletter from '../content/newsletter/issues.json';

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
  // Agents that ask for markdown get the page's markdown twin instead of the app shell.
  const accept = request.headers.get('accept') ?? '';
  if (/\btext\/markdown\b/.test(accept) && !/\btext\/html\b/.test(accept) && (request.method === 'GET' || request.method === 'HEAD')) {
    const founder = /^\/chat\/([a-z0-9-]+)\/?$/.exec(pathname);
    if (pathname === '/') return NextResponse.rewrite(new URL('/llms.txt', request.url));
    if (founder) return NextResponse.rewrite(new URL(`/chat/${founder[1]}/profile.md`, request.url));
  }
  // Return the status before Next streams a page shell. A scheduled 404 must never be cached past release.
  if (!isReleasedToolPath(pathname)) return new NextResponse(pathname.startsWith('/tool-art/')?null:'This tool is not available. Browse /tools for published calculators.',{status:404,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});
  const article = /^\/blog\/((?:topics\/)?[a-z0-9-]+)\/?$/.exec(pathname) ?? /^\/blog-art\/(?:small\/)?([a-z0-9-]+)\.webp$/.exec(pathname);
  if (article) {
    const dates: Record<string, string> = calendar;
    if (!Object.hasOwn(dates, article[1]) || dates[article[1]] > publicationDay()) {
      // Rewriting to the prerendered site 404 would inherit its year-long CDN cache.
      const body = pathname.startsWith('/blog-art/') ? null : '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>Field note unavailable · GimmeTheSauce</title><main style="max-width:42rem;margin:12vh auto;padding:1.5rem;font:1.15rem/1.6 system-ui"><h1>Field note unavailable</h1><a href="/blog" style="color:#ff964a">Browse published field notes →</a></main></html>';
      return new NextResponse(body, {
        status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
      });
    }
  }
  // A newsletter issue is public from its send time; before that (or for unknown numbers) answer 404 here,
  // since a page-level notFound() would stream a 200 shell.
  const issue = /^\/newsletter\/([^/]+)\/?$/.exec(pathname);
  if (issue && !newsletter.issues.some(item => String(item.number) === issue[1] && item.sentAt && Date.parse(item.sentAt) <= Date.now())) {
    const body = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>Issue unavailable · GimmeTheSauce</title><main style="max-width:42rem;margin:12vh auto;padding:1.5rem;font:1.15rem/1.6 system-ui"><h1>Issue unavailable</h1><a href="/newsletter" style="color:#ff964a">See past issues and subscribe →</a></main></html>';
    return new NextResponse(body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
  }
  return NextResponse.next();
}

export const config = {
  // Keep discovery files, markdown and missing page requests visible to crawlers.
  matcher: ['/blog-art/:path*', '/tool-art/:path*', '/((?!api(?:/|$)|mcp(?:/|$)|_next/|_vercel/|.*\\.(?:js|css|png|jpe?g|webp|avif|gif|svg|ico|woff2?|mp4|wav|wasm)$).*)'],
};
