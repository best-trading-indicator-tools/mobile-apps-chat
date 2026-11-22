import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
    ] }];
  },
  cacheComponents: true,
  outputFileTracingIncludes: { '/chat/*/opengraph-image': ['./public/avatars/*'], '/api/chat': ['./content/search/index.json'], '/api/voice/speak': ['./public/voices/*.wav'], '/api/voice/stream': ['./public/voices/*.wav'], '/voice': ['./public/voices/*.wav'], '/newsletter': ['./content/newsletter/issues/*.html'], '/newsletter/[issue]': ['./content/newsletter/issues/*.html'] },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
