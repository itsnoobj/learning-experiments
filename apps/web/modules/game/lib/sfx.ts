import { TUNING, type Tuning } from './tuning';

/** Randomly nudge a frequency so repeated sounds do not sound identical. */
export function varyPitch(
  freq: number,
  rng: () => number = Math.random,
  tuning: Tuning = TUNING,
): number {
  if (!tuning.features.sfxVariation) return freq;
  return freq * (1 + (rng() * 2 - 1) * tuning.sfxPitchVariation);
}

/**
 * Frequency multiplier for the n-th cleared obstacle in a row. Each step is a
 * semitone higher, capped so the chime never turns shrill.
 */
export function streakPitchFactor(streak: number, tuning: Tuning = TUNING): number {
  if (!tuning.features.streakPitch) return 1;
  const steps = Math.min(Math.max(0, streak - 1), tuning.streakMaxSteps);
  return 2 ** ((steps * tuning.streakSemitonesPerStep) / 12);
}
