import 'server-only';

import { promises as fs } from 'fs';
import path from 'path';

/**
 * Candidate locations for the repo-root `content/chapters` directory.
 *
 * `process.cwd()` is `apps/web` when running `next dev`/`next build` from the
 * app, but may be the monorepo root in other contexts (tests, turbo). We probe
 * the likely candidates and use the first that exists.
 */
const CONTENT_ROOT_CANDIDATES = [
  path.join(process.cwd(), '..', '..', 'content', 'chapters'),
  path.join(process.cwd(), 'content', 'chapters'),
];

/** Only allow simple ids so a URL param can never escape the content dir. */
export const VALID_ID = /^[A-Za-z0-9_-]+$/;

let cachedRoot: string | null = null;

/** Resolve the content root directory once, probing the known candidates. */
export async function resolveContentRoot(): Promise<string> {
  if (cachedRoot) return cachedRoot;
  for (const candidate of CONTENT_ROOT_CANDIDATES) {
    try {
      await fs.access(candidate);
      cachedRoot = candidate;
      return candidate;
    } catch {
      // Try the next candidate.
    }
  }
  // Fall back to the primary candidate; callers handle the missing-file case.
  cachedRoot = CONTENT_ROOT_CANDIDATES[0];
  return cachedRoot;
}

/**
 * Find the absolute path to `{id}{suffix}` by scanning every `part-*`
 * directory under the content root. Returns `null` when no part contains the
 * file.
 */
export async function findContentFile(id: string, suffix: string): Promise<string | null> {
  if (!VALID_ID.test(id)) return null;

  const root = await resolveContentRoot();

  let entries: import('fs').Dirent[];
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch {
    return null;
  }

  const partDirs = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('part-'))
    .map((entry) => entry.name)
    .sort();

  for (const part of partDirs) {
    // Per-mission folder structure: part-XX/{id}/{id}{suffix}
    const nested = path.join(root, part, id, `${id}${suffix}`);
    try {
      await fs.access(nested);
      return nested;
    } catch {}

    // Legacy flat structure: part-XX/{id}{suffix}
    const flat = path.join(root, part, `${id}${suffix}`);
    try {
      await fs.access(flat);
      return flat;
    } catch {}
  }

  return null;
}
