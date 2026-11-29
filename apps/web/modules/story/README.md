# story

Chapter reading view: illustration, audio player, and the ordered story sections.

- Exports (`index.ts`): `StoryView`, `StorySection`, `KeyTakeaway`, `ChapterVisual`, `AudioPlayer`.
- Used by `app/worlds/[id]/region/[regionId]/mission/[missionId]/MissionClient.tsx`.
- Tests: `components/__tests__/`.
- Gotcha: `StoryView` renders `sections` (an object keyed by type, not an array) in a fixed order. Missing optional sections are skipped. Image (`<id>.png`) and audio (`<id>.mp3`) come from `apps/web/public/content/`.
- `StoryView` takes an optional `takeaway` string and shows it in `KeyTakeaway` under the title. The mission page passes the first paragraph of the `principle` section (`lib/articleSeo.ts`).
