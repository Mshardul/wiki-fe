---
role: decision
created: 2026-12-31
last_updated: 2027-01-01
status: accepted
---

# Next.js static export

## Why we moved from no-build JavaScript
- The app outgrew hand-wired modules and globals.
- Markdown was rendered in the browser; it is now rendered at build time.
- Hash routing gave no real per-article URLs.

## Choices
- Static export on GitHub Pages: no server to run.
- Mermaid renders in the browser and is themed with CSS variables, so the build needs no browser.

## Kept open for a possible multi-user product
- Moving to a server runtime: avoid patterns only a static export can serve.
- A server layer in front of `wiki-be`: all calls go through one typed client, `lib/api`.
- Moving to a custom domain: `lib/config.ts` defines the base path, but `app/sw.ts`, `app/layout.tsx` and `scripts/lib/serve-out.mjs` still hard-code it.
