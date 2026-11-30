import 'server-only';

import { promises as fs } from 'fs';
import path from 'path';

import { quizSchema } from '@field-guide/shared-types';

import { logger } from '@/shared/lib/logger';

import { findContentFile, resolveContentRoot } from './paths';
import { chapterSchema, type LoadedChapter, type LoadedQuiz } from './schema';

/**
 * List every chapter id that has a file ending in `suffix` across all
 * `part-*` directories. When `exclude` is given, files ending in it are
 * skipped (used so `.json` enumeration doesn't pick up `.quiz.json`).
 *
 * Used at build time by `generateStaticParams` to pre-render every available
 * chapter/quiz page for static export.
 */
async function listContentIds(suffix: string, exclude?: string): Promise<string[]> {
  const root = await resolveContentRoot();

  let entries: import('fs').Dirent[];
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch {
    return [];
  }

  const partDirs = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('part-'))
    .map((entry) => entry.name);

  const ids = new Set<string>();
  for (const part of partDirs) {
    const partPath = path.join(root, part);
    let items: import('fs').Dirent[];
    try {
      items = await fs.readdir(partPath, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const item of items) {
      if (item.isDirectory()) {
        // Per-mission folder: part-XX/{id}/{id}{suffix}
        let files: string[];
        try {
          files = await fs.readdir(path.join(partPath, item.name));
        } catch {
          continue;
        }
        for (const file of files) {
          if (exclude && file.endsWith(exclude)) continue;
          if (file.endsWith(suffix)) {
            ids.add(file.slice(0, -suffix.length));
          }
        }
      } else {
        // Legacy flat: part-XX/{id}{suffix}
        const file = item.name;
        if (exclude && file.endsWith(exclude)) continue;
        if (file.endsWith(suffix)) {
          ids.add(file.slice(0, -suffix.length));
        }
      }
    }
  }

  return [...ids];
}

/** Ids of all chapters that have a `{id}.json` content file. */
export async function listChapterIds(): Promise<string[]> {
  return listContentIds('.json', '.quiz.json');
}

/** Ids of all chapters that have a `{id}.quiz.json` file. */
export async function listQuizIds(): Promise<string[]> {
  return listContentIds('.quiz.json');
}

/**
 * Read and JSON-parse a content file, returning `null` (and logging) on any
 * read or parse failure rather than throwing.
 */
async function readJsonFile(file: string): Promise<unknown | null> {
  let raw: string;
  try {
    raw = await fs.readFile(file, 'utf-8');
  } catch (error) {
    logger.error(`Failed to read content file: ${file}`, error);
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    logger.warn(`Malformed JSON in content file: ${file}`, error);
    return null;
  }
}

/**
 * Load the chapter with the given id, or `null` if it does not exist or fails
 * validation.
 *
 * The chapter's `visual`/`audio` fields are overridden with the `{id}.svg` /
 * `{id}.mp3` asset names served from `public/content/` (the chapter page builds
 * `/content/${visual|audio}`), and sections are validated against the schema
 * to ensure all required fields are present.
 */
export async function loadChapter(id: string): Promise<LoadedChapter | null> {
  const file = await findContentFile(id, '.json');
  if (!file) return null;

  const data = await readJsonFile(file);
  if (data === null) return null;

  const result = chapterSchema.safeParse(data);
  if (!result.success) {
    logger.warn(`Chapter "${id}" failed schema validation (${file}):`, result.error.flatten());
    return null;
  }

  const chapter = result.data;

  return {
    id: chapter.id,
    part: chapter.part,
    section: chapter.section,
    title: chapter.title,
    forces: chapter.forces,
    connections: chapter.connections,
    visual: `${id}.svg`,
    audio: `${id}.mp3`,
    publishedAt: chapter.publishedAt,
    sections: chapter.sections,
  };
}

/**
 * Load the quiz for the given chapter id, or `null` if it does not exist or
 * fails validation. Challenges are narrowed to the discriminated
 * {@link QuizChallenge} union by Zod — no unsafe casts required.
 */
export async function loadQuiz(id: string): Promise<LoadedQuiz | null> {
  const file = await findContentFile(id, '.quiz.json');
  if (!file) return null;

  const data = await readJsonFile(file);
  if (data === null) return null;

  const result = quizSchema.safeParse(data);
  if (!result.success) {
    logger.warn(`Quiz "${id}" failed schema validation (${file}):`, result.error.flatten());
    return null;
  }

  const quiz = result.data;

  return {
    chapterId: quiz.chapterId,
    challenges: quiz.challenges,
    principle: quiz.principle,
    reflection: quiz.reflection,
  };
}
