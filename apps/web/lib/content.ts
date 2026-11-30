import 'server-only';

/**
 * Server-only content loaders (barrel).
 *
 * Chapter and quiz JSON live at the repo root under
 * `content/chapters/part-XX/{id}.json` and `{id}.quiz.json`. The code is split
 * under `./content/`:
 *
 * - `paths.ts`  content-root probing, `part-*` scan, `VALID_ID` traversal guard
 * - `schema.ts` zod schemas and loaded-document types
 * - `load.ts`   `loadChapter`, `loadQuiz`, `listChapterIds`, `listQuizIds`
 * - `og.ts`     OG image resolution and content mtime
 *
 * Import from `@/lib/content`; do not import the submodules directly.
 */

export { chapterSchema } from './content/schema';
export type { ChapterSection, ChapterSections, LoadedChapter, LoadedQuiz } from './content/schema';
export { listChapterIds, listQuizIds, loadChapter, loadQuiz } from './content/load';
export { DEFAULT_OG_IMAGE, getContentMtime, resolveOgImage } from './content/og';
