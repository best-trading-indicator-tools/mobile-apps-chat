# Repository workflow

- Canonical repository: https://github.com/best-trading-indicator-tools/mobile-apps-chat
- Keep this repository private. Do not link to it from public-facing pages or downloadable assets.
- After completing each new feature, run the relevant checks, commit the completed changes and push directly to `main`.
- Never create, open or propose a pull request. Do not force-push or overwrite unrelated work.
- Keep API keys, environment files, deployment credentials and local build artifacts out of commits.

## Interface styling

- Use opaque, solid backgrounds for cards, buttons, inputs, menus, side panels and modal backdrops. Do not introduce glass effects, translucent fills, backdrop blur or decorative grain.
- Keep the dark palette, clear borders and distinct hover/selected states. Transparent pixels in icons and image assets are fine.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
