/**
 * Sentence counting for the "situation" section length warning.
 * Pure, no file system access. Used by scripts/check-missions.mjs.
 *
 * Heuristic, not a parser: a sentence ends at . ! or ? (plus any closing
 * quotes or brackets) followed by whitespace and then an uppercase letter,
 * digit or opening quote. That already skips decimals ("3.5"), since no space
 * follows the dot, and lowercase continuations ("... ?\" she said"). Two
 * extra guards avoid splitting after a known abbreviation ("Mr. Smith",
 * "St. Paul") or a single initial ("J. R. Smith"). Text ending without a
 * terminator still counts as a sentence.
 */

const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'st',
  'vs',
  'etc',
  'no',
  'fig',
  'approx',
]);

const BOUNDARY = /([.!?]+)(["'\u201d\u2019)\]]*)\s+(?=["'\u201c\u2018(\[]?[A-Z0-9])/g;

export function countSentences(text) {
  const clean = String(text ?? '').trim();
  if (!clean) return 0;
  let count = 1;
  for (const m of clean.matchAll(BOUNDARY)) {
    if (m[1] === '.') {
      const word = clean.slice(0, m.index).match(/([A-Za-z]+)$/)?.[1] ?? '';
      if (ABBREVIATIONS.has(word.toLowerCase()) || /^[A-Z]$/.test(word)) continue;
    }
    count += 1;
  }
  return count;
}

// Authoring target for new chapters is 2-4 sentences. The warning fires only
// above this value so it flags outliers, not the whole catalogue. 12 sits just
// above the p90 of the 141 chapters present when it was set (p50 6, p75 8,
// p90 11, max 19) and flags 12 of them (8.5%).
export const MAX_SITUATION_SENTENCES = 12;
