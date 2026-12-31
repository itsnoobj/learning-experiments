import { worlds } from '@/lib/hierarchy';
import { TUNING, type Tuning } from './tuning';

/** One stretch of the run, styled after a world from the map. */
export interface Biome {
  id: number;
  /** World name, e.g. "The Mirror". */
  name: string;
  /** One-line hook shown when the run enters the world. */
  hook: string;
  /** World accent colour as #RRGGBB. */
  accent: string;
}

/** The first six worlds, in map order. The run cycles through them. */
export const BIOMES: Biome[] = worlds.slice(0, 6).map((w) => ({
  id: w.id,
  name: w.worldName,
  hook: w.tagline,
  accent: w.accent,
}));

/** Index of the biome at `distance` (px), cycling through {@link BIOMES}. */
export function biomeIndexAt(distance: number, tuning: Tuning = TUNING): number {
  return Math.floor(Math.max(0, distance) / tuning.biomeLengthPx) % BIOMES.length;
}

/**
 * Tint to lay over the sky at `distance`. Blends from the current biome's
 * accent toward the next one over the last `biomeBlendPx` of each world.
 * Returns an `[r, g, b]` triple.
 */
export function biomeTintAt(distance: number, tuning: Tuning = TUNING): [number, number, number] {
  const index = biomeIndexAt(distance, tuning);
  const into = Math.max(0, distance) % tuning.biomeLengthPx;
  const blendStart = tuning.biomeLengthPx - tuning.biomeBlendPx;
  const t = into <= blendStart ? 0 : (into - blendStart) / tuning.biomeBlendPx;
  const from = hexToRgb(BIOMES[index].accent);
  const to = hexToRgb(BIOMES[(index + 1) % BIOMES.length].accent);
  return [0, 1, 2].map((i) => Math.round(from[i] + (to[i] - from[i]) * t)) as [
    number,
    number,
    number,
  ];
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
