import { availableChapterIds, type World } from './hierarchy';

/** "done of total stories" for one scope (all worlds, one world, one region). */
export interface Count {
  done: number;
  total: number;
}

export interface ProgressStats {
  total: Count;
  /** Keyed by world id. */
  worlds: Record<number, Count>;
  /** Keyed by `${worldId}:${regionId}` (region ids repeat across worlds). */
  regions: Record<string, Count>;
}

/**
 * Derive progress counts from the hierarchy and the completed ids. Only
 * missions that have content (`available`) count, so unfinished worlds do not
 * inflate totals and a stale completed id never counts twice.
 */
export function getProgressStats(
  worlds: World[],
  completed: Iterable<string>,
  available: Set<string> = availableChapterIds,
): ProgressStats {
  const done = new Set(completed);
  const stats: ProgressStats = { total: { done: 0, total: 0 }, worlds: {}, regions: {} };

  for (const world of worlds) {
    const worldCount: Count = { done: 0, total: 0 };
    for (const region of world.regions) {
      const ids = region.missions.filter((id) => available.has(id));
      const regionCount = { done: ids.filter((id) => done.has(id)).length, total: ids.length };
      stats.regions[`${world.id}:${region.id}`] = regionCount;
      worldCount.done += regionCount.done;
      worldCount.total += regionCount.total;
    }
    stats.worlds[world.id] = worldCount;
    stats.total.done += worldCount.done;
    stats.total.total += worldCount.total;
  }
  return stats;
}
