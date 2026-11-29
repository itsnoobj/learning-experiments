# worlds

World and region navigation: landscapes, region cards and lists, and progress summaries.

- Exports (`index.ts`): `WorldLandscape`, `RegionCard`, `RegionList`, `RegionMap`, `ProgressSummary`.
- Used by `app/worlds/page.tsx` (`WorldLandscape`, `ProgressSummary`) and `app/worlds/[id]/WorldClient.tsx` (`RegionMap`).
- Tests: `__tests__/` in this folder. `WorldLandscape` uses snapshots.
- Gotcha: progress counts come from `lib/progressStats.ts` and count only missions in `content/available.json`, so unauthored worlds do not inflate totals.
