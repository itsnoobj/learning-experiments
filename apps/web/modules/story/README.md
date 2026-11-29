# story

Chapter reading view: illustration, audio player, and the ordered story sections.

- Exports (`index.ts`): `StoryView`, `StorySection`, `ChapterVisual`, `AudioPlayer`.
- Used by `app/worlds/[id]/region/[regionId]/mission/[missionId]/MissionClient.tsx`.
- Tests: `components/__tests__/`.
- Gotcha: `StoryView` renders `sections` (an object keyed by type, not an array) in a fixed order. Missing optional sections are skipped. Image (`<id>.png`) and audio (`<id>.mp3`) come from `apps/web/public/content/`.
