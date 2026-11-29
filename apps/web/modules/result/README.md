# result

Screen shown after a quiz: the principle, a reflection prompt, and next-step buttons.

- Exports (`index.ts`): `PrincipleReveal`, `ReflectionPrompt`, `ResultCTA`.
- Used by `app/worlds/[id]/region/[regionId]/mission/[missionId]/result/ResultClient.tsx`.
- Tests: `components/__tests__/` (`PrincipleReveal`, `ResultCTA`). `ReflectionPrompt` has no test file.
- Gotcha: `ResultCTA` behaves differently when `fromGame` is true (offers a way back to the game), so test both values.
