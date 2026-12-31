import type { ObstacleType } from './obstacle';
import { TUNING, type Tuning } from './tuning';

/**
 * The opening of every run teaches the jump: one low obstacle, then a medium
 * one, then the tallest, all single and spaced out (safe, then risky, then
 * mixed). After that the layout is random but follows a repeating rhythm.
 */
const OPENING: ObstacleType[] = ['block', 'crate', 'pipe'];

/** Silhouette for the n-th obstacle of the current run (0 = first). */
export function pickObstacleType(
  runIndex: number,
  rng: () => number,
  types: ObstacleType[],
  tuning: Tuning = TUNING,
): ObstacleType {
  if (tuning.features.safeOpening && runIndex < tuning.openingObstacleCount) {
    return OPENING[runIndex % OPENING.length];
  }
  return types[Math.floor(rng() * types.length)];
}

/** True when the n-th obstacle may be followed by a tight second obstacle. */
export function comboAllowed(runIndex: number, tuning: Tuning = TUNING): boolean {
  return !(tuning.features.safeOpening && runIndex < tuning.openingObstacleCount);
}

/** Spacing multiplier for the n-th obstacle, or undefined when rhythm is off. */
export function rhythmBeat(runIndex: number, tuning: Tuning = TUNING): number | undefined {
  if (!tuning.features.rhythmLayout) return undefined;
  const beats = tuning.rhythmBeats;
  return beats[runIndex % beats.length];
}

/** Distance in px at which the n-th obstacle spawns after the first one. */
export function firstSpawnDistance(tuning: Tuning = TUNING): number | undefined {
  return tuning.features.safeOpening ? tuning.openingFirstSpawnPx : undefined;
}
