# quiz

Quiz challenge components and the shell that steps through them.

- Exports (`index.ts`): `QuizShell`, `ScenarioChoice`, `SpotTheForce`, `CardFlip`, `DragMatch`, `Matching`, `BeforeAfter`, `QuizFeedback`, `useQuizState`, `QUIZ_REGISTRY`.
- `registry.tsx` maps each challenge `type` to `{ icon, label, render }`. `QuizShell` renders through it; it has no switch.
- Adding a quiz type, 3 steps:
  1. Add the zod schema and put it in `quizChallengeSchema` in `packages/shared-types/src/quiz.ts`.
  2. Build the component in `components/` and add its entry to `QUIZ_REGISTRY` in `registry.tsx`. The registry type is exhaustive, so `tsc` fails until the entry exists.
  3. Add a component test, and update the type list in `agents.md` and `content-authoring.md`. `__tests__/registry.test.ts` checks the registry against the schema.
- Tests: `components/__tests__/`. Snapshots are used.
- Gotcha: `ScenarioChoice`, `SpotTheForce`, `DragMatch` and `Matching` shuffle with `Math.random`; pin it in tests. `drag-match` is still used by missions 19 and 24+; missions 1-17 use `matching`.
