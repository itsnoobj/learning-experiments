/**
 * Word count for the "story" section length warning.
 * Pure, no file system access. Used by scripts/check-missions.mjs.
 * Target is about 400 words (see .kiro/steering/writing-voice.md).
 */

export function countWords(text) {
  const clean = String(text ?? '').trim();
  return clean ? clean.split(/\s+/).length : 0;
}

export const MAX_STORY_WORDS = 450;
