# quiz

Quiz challenge components and the shell that steps through them.

- Exports (`index.ts`): `QuizShell`, `ScenarioChoice`, `SpotTheForce`, `CardFlip`, `DragMatch`, `Matching`, `BeforeAfter`, `QuizFeedback`, `useQuizState`.
- `QuizShell` picks a component by challenge `type`. A new type needs a change in `packages/shared-types/src/index.ts`, the zod schema in `lib/content.ts`, and `QuizShell`.
- Tests: `components/__tests__/`. Snapshots are used.
- Gotcha: `ScenarioChoice`, `SpotTheForce`, `DragMatch` and `Matching` shuffle with `Math.random`; pin it in tests. `drag-match` is still used by missions 19 and 24+; missions 1-17 use `matching`.
