# game

Runner game on a canvas. Hitting an obstacle opens a chapter dilemma that links to the story.

- Exports (`index.ts`): `GameCanvas`, `StartScreen`, `GameHUD`, `HitInterstitial`, `ObstacleCleared`, `useGameLoop`, `useGameState`, `Player`, `Obstacle`, `spawnObstacle`, `nextSpacing`, `checkCollision`, `gameChapters`, `gameChapterIds`.
- Used by `app/game/page.tsx`.
- Tests: `__tests__/`, `hooks/__tests__/`, and `lib/*.test.ts` beside `obstacle.ts` and `player.ts`.
- Gotcha: every id in `lib/chapters.ts` must have content in `content/chapters/`, or `/chapter/<id>` returns 404.
