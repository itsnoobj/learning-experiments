import { describe, expect, it } from 'vitest';
import { getProgressStats } from '../progressStats';
import type { World } from '../hierarchy';

function world(id: number, regions: Record<string, string[]>): World {
  return {
    id,
    title: `W${id}`,
    tagline: '',
    worldName: `World ${id}`,
    landscape: '',
    accent: '#000',
    regions: Object.entries(regions).map(([rid, missions]) => ({
      id: rid,
      title: rid,
      description: '',
      emoji: '',
      missions,
    })),
  };
}

const worlds = [world(1, { A: ['1', '2', '3'], B: ['4', '99'] }), world(2, { A: ['5'] })];
// '99' has no content yet, so it must not count toward totals.
const available = new Set(['1', '2', '3', '4', '5']);

describe('getProgressStats', () => {
  it('counts only available missions in totals', () => {
    const stats = getProgressStats(worlds, [], available);
    expect(stats.total).toEqual({ done: 0, total: 5 });
    expect(stats.worlds[1]).toEqual({ done: 0, total: 4 });
    expect(stats.regions['1:B']).toEqual({ done: 0, total: 1 });
  });

  it('counts completed ids per region, world and overall', () => {
    const stats = getProgressStats(worlds, ['1', '2', '4', '5'], available);
    expect(stats.total).toEqual({ done: 4, total: 5 });
    expect(stats.worlds[1]).toEqual({ done: 3, total: 4 });
    expect(stats.worlds[2]).toEqual({ done: 1, total: 1 });
    expect(stats.regions['1:A']).toEqual({ done: 2, total: 3 });
    expect(stats.regions['1:B']).toEqual({ done: 1, total: 1 });
  });

  it('ignores completed ids that are unavailable, unknown or duplicated', () => {
    const stats = getProgressStats(worlds, ['99', 'nope', '1', '1'], available);
    expect(stats.total.done).toBe(1);
    expect(stats.regions['1:A'].done).toBe(1);
  });

  it('handles worlds without regions', () => {
    const stats = getProgressStats([world(3, {})], ['1'], available);
    expect(stats.total).toEqual({ done: 0, total: 0 });
    expect(stats.worlds[3]).toEqual({ done: 0, total: 0 });
  });
});
