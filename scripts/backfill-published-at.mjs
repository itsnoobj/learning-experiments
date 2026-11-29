#!/usr/bin/env node
/**
 * One-off: add `publishedAt` (YYYY-MM-DD) to every chapter JSON that lacks it.
 * The value is the author date of the first commit that added the file
 * (following renames). Existing values are never overwritten, so re-running is
 * safe. Needs full git history: exits 1 on a shallow clone.
 *
 * Usage: node scripts/backfill-published-at.mjs [--dry-run]
 */

import { execFileSync } from 'child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { isDeepStrictEqual } from 'util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHAPTERS = join(ROOT, 'content', 'chapters');
const dryRun = process.argv.includes('--dry-run');

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

if (git('rev-parse', '--is-shallow-repository') === 'true') {
  console.error('Shallow clone: git history is truncated, so first-commit dates would be wrong.');
  console.error('Run `git fetch --unshallow` and try again.');
  process.exit(1);
}

let added = 0;
let skipped = 0;
const problems = [];

for (const part of readdirSync(CHAPTERS)
  .filter((d) => d.startsWith('part-'))
  .sort()) {
  for (const id of readdirSync(join(CHAPTERS, part))) {
    const file = join(CHAPTERS, part, id, `${id}.json`);
    if (!existsSync(file)) continue;

    const raw = readFileSync(file, 'utf8');
    const data = JSON.parse(raw);
    if ('publishedAt' in data) {
      skipped++;
      continue;
    }

    // Oldest add commit is the last line (git log lists newest first).
    const dates = git('log', '--diff-filter=A', '--follow', '--format=%as', '--', file)
      .split('\n')
      .filter(Boolean);
    const date = dates.at(-1);
    if (!date) {
      problems.push(`${file}: no commit found that added this file`);
      continue;
    }

    // Insert one line after the top-level "id" line so the rest of the file stays byte-identical.
    const next = raw.replace(/^(  "id": "[^"\n]*",\r?\n)/m, `$1  "publishedAt": "${date}",\n`);
    if (next === raw || !isDeepStrictEqual(JSON.parse(next), { ...data, publishedAt: date })) {
      problems.push(`${file}: could not insert publishedAt safely`);
      continue;
    }

    if (!dryRun) writeFileSync(file, next);
    console.log(`${id}\t${date}`);
    added++;
  }
}

console.log(`${dryRun ? '[dry run] ' : ''}added ${added}, already set ${skipped}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
