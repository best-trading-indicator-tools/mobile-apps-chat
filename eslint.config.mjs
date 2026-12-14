import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Links prefetch on hover through @/components/Link; plain next/link prefetches every visible link
  // and pushed the project past its Vercel CDN request tier (December 2026).
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/Link.tsx"],
    rules: {
      "no-restricted-imports": ["error", { paths: [{ name: "next/link", message: "Import Link from '@/components/Link' (hover prefetch) instead." }] }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/speech/**",
    // Other sessions' git worktrees and local outputs are not this checkout's source.
    ".claude/**",
    "Claude outputs/**",
    "supabase/.temp/**",
  ]),
]);

export default eslintConfig;
