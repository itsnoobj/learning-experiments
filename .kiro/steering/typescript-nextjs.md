---
inclusion: fileMatch
fileMatchPattern: 'apps/web/**/*.{ts,tsx}'
---

# TypeScript + Next.js (apps/web)

Next 15 App Router, React 19, static export (`output: 'export'`), Vitest + Testing Library, Zustand, Supabase client.

## Commands

Run from `apps/web`:

- `npx vitest run` unit tests (`npm test` starts watch mode). Add `--coverage` for coverage.
- `npx tsc --noEmit` typecheck
- `npm run lint` ESLint 9 flat config (`eslint.config.mjs`)
- `npm run build` static export to `out/`. Its `prebuild` runs `scripts/sync-assets.sh`, which needs `rsvg-convert` and `jq` (`brew install librsvg jq`).

Run from the repo root:

- `npm run check-missions` checks that each available mission has chapter, quiz, svg, audio.
- `npm run check-jsonld` checks built pages in `apps/web/out` for valid JSON-LD (Article, CollectionPage, BreadcrumbList, WebSite) plus `llms.txt`, sitemap and robots. Run it after `npm run build`; deploy runs it too.
- `npx prettier --check <files>` (config in `.prettierrc`: single quotes, 100 columns).

## Structure

- Routes in `app/`. Each route is a server `page.tsx` (with `generateStaticParams`) plus a `*Client.tsx` for state.
- Feature code in `modules/<name>/`. Import from the module's `index.ts`, never from its internals.
- `lib/` data and Supabase helpers, `store/` Zustand stores, `shared/` cross-module pieces. `@/` aliases `apps/web`.
- No API routes or middleware. The site is static; anything dynamic runs in the browser.

## Rules

- `lib/content.ts` imports `server-only`. Call it only from server components. Vitest stubs it (`test/stubs/server-only.ts`).
- Supabase is optional. `getSupabase()` returns `null` without env vars; treat that as signed out and keep the site playable. Never use the service_role key.
- Quiz challenge types live in `packages/shared-types/src/quiz.ts`. Each type also needs an entry in `modules/quiz/registry.tsx` (`tsc` fails without one).
- Fonts are self-hosted in `app/fonts/` and loaded with `next/font/local` (see its README). Do not use `next/font/google`: it fetches at build time. `next/font/local` names the family after the JS variable, so CSS uses `var(--font-ibm-plex-sans)`, not `'IBM Plex Sans'`.
- Public env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`).

## Testing gotchas

- Tests live in module-level `__tests__/` dirs (for example `modules/quiz/components/__tests__/`), not next to each file. Do not conclude a file is untested from its sibling files alone.
- ScenarioChoice, SpotTheForce, DragMatch and Matching shuffle with `Math.random`. Pin it (`vi.spyOn(Math, 'random').mockReturnValue(...)`) in snapshot tests, or they flake.
- SVG components (WorldLandscape, terrain) use snapshots.
- e2e (`e2e/regression.spec.ts`) hardcodes world, region and mission titles and counts. Update it when `content/hierarchy.json` changes.
- e2e needs a dev server and local Chrome: run `npm run dev`, wait for HTTP 200 on port 3000, run `npx playwright test`, then `pkill -f "next dev"`.
- Husky pre-commit runs lint-staged (prettier) and the full vitest suite with coverage. Pre-push runs `check-missions` and vitest.
