# map

Pannable SVG world map: mission nodes, paths, terrain, and the layout generator.

- Exports (`index.ts`): `WorldMap`, `MapHeader`, `MapNode`, `MapPath`, `PathUnlocked`, `PlayerIndicator`, `generateMapLayout`, `generateTerrain`, `generateBackdrop`, `usePannable`.
- Used by `app/worlds/[id]/region/[regionId]/RegionClient.tsx`.
- Tests: `__tests__/` and `hooks/__tests__/`. Terrain tests use snapshots.
- Gotcha: `data/missionTitles.ts` reads the generated `content/missionTitles.json`. Do not hand-edit titles; run `scripts/sync-assets.sh`.
