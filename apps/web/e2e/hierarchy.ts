import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Reads the same content files the app ships (hierarchy.json, available.json,
 * chapter and quiz json) so the e2e suite never hardcodes titles, counts or ids.
 */
const CONTENT = path.resolve(__dirname, '../../../content');

export interface Region {
  id: string;
  title: string;
  missions: string[];
}
export interface World {
  id: number;
  worldName: string;
  regions: Region[];
}

/** Superset of the fields the e2e driver reads; which ones are set depends on `type`. */
export interface Challenge {
  type: string;
  options?: { text: string; correct: boolean }[];
  pairs?: { left: string; right: string }[];
  scenarioA?: { label: string };
  scenarioB?: { label: string };
  correctScenario?: 'A' | 'B';
}

export interface Quiz {
  challenges: Challenge[];
  principle: { text: string };
  reflection: string;
}

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;

export const worlds = readJson<{ worlds: World[] }>(path.join(CONTENT, 'hierarchy.json')).worlds;
export const available = new Set(readJson<string[]>(path.join(CONTENT, 'available.json')));

/** A world with regions is authored and clickable; one without renders "coming soon". */
export const unlockedWorlds = worlds.filter((w) => w.regions.length > 0);
export const lockedWorlds = worlds.filter((w) => w.regions.length === 0);

/** First mission id listed in the hierarchy that has no authored content yet. */
export const firstUnavailableMissionId = worlds
  .flatMap((w) => w.regions.flatMap((r) => r.missions))
  .find((id) => !available.has(id));

/** Path to <content>/chapters/part-*\/<id>/<file>. */
function chapterFile(id: string, file: string): string {
  const chapters = path.join(CONTENT, 'chapters');
  for (const part of readdirSync(chapters)) {
    const candidate = path.join(chapters, part, id, file);
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(`${file} for chapter ${id} not found under ${chapters}`);
}

export const loadChapter = (id: string) =>
  readJson<{ title: string }>(chapterFile(id, `${id}.json`));
export const loadQuiz = (id: string) => readJson<Quiz>(chapterFile(id, `${id}.quiz.json`));
