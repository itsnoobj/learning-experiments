# story

Chapter reading view: illustration, audio player, and the ordered story sections.

- Exports (`index.ts`): `StoryView`, `StorySection`, `KeyTakeaway`, `ChapterVisual`, `AudioPlayer`, `ShareStory`, `ReadingProgress`, `readingMinutes`.
- Used by `app/worlds/[id]/region/[regionId]/mission/[missionId]/MissionClient.tsx`.
- Tests: `components/__tests__/`.
- Gotcha: `StoryView` renders `sections` (an object keyed by type, not an array) in a fixed order. Missing optional sections are skipped. Image (`<id>.png`) and audio (`<id>.mp3`) come from `apps/web/public/content/`.
- `StoryView` takes an optional `takeaway` string and shows it in `KeyTakeaway` under the title. The mission page passes the first paragraph of the `principle` section (`lib/articleSeo.ts`).
- `StoryView` order: meta line, title, takeaway, then the `media` slot (illustration and audio), then sections. It drops the takeaway paragraph from `principle`, and skips the section if nothing is left. Only `contrast` and `psychology` collapse; `move` stays open.
- Section text supports a small markdown subset (`lib/richText.tsx`): blank lines split paragraphs, `- ` and `1. ` lines become lists, `**bold**` becomes `<strong>`.
- Styles live in `app/globals.css` under "Mission / story page". Dark mode inverts the illustration (`.chapter-visual img`).
