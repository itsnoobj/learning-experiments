import { z } from 'zod';

import type { QuizChallenge } from '@field-guide/shared-types';

// ---------------------------------------------------------------------------
// Runtime validation schemas
//
// The quiz schema is imported from `@field-guide/shared-types` (the single
// source of truth for both quiz types and their Zod validators). The chapter
// schema below is still defined inline because the app's Chapter shape differs
// from the standalone `content/schema` authoring package and isn't worth
// unifying across that package boundary.
// ---------------------------------------------------------------------------

const chapterSectionSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'section content must not be empty'),
});

const chapterSectionsSchema = z.object({
  situation: chapterSectionSchema,
  story: chapterSectionSchema.optional(),
  contrast: chapterSectionSchema.optional(),
  principle: chapterSectionSchema.optional(),
  psychology: chapterSectionSchema.optional(),
  trap: chapterSectionSchema.optional(),
  move: chapterSectionSchema.optional(),
});

/** `YYYY-MM-DD` that is a real calendar date (rejects `2025-02-30`). */
const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'publishedAt must be YYYY-MM-DD')
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
  }, 'not a real date');

export const chapterSchema = z.object({
  id: z.string().min(1),
  part: z.number().int(),
  section: z.string().min(1),
  title: z.string().min(1),
  forces: z.array(z.string()).nonempty('a chapter must list at least one force'),
  connections: z.array(z.string()),
  audio: z.string().min(1),
  visual: z.string().min(1),
  /** Optional: chapters on open PRs may not have it yet. Drives Article JSON-LD dates. */
  publishedAt: isoDateSchema.optional(),
  sections: chapterSectionsSchema,
});

/** A narrative section of a chapter. */
export interface ChapterSection {
  title?: string;
  content: string;
}

/** Sections as an object keyed by section type. */
export interface ChapterSections {
  situation: ChapterSection;
  story?: ChapterSection;
  contrast?: ChapterSection;
  principle?: ChapterSection;
  psychology?: ChapterSection;
  trap?: ChapterSection;
  move?: ChapterSection;
}

/** A fully-loaded chapter, with asset names pointing at `public/content/`. */
export interface LoadedChapter {
  id: string;
  part: number;
  section: string;
  title: string;
  forces: string[];
  connections: string[];
  /** Asset filename served from `public/content/` (e.g. `31.svg`). */
  visual: string;
  /** Asset filename served from `public/content/` (e.g. `31.mp3`). */
  audio: string;
  /** Date the chapter was first published (`YYYY-MM-DD`), when known. */
  publishedAt?: string;
  sections: ChapterSections;
}

/** A fully-loaded quiz, with challenges narrowed to the discriminated union. */
export interface LoadedQuiz {
  chapterId: string;
  challenges: QuizChallenge[];
  principle: { text: string; subtext?: string };
  reflection: string;
}
